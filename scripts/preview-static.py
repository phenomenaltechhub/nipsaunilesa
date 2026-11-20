"""Local static-export review only; not a production backend."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
ROOT = Path(__file__).resolve().parents[1] / 'out'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def do_GET(self):
        request = unquote(urlsplit(self.path).path)
        target = (ROOT / request.lstrip('/')).resolve()
        if ROOT in target.parents and Path(str(target)+'.html').is_file():
            self.path = request+'.html'
        super().do_GET()
if __name__ == '__main__':
    if not ROOT.is_dir():
        raise SystemExit('Run npm run build before starting this static preview.')
    print('Static review: http://127.0.0.1:4174/campus-navigator', flush=True)
    ThreadingHTTPServer(('127.0.0.1',4174),Handler).serve_forever()
