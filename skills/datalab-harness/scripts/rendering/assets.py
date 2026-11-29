"""Explicit public-CDN acquisition. No login, cookies, redirects or browser attachment."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import base64, hashlib, json, re, urllib.request

def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def safe_url(url,kind=None):
    if any(ord(c)<33 or ord(c)==127 for c in url):return False
    try:u=urlsplit(url);port=u.port
    except ValueError:return False
    if u.scheme!="https" or u.username or u.password or port not in (None,443) or u.fragment:return False
    host=(u.hostname or "").lower()
    if not host.endswith(".pstatic.net"):return False
    if not u.query:return True
    # Only the observed immutable-font cache stamp; never tokens or general query strings.
    return kind=="font" and host=="editor-static.pstatic.net" and bool(re.fullmatch(r"/c/resources/common/fonts/se-[a-z0-9-]+\.(?:woff2?|ttf|otf)",u.path)) and bool(re.fullmatch(r"[0-9]{8}",u.query))

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None

class Assets:
    def __init__(self,out,enabled=False,mapping=None):
        self.root=Path(out); self.dir=self.root/"assets"; self.dir.mkdir()
        self.enabled=enabled; self.mapping=mapping or {}; self.manifest=[]; self.warnings=[]; self.total=0; self.cache={}
    def get(self,url,kind):
        if url in self.cache:return self.cache[url]
        if url in self.mapping:
            ref=self.mapping[url]; p=Path(ref["path"]).resolve()
            if any(x.lower().startswith((".env","auth.","credential")) for x in p.parts): raise ValueError("secret-like asset path")
            if sha(p)!=ref["sha256"]:raise ValueError("asset hash mismatch")
            data=p.read_bytes(); suffix=p.suffix.lower()
        else:
            if not self.enabled or not safe_url(url,kind):
                self.warnings.append({"kind":"asset-unavailable","source":url,"reason":"not-mapped-or-public-url-disallowed"});return None
            if len(self.manifest)>=48: self.warnings.append({"kind":"asset-limit","source":url});return None
            request=urllib.request.Request(url,headers={"User-Agent":"datalab-harness-offline-render"})
            try:
                with urllib.request.build_opener(NoRedirect).open(request,timeout=15) as r:
                    mime=r.headers.get_content_type()
                    allowed={"css":{"text/css","text/plain"},"font":{"font/woff","font/woff2","font/ttf","application/x-font-ttf","application/font-sfnt","application/font-woff","application/octet-stream","application/x-font-woff"},"image":{"image/png","image/jpeg","image/gif","image/webp"}}[kind]
                    if mime not in allowed:raise ValueError("unexpected asset content type")
                    data=r.read(16*1024*1024+1)
                    suffix={"text/css":".css","text/plain":".css","image/png":".png","image/jpeg":".jpg","image/gif":".gif","image/webp":".webp"}.get(mime,Path(urlsplit(url).path).suffix.lower())
            except Exception as e:
                self.warnings.append({"kind":"asset-fetch-failed","source":url,"error":type(e).__name__});return None
        if len(data)>16*1024*1024 or self.total+len(data)>64*1024*1024:raise ValueError("asset byte limit")
        if suffix not in {".css",".woff",".woff2",".ttf",".otf",".png",".jpg",".jpeg",".gif",".webp"}:raise ValueError("unsupported active/unknown asset")
        if kind=="image" and not (data.startswith(b"\x89PNG") or data.startswith(b"\xff\xd8") or data.startswith((b"GIF87a",b"GIF89a")) or (data.startswith(b"RIFF") and data[8:12]==b"WEBP")):raise ValueError("non-raster image")
        name=hashlib.sha256(data).hexdigest()+suffix; p=self.dir/name;p.write_bytes(data);self.total+=len(data)
        rel="assets/"+name;self.cache[url]=rel;self.manifest.append({"source":url,"path":rel,"sha256":sha(p),"bytes":len(data),"kind":kind});return rel
    def styles(self,sheets,inline,families):
        output=[]
        for url in sheets:
            local=self.get(url,"css")
            if not local:continue
            text=(self.root/local).read_text("utf-8",errors="strict")
            output.append(self.rewrite(text,url,families))
        output.append(self.rewrite("\n".join(inline),"https://editor-static.pstatic.net/",families))
        return "\n".join(output)
    def rewrite(self,text,base,families):
        import tinycss2 as tc
        def urls(tokens,font=False):
            for token in tokens:
                if token.type=="url":
                    value=self.font_url(token.value,base) if font else "url(data:,)"
                    token.value=value;token.representation=value
                elif token.type=="function" and token.lower_name=="url":
                    source=tc.serialize(token.arguments).strip(" \"'")
                    value=self.font_url(source,base) if font else "url(data:,)"
                    token.arguments=tc.parse_component_value_list(value[4:-1])
                elif hasattr(token,"arguments"):urls(token.arguments,font)
                elif hasattr(token,"content") and token.content is not None:urls(token.content,font)
        def rules(nodes):
            out=[]
            for node in nodes:
                if node.type=="error":raise ValueError("CSS parse error")
                if node.type=="at-rule" and node.lower_at_keyword=="import":
                    self.drop_import(tc.serialize([node]));continue
                if node.type=="at-rule" and node.lower_at_keyword=="font-face":
                    ds=tc.parse_declaration_list(node.content,skip_comments=True,skip_whitespace=True)
                    family=next((tc.serialize(d.value).strip(" \"'").lower() for d in ds if d.type=="declaration" and d.lower_name=="font-family"),None)
                    if family not in families:continue
                    urls(node.content,True)
                elif node.type=="at-rule" and node.content is not None and node.lower_at_keyword in {"layer","media","supports","container"}:
                    node.content=tc.parse_component_value_list(tc.serialize(rules(tc.parse_rule_list(node.content))))
                elif hasattr(node,"content") and node.content is not None:urls(node.content)
                out.append(node)
            return out
        return tc.serialize(rules(tc.parse_stylesheet(text)))
    def font_url(self,url,base):
        if url.startswith("data:") and url.startswith(("data:font/","data:application/font-")):return "url("+url+")"
        local=self.get(urljoin(base,url),"font")
        return 'url("'+local+'")' if local else "url(data:,)"
    def drop_import(self,text):
        self.warnings.append({"kind":"css-import-not-inlined","ruleSha256":hashlib.sha256(text.encode()).hexdigest()});return ""
