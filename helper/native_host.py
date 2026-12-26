"""Magpie native messaging host.

Chrome launches this process when the Magpie extension connects.
It starts the local HTTP helper (server.py) in a thread and answers
ping messages. No console window is needed; stdout is reserved for
the native messaging protocol, so all logging goes to a file.
"""
import json
import os
import struct
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

LOG_FILE = Path(__file__).resolve().parent / "magpie-host.log"
_server = None
_lock = threading.Lock()


def log(message):
    try:
        with LOG_FILE.open("a", encoding="utf-8") as fh:
            fh.write(str(message) + "\n")
    except Exception:
        pass


def ensure_server():
    """Start the HTTP helper if it is not already serving."""
    global _server
    with _lock:
        if _server is not None:
            return True
        try:
            import server as helper
            _server = helper.start_server()
            log(f"Magpie helper started on 127.0.0.1:{helper.PORT}")
            return True
        except OSError as exc:
            # Port already in use: the helper is probably already
            # running (for example via start.bat). That is fine.
            log(f"Helper already running or port busy: {exc}")
            return True
        except Exception as exc:  # pragma: no cover
            log(f"Failed to start helper: {exc!r}")
            return False


def read_message(stream):
    raw_length = stream.read(4)
    if len(raw_length) < 4:
        return None
    (length,) = struct.unpack("=I", raw_length)
    if length == 0:
        return {}
    data = stream.read(length)
    if len(data) < length:
        return None
    return json.loads(data.decode("utf-8"))


def send_message(stream, message):
    data = json.dumps(message).encode("utf-8")
    stream.write(struct.pack("=I", len(data)))
    stream.write(data)
    stream.flush()


def _set_binary_mode(stream):
    if os.name == "nt":
        try:
            import msvcrt
            msvcrt.setmode(stream.fileno(), os.O_BINARY)
        except Exception:
            pass


def main():
    # Under pythonw.exe without a console/stderr pipe, sys.stderr is None.
    # Redirect stderr and isolate stdout so libraries cannot crash or corrupt
    # Chrome's length-prefixed native messaging pipe.
    devnull = open(os.devnull, "w", encoding="utf-8")
    if sys.stderr is None:
        sys.stderr = devnull
    orig_stdin = sys.stdin
    orig_stdout = sys.stdout
    if orig_stdin is None or orig_stdout is None:
        log("Native host stdin/stdout unavailable; exiting.")
        return
    stdin = orig_stdin.buffer
    stdout = orig_stdout.buffer
    _set_binary_mode(stdin)
    _set_binary_mode(stdout)
    sys.stdout = devnull

    ensure_server()
    while True:
        try:
            message = read_message(stdin)
        except Exception as exc:
            log(f"Read error: {exc!r}")
            break
        if message is None:
            break  # Chrome closed the port.
        try:
            if isinstance(message, dict) and message.get("type") == "ping":
                ok = ensure_server()
                send_message(stdout, {"ok": ok, "port": 8765})
            else:
                send_message(stdout, {"ok": False, "error": "Unknown message"})
        except (BrokenPipeError, OSError):
            break


if __name__ == "__main__":
    main()
