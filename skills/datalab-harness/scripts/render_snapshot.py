#!/usr/bin/env python3
"""Deterministic snapshot transform, not workflow automation or quality scoring."""
import argparse,hashlib,json,sys,re
sys.dont_write_bytecode=True
from pathlib import Path
from rendering.assets import Assets,sha
from rendering.document import Document
from rendering.browser import capture

def read(path):
    p=Path(path)
    if p.name.lower().startswith((".env","auth.","credential")):raise ValueError("secret-like input rejected")
    return json.loads(p.read_text("utf-8-sig"))
def payload(value):
    if isinstance(value,dict) and "content" in value:
        value=json.loads(next(c["text"] for c in value["content"] if c["type"]=="text"))
    return value
def document(value):
    v=payload(value);d=v.get("document",v)
    if d.get("page",{}).get("nextOffset") is not None:raise ValueError("incomplete document pages")
    if len(d.get("components",[]))!=d.get("page",{}).get("total",len(d.get("components",[]))):raise ValueError("missing components")
    return d
def debug(value,revision):
    v=payload(value)
    if v.get("kind")!="debug-ran" or v.get("truncated") or v.get("revisionBefore")!=revision or v.get("revisionAfter")!=revision:raise ValueError("stale/truncated CSS probe")
    clipped=v.get("clipped") or {}
    if clipped is True or isinstance(clipped,dict) and any(isinstance(n,(int,float)) and n>0 for k,n in clipped.items() if k!="paths"):raise ValueError("clipped CSS probe")
    return v["value"]

def metadata(paths,revision):
    paths=[paths] if isinstance(paths,str) else paths
    pages=[debug(read(x),revision) for x in paths]
    if not pages or any(not isinstance(p,dict) for p in pages):raise ValueError("invalid metadata page")
    first=pages[0];total=first["counts"]["elements"]
    if len(pages)==1 and "offset" not in first:
        if total>first["limits"]["elements"] or len(first["elements"])!=total:raise ValueError("incomplete CSS probe")
    else:
        pages.sort(key=lambda p:p["offset"]);elements=[]
        for p in pages:
            offset=p["offset"];limit=p["limit"]
            if offset!=len(elements) or p["counts"]["elements"]!=total or not isinstance(limit,int) or limit<1:raise ValueError("metadata page gap/drift")
            if any(p.get(k)!=first.get(k) for k in ["viewport","root","sheets"]):raise ValueError("metadata context drift")
            if len(p["elements"])!=min(limit,total-offset) or p.get("complete")!=(offset+len(p["elements"])==total):raise ValueError("incomplete metadata page")
            elements.extend(p["elements"])
        if len(elements)!=total:raise ValueError("incomplete metadata pages")
        first=dict(first,elements=elements,limits=dict(first["limits"],elements=total))
    ids=[e.get("id") for e in first["elements"]]
    if None in ids or len(set(ids))!=len(ids):raise ValueError("duplicate/missing metadata identity")
    return first
def run(args):
    d=document(read(args.document));after=document(read(args.after))
    if d["revision"]!=after["revision"] or d["editorSession"]!=after["editorSession"]:raise ValueError("document identity drift")
    p=metadata(args.css_probe,d["revision"]);t=debug(read(args.text_probe),d["revision"])
    if len(t["spans"])!=t["counts"]["spans"]:raise ValueError("filtered text-style array")
    pages=sorted([debug(read(x),d["revision"]) for x in args.inline_probe],key=lambda x:x["offset"])
    inline=[];total=pages[0]["total"]
    for page in pages:
        if page["offset"]!=len(inline) or page["total"]!=total:raise ValueError("inline CSS page gap/drift")
        inline.extend(page["rules"])
    if len(inline)!=total or p["counts"]["elements"]>p["limits"]["elements"]:raise ValueError("incomplete CSS probe")
    ids={e["id"] for e in p["elements"]}
    if any(c["id"] not in ids for c in d["components"]):raise ValueError("CSS component binding missing")
    for c in d["components"]:
        ps=[*c.get("paragraphs",[]),*c.get("caption",[])]
        for row in c.get("table",{}).get("rows",[]):
            for cell in row["cells"]:ps.extend(cell.get("paragraphs",[]))
        expected={x["id"] for x in ps if x.get("id")}
        sample=next(x for x in p["elements"] if x["id"]==c["id"])
        if expected-{x["id"] for x in sample.get("paragraphs",[]) if x.get("id")}:raise ValueError("CSS paragraph binding missing")
    if args.component and (not re.fullmatch(r"[A-Za-z0-9_-]{1,128}",args.component) or args.component not in ids):raise ValueError("invalid component target")
    out=Path(args.output).resolve()
    if out.is_relative_to(Path(__file__).resolve().parents[4]):raise ValueError("output must be external to package")
    out.mkdir(parents=True,exist_ok=False)
    assets=Assets(out,args.download_public_assets,read(args.asset_map) if args.asset_map else None)
    families={s["style"]["font-family"].split(",")[0].strip(" \"'").lower() for s in t["spans"]}
    styles=assets.styles([s["href"] for s in p["sheets"] if s.get("href") and not s["disabled"]],inline,families)
    content=Document(d,p,t["spans"],assets);body=content.build()
    (out/"source.css").write_text(styles,encoding="utf-8")
    width=args.width or p["viewport"]["width"]
    prose=[e for e in p["elements"] if any(k in e.get("ctypeClass","").split() for k in ("se-documentTitle","se-text","se-sectionTitle"))]
    widths=[float(s["style"]["width"][:-2]) for e in (prose or p["elements"]) for s in e.get("sections",[]) if re.fullmatch(r"[0-9]+(?:\.[0-9]+)?px",s.get("style",{}).get("width",""))]
    if not widths or max(widths)<=0:raise ValueError("missing positive document column width")
    column=max(widths)
    override="html,body{margin:0;background:white}.reconstruction-label{font:14px sans-serif;padding:12px;background:#fff4d2}.se-container{padding:20px 0!important}.se-content{display:block!important;background:white!important;width:100%!important}.se-component{width:100%!important}.se-component-content,.se-section{width:min("+str(column)+"px,calc(100vw - 32px))!important;margin-left:auto!important;margin-right:auto!important}.se-text-paragraph{margin:0;white-space:break-spaces}.recon-title{width:min("+str(column)+"px,calc(100vw - 32px));margin:30px auto 50px}.missing{border:1px dashed #999;min-height:120px;padding:12px}td{border:1px solid #d2d2d2}img{max-width:100%}"
    csp="default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; script-src 'none'; connect-src 'none'; frame-src 'none'; base-uri 'none'"
    (out/"index.html").write_text('<!doctype html><html lang="ko"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><link rel="stylesheet" href="source.css"><style>'+override+'</style><title>Independent document reconstruction</title><div class="reconstruction-label">문서 JSON + CSS 재구성 · 실제 화면 캡처 아님</div>'+body+'</html>',encoding="utf-8")
    render={"status":"html-only"}
    if not args.html_only:
        try:render=capture(out,width,args.browser,args.component)
        except Exception as e:
            render={"status":"rasterization-failed","error":{"type":type(e).__name__,"message":str(e)},"htmlAvailable":True}
            assets.warnings.append({"kind":"rasterization-failed","errorType":type(e).__name__})
    probes=[args.css_probe] if isinstance(args.css_probe,str) else args.css_probe
    sources=[Path(getattr(args,k)) for k in ["document","after","text_probe"]]+[Path(x) for x in probes+args.inline_probe]
    if args.asset_map:sources.append(Path(args.asset_map))
    manifest={"version":"document-reconstruction-v1","method":"json-css-reconstruction","actualScreenshot":False,"editorSession":d["editorSession"],"sourceRevision":d["revision"],"sourceViewport":p["viewport"],"renderViewportWidth":width,"projection":width!=p["viewport"]["width"],"inputs":[{"path":str(x.resolve()),"sha256":sha(x)} for x in sources],"assets":assets.manifest,"components":content.mapping,"warnings":assets.warnings+content.warnings,"render":render,"notMeasured":["real-screen-pixel-equivalence","Naver-mobile-layout-equivalence","editor-capture-success"]}
    manifest.update(scope="component" if args.component else "document",componentId=args.component)
    manifest["rendererCode"]=[{"path":str(x.relative_to(Path(__file__).parent)),"sha256":sha(x)} for x in [Path(__file__),*sorted((Path(__file__).parent/"rendering").glob("*.py"))]]
    manifest["notMeasured"].append("per-glyph-font-fallback")
    manifest["outputs"]=[{"path":x.name,"sha256":sha(x),"bytes":x.stat().st_size} for x in out.iterdir() if x.is_file()]
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    return manifest
def main():
    p=argparse.ArgumentParser()
    for n in ["document","after","text-probe","output"]:p.add_argument("--"+n,required=True)
    p.add_argument("--css-probe",required=True,action="append")
    p.add_argument("--inline-probe",required=True,action="append")
    p.add_argument("--asset-map");p.add_argument("--download-public-assets",action="store_true");p.add_argument("--html-only",action="store_true");p.add_argument("--width",type=int);p.add_argument("--browser")
    p.add_argument("--component")
    args=p.parse_args()
    if args.width and not 200<=args.width<=4000:p.error("width200..4000")
    result=run(args);print(json.dumps({"method":result["method"],"output":str(Path(args.output).resolve()),"warnings":len(result["warnings"]),"render":result["render"]},ensure_ascii=False))
    if result["render"].get("status")=="rasterization-failed":raise SystemExit(2)
if __name__=="__main__":main()
