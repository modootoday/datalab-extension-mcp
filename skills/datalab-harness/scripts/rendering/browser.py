"""Isolated headless rendering of local static files; never attaches to a live profile."""
from pathlib import Path
import functools,http.server,threading,shutil
def executable(explicit=None):
    if explicit:
        p=Path(explicit)
        if not p.is_file():raise ValueError("browser executable missing")
        return str(p)
    candidates=["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","C:/Program Files/Google/Chrome/Application/chrome.exe","/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    for p in candidates:
        if Path(p).is_file():return p
    for n in ["chromium","chromium-browser","google-chrome","microsoft-edge"]:
        if shutil.which(n):return shutil.which(n)
    return None
def capture(root,width,browser=None,component=None):
    from playwright.sync_api import sync_playwright
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start();origin="http://127.0.0.1:"+str(server.server_port)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=executable(browser),headless=True)
            try:
                ctx=b.new_context(viewport={"width":width,"height":1000},device_scale_factor=1,java_script_enabled=False)
                ctx.route("**/*",lambda route:route.continue_() if route.request.url.startswith(origin+"/") else route.abort())
                page=ctx.new_page();page.goto(origin+"/index.html",wait_until="networkidle")
                # Host-side evaluation only on this owned offline document; never a live editor.
                font=page.evaluate("document.fonts.ready.then(()=>({status:document.fonts.status,count:document.fonts.size,faces:Array.from(document.fonts).map(f=>({family:f.family,weight:f.weight,status:f.status}))}))")
                failures=page.locator("img").evaluate_all("(xs)=>xs.filter(x=>!x.complete||x.naturalWidth===0).length")
                measured=page.locator("[data-component-id]").evaluate_all("xs=>xs.map(x=>{const r=x.getBoundingClientRect();return {componentId:x.dataset.componentId,x:r.x,y:r.y,width:r.width,height:r.height}})")
                name="component.png" if component else "document.png"
                if component:page.locator('[data-component-id="'+component+'"]').screenshot(path=str(Path(root)/name))
                else:page.screenshot(path=str(Path(root)/name),full_page=True)
                pdf=None
                try:
                    if not component:page.pdf(path=str(Path(root)/"document.pdf"),print_background=True);pdf="document.pdf"
                except Exception:pass
                return {"browserVersion":b.version,"viewportWidth":width,"fonts":font,"brokenImageCount":failures,"measurements":measured,"png":name,"pdf":pdf}
            finally:b.close()
    finally:server.shutdown();server.server_close()
