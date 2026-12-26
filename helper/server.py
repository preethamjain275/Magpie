"""Magpie helper: runs on your laptop only and does the downloading with yt-dlp."""
import ipaddress, json, os, sys, threading, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import yt_dlp

PORT = 8765
SAVE_DIR = Path.home() / "Downloads"
JOBS = {}

def options(**extra):
    opts = {"noplaylist": True, "quiet": True, "no_warnings": True, "noprogress": True}
    browser = os.environ.get("COOKIES_BROWSER")  # e.g. firefox, for login-only posts
    if browser:
        opts["cookiesfrombrowser"] = (browser,)
    opts.update(extra)
    return opts

def check_url(url):
    url = (url or "").strip()
    p = urlparse(url)
    host = (p.hostname or "").lower()
    if p.scheme not in ("http", "https") or not host:
        raise ValueError("Paste a valid http or https link.")
    if host == "localhost" or host.endswith(".local"):
        raise ValueError("Local network links are not supported.")
    try:
        ip = ipaddress.ip_address(host)
    except ValueError:
        ip = None
    if ip is not None and not ip.is_global:
        raise ValueError("Private or local network links are not supported.")
    return url

def get_info(url):
    with yt_dlp.YoutubeDL(options()) as y:
        info = y.extract_info(url, download=False)
    if not info:
        raise ValueError("Could not read media details from this link.")
    if info.get("entries"):
        entries = [e for e in info["entries"] if e]
        if not entries:
            raise ValueError("No downloadable video or audio found at this link.")
        info = entries[0]
    sizes = {min(f["width"], f["height"]) for f in info.get("formats", [])
             if f.get("width") and f.get("height") and f.get("vcodec") != "none"}
    return {"title": info.get("title") or "Untitled",
            "description": (info.get("description") or "")[:160],
            "thumbnail": info.get("thumbnail"),
            "qualities": sorted((s for s in sizes if s >= 240), reverse=True)}

def download(job, url, quality):
    def hook(d):
        total = d.get("total_bytes") or d.get("total_bytes_estimate")
        if d["status"] == "downloading" and total:
            job.update(percent=d["downloaded_bytes"] * 100 / total, message="Downloading…")
        elif d["status"] == "finished":
            job.update(percent=100, message="Processing…")

    opts = options(progress_hooks=[hook],
                   outtmpl=str(SAVE_DIR / f"%(title).80B [%(id)s] {quality}.%(ext)s"))
    if quality in ("audio", "mp3"):
        opts["format"] = "ba/b"
        opts["postprocessors"] = [{"key": "FFmpegExtractAudio",
                                   "preferredcodec": "mp3" if quality == "mp3" else "best",
                                   "preferredquality": "0"}]
    else:
        res = "res" if quality == "best" else f"res:{int(quality)}"
        opts.update(format="bv*+ba/b", format_sort=[res, "vcodec:h264", "acodec:aac"],
                    merge_output_format="mp4")
    try:
        with yt_dlp.YoutubeDL(opts) as y:
            y.download([url])
        job.update(done=True, percent=100, message="Saved to your Downloads folder.")
    except Exception as e:
        job.update(done=True, error=True, message=str(e)[:250])

class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # pythonw.exe has sys.stderr = None; writing to it crashes requests with empty responses.
        if sys.stderr is not None:
            try:
                super().log_message(format, *args)
            except Exception:
                pass

    def allowed(self):
        # Blocks ordinary websites from using this helper.
        origin = self.headers.get("Origin")
        return (self.headers.get("Host") == f"127.0.0.1:{PORT}"
                and self.headers.get("X-ClipSave") == "1"
                and (origin is None or origin.startswith("chrome-extension://")))

    def reply(self, code, data):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.allowed():
            return self.reply(403, {"error": "Not allowed"})
        job = JOBS.get(parse_qs(urlparse(self.path).query).get("id", [""])[0])
        self.reply(200, job) if job else self.reply(404, {"error": "Download not found"})

    def do_POST(self):
        if not self.allowed():
            return self.reply(403, {"error": "Not allowed"})
        try:
            data = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            url = check_url(data["url"])
            if self.path == "/info":
                return self.reply(200, get_info(url))
            if self.path == "/download":
                quality = data["quality"]
                if quality not in ("best", "audio", "mp3"):
                    quality = str(int(quality))
                job_id = uuid.uuid4().hex
                job = JOBS[job_id] = {"percent": 0, "message": "Starting…", "done": False}
                threading.Thread(target=download, args=(job, url, quality), daemon=True).start()
                return self.reply(200, {"id": job_id})
            self.reply(404, {"error": "Unknown request"})
        except Exception as e:
            self.reply(400, {"error": str(e)[:250]})

class LocalHTTPServer(ThreadingHTTPServer):
    # On Windows, SO_REUSEADDR allows multiple processes to bind the same port.
    allow_reuse_address = os.name != "nt"

def make_server(port=PORT):
    SAVE_DIR.mkdir(exist_ok=True)
    return LocalHTTPServer(("127.0.0.1", port), Handler)

def start_server(port=PORT):
    """Start the HTTP helper in a daemon thread; return the server."""
    server = make_server(port)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

if __name__ == "__main__":
    print(f"Magpie helper running. Saving to {SAVE_DIR}. Keep this window open.")
    make_server().serve_forever()
