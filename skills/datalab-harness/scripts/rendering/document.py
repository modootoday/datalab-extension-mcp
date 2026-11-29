"""Pure JSON-to-inert-HTML rendering; never content QA or editor mutation."""
import html,re
esc=lambda s:html.escape(str(s),quote=True)
PROPS={"display","width","max-width","min-width","margin-top","margin-bottom","padding-top","padding-bottom","padding-left","padding-right","font-family","font-size","font-weight","font-style","line-height","letter-spacing","text-align","text-decoration-line","color","background-color","white-space","word-break","overflow-wrap","vertical-align","border-collapse","table-layout","border-top-width","border-top-style","border-top-color"}
def css(values):
    return ";".join(k+":"+str(v) for k,v in values.items() if k in PROPS and not re.search(r"[;{}<>\x00-\x1f]|url\s*\(",str(v),re.I))
def utf16(text,start,end):
    return text.encode("utf-16-le")[start*2:end*2].decode("utf-16-le")
def fallback(p):
    t=p.get("textStyle",{}); size=t.get("fontSizeCode",p.get("effective",{}).get("fontSizeCode",{}).get("value","fs15"))
    lh=p.get("lineHeight") or p.get("effective",{}).get("lineHeight",{}).get("value",1.8)
    return {"font-family":"se-"+t.get("fontFamily","nanumgothic")+",sans-serif","font-size":str(int(re.sub(r"\D","",size) or 15))+"px","line-height":str(lh),"font-weight":"700" if t.get("bold") else "400","font-style":"italic" if t.get("italic") else "normal","color":t.get("fontColor","#000"),"text-align":p.get("align") or "left"}
class Document:
    def __init__(self,doc,probe,leaves,assets):
        self.doc=doc;self.probe=probe;self.assets=assets;self.samples={e["id"]:e for e in probe["elements"]};self.leaves=leaves;self.warnings=[];self.mapping=[]
    def paragraph(self,p,component=None,force_id=None):
        text=p.get("text","");pid=force_id or p.get("id")
        sample=next((x for e in self.probe["elements"] for x in e.get("paragraphs",[]) if x.get("id")==pid),{})
        style=dict(sample.get("style",{}));style.pop("width",None)
        if p.get("align"):style["text-align"]=p["align"]
        segments=sorted((s for s in self.leaves if s.get("paragraphId")==pid),key=lambda s:s["offset"])
        total=len(text.encode("utf-16-le"))//2; parts=[];cursor=0
        for s in segments:
            start=s["offset"];end=start+s["length"]
            if end>total or start<cursor:continue
            if start>cursor:parts.append('<span style="'+esc(css(fallback(p)))+'">'+esc(utf16(text,cursor,start))+'</span>')
            parts.append('<span style="'+esc(css(s["style"]))+'">'+esc(utf16(text,start,end))+'</span>');cursor=end
        if cursor<total:parts.append('<span style="'+esc(css(fallback(p)))+'">'+esc(utf16(text,cursor,total))+'</span>')
        if not parts:parts=['<span style="'+esc(css(fallback(p)))+'">&#8203;</span>']
        if p.get("runs"):self.warnings.append({"kind":"run-format-from-computed-snapshot","paragraphId":pid,"fallback":not bool(segments)})
        return '<p class="se-text-paragraph" style="'+esc(css(style))+'">'+''.join(parts)+'</p>'
    def paragraphs(self,ps,component=None):
        out=[];kind=None
        for p in ps:
            k=p.get("list",{}).get("kind","none"); k=k if k in ("decimal","bullet") else None
            if k!=kind:
                if kind:out.append("</ol>" if kind=="decimal" else "</ul>")
                if k:out.append("<ol>" if k=="decimal" else "<ul>")
                kind=k
            out.append(("<li>" if kind else "")+self.paragraph(p,component)+("</li>" if kind else ""))
        if kind:out.append("</ol>" if kind=="decimal" else "</ul>")
        return "".join(out)
    def component(self,c):
        cid=c["id"];kind=c["ctype"];s=self.samples.get(cid,{});outer={k:v for k,v in s.get("style",{}).items() if k in {"margin-top","margin-bottom"}}
        inner=self.paragraphs(c.get("paragraphs",[]),cid)
        if kind=="table":
            rows=[];cells=s.get("cells",[]);index=0
            for row in c["table"]["rows"]:
                items=[]
                for cell in row["cells"]:
                    st=dict(cells[index].get("style",{})) if index<len(cells) else {};index+=1
                    for k in ["font-size","line-height","max-width","min-width","width"]:st.pop(k,None)
                    if cell.get("width"):st["width"]=str(cell["width"])+"%"
                    items.append('<td class="se-cell" rowspan="'+str(cell.get("rowSpan",1))+'" colspan="'+str(cell.get("colSpan",1))+'" style="'+esc(css(st))+'">'+self.paragraphs(cell.get("paragraphs",[{"text":cell.get("text","")}]),cid)+'</td>')
                rows.append("<tr>"+''.join(items)+"</tr>")
            inner='<table class="se-table-content" style="width:100%;border-collapse:collapse">'+''.join(rows)+"</table>"
        elif kind=="image":
            image=c.get("image",{});url=image.get("src");local=self.assets.get(url,"image") if url else None
            if local:inner='<img src="'+esc(local)+'" style="display:block;max-width:100%;height:auto;margin:auto" alt="">'
            else:
                inner='<div class="missing">이미지 미확보</div>';self.warnings.append({"kind":"missing-image","componentId":cid})
            if c.get("ai"):inner+='<small class="reconstruction-ai">AI 활용</small>'
            inner+=self.paragraphs(c.get("caption",[]),cid)
        elif kind=="horizontalLine":
            inner='<hr style="border:0;border-top:1px solid #ddd">'
            self.warnings.append({"kind":"divider-stroke-approximation","componentId":cid})
        elif kind=="quotation":inner="<blockquote>"+inner+"</blockquote>"
        elif kind not in ("text","sectionTitle"):
            self.warnings.append({"kind":"unsupported-component","componentId":cid,"ctype":kind})
            inner='<div class="missing">'+esc(kind)+" · 재구성 미지원</div>"+inner
        self.mapping.append({"componentId":cid,"ctype":kind,"rendered":kind in ("text","sectionTitle","image","table","horizontalLine","quotation")})
        sw=(s.get("sections") or [{}])[0].get("style",{}).get("width","")
        section_style=css({"max-width":sw}) if re.fullmatch(r"[0-9]+(?:\.[0-9]+)?px",sw) else ""
        return '<section data-component-id="'+esc(cid)+'" class="se-component se-'+esc(kind)+' se-l-default" style="'+esc(css(outer))+'"><div class="se-component-content"><div class="se-section se-section-'+esc(kind)+' se-l-default" style="'+esc(section_style)+'"><div class="se-module se-module-text">'+inner+'</div></div></div></section>'
    def build(self):
        title=next((e for e in self.probe["elements"] if "se-documentTitle" in e.get("ctypeClass","")),None)
        tp=(title or {}).get("paragraphs",[{}])[0]
        heading=self.paragraph({"text":self.doc["title"]["text"]},force_id=tp.get("id"))
        return '<main class="se-container"><article class="se-content"><header class="recon-title">'+heading+'</header>'+''.join(self.component(c) for c in self.doc["components"])+'</article></main>'
