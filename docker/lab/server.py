"""
Robot Lab — the teaching platform for this repo's lessons 1-7. Python standard library only.

Trimmed copy of robot-ai-one-junior's docker/lab/server.py: the AI Lab tab
(/api/junior, Robot AI One Junior) and the lesson-8 reinforcement-learning
trainer (/api/rl) are removed here, since neither lesson 8 nor lesson 15's
orchestrator exist in this repo -- see the full course for those.

    robotlab lab                    on a Pi or laptop  → http://localhost:8080
    docker compose up               in Docker          → http://localhost:8080

Pages
  /            student view: lessons 1-7 (notes, code, Run in simulation)
  /teacher     teacher view: the stations' boot checks
  /cartoon/    cartoon-guided walkthrough of lessons 1-5 (static build of
               cartoon-lab/; run `npm run build` there first, see its README)

API (for other teaching platforms; JSON)
  GET  /api/lessons                 the lessons and their files
  GET  /api/lessons/<n>             one lesson: notes and code
  POST /api/run      {"code", "lesson", "stdin"}   run code on the pretend robot
  GET  /api/hw_status                is the real buildhat library installed here?
  POST /api/run_live {"code", "lesson", "stdin"}   run code for REAL (Live Robot
                                    view): streams newline-delimited JSON telemetry
                                    (motor position/speed, sensor readings, camera
                                    frames) while it runs. Motors WILL move. Only
                                    meaningful on the actual Pi, not a laptop.
  GET  /api/status                  this station's last boot check (open to any origin)
  POST /api/upload   {"filename", "code"} + header X-Class-Code
                                    robot stations: SAVE a program into my_programs/.
                                    It is never run here; the student starts it on the robot.

Settings (environment variables)
  LAB_PORT          default 8080
  LAB_TOKEN         if set, POST requests need "Authorization: Bearer <token>"
  LAB_ALLOW_ORIGIN  e.g. https://your-platform.example, to call the API from another site
  LAB_STATIONS      teacher view hosts, default robot-01.local … robot-10.local
  LAB_STATUS_ONLY   1 = only share this station's status (robot stations use this)

Student code runs in a separate process, on the pretend robot, with a time limit.
In Docker, the container is the sandbox. Do not expose this server to the internet.
"""

import json
import mimetypes
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LESSONS = os.path.join(REPO, "lessons")
STATIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
CARTOON_DIST = os.path.join(REPO, "cartoon-lab", "dist")
LIVE_RUNNER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "live_runner.py")
sys.path.insert(0, REPO)

TOKEN = os.environ.get("LAB_TOKEN", "")
STATUS_ONLY = os.environ.get("LAB_STATUS_ONLY") == "1"
ALLOW_ORIGIN = os.environ.get("LAB_ALLOW_ORIGIN", "")
STATIONS = os.environ.get("LAB_STATIONS", ",".join(f"robot-{i:02d}.local" for i in range(1, 11))).split(",")
RUN_SECONDS = 20
RUN_SECONDS_LIVE = 60
MAX_OUTPUT = 100_000
MAX_BODY = 200_000
_running = threading.Semaphore(4)


def hardware_available():
    """Is the REAL buildhat library importable under the same clean
    PYTHONPATH (no lessons/sim) that run_code_live() actually uses?

    `robotlab lab` sets PYTHONPATH=lessons/sim:$REPO for the server's own
    process (so the simulator's fake "buildhat" package is on sys.path too)
    -- a plain importlib.util.find_spec("buildhat") here would find THAT
    fake package first and report hardware available on a laptop. Checking
    in a clean subprocess avoids that false positive. (Doesn't prove a Build
    HAT is actually plugged in -- the Live Robot view's first telemetry
    line confirms that.)"""
    env = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "PYTHONPATH": REPO}
    try:
        return subprocess.run([sys.executable, "-c", "import buildhat"], env=env,
                               capture_output=True, timeout=5).returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


# ------------------------------------------------------------------ lessons
def _docstring(path):
    m = re.match(r'\s*"""(.*?)"""', open(path, encoding="utf-8").read(), re.S)
    return m.group(1).strip() if m else ""


def list_lessons():
    out = []
    for name in sorted(os.listdir(LESSONS)):
        m = re.match(r"(\d\d)_(.+)", name)
        folder = os.path.join(LESSONS, name)
        if not (m and os.path.isdir(folder)):
            continue
        files = sorted(f for f in os.listdir(folder) if f.endswith((".py", ".md")))
        main = next((f for f in files if f.endswith(".py") and not f.startswith("guided_")), None)
        english_md = [f for f in files if f.endswith(".md") and ".zh-" not in f]
        if "README.md" in files:
            title = open(os.path.join(folder, "README.md"), encoding="utf-8").readline().lstrip("# ").strip()
        elif main:
            title = _docstring(os.path.join(folder, main)).splitlines()[0]
        elif english_md:
            title = open(os.path.join(folder, english_md[0]), encoding="utf-8").readline().lstrip("# ").strip()
        else:
            title = name
        out.append({"n": int(m.group(1)), "folder": name, "title": title, "files": files})
    return out


def get_lesson(n):
    for lesson in list_lessons():
        if lesson["n"] == n:
            folder = os.path.join(LESSONS, lesson["folder"])
            lesson["content"] = {f: open(os.path.join(folder, f), encoding="utf-8").read() for f in lesson["files"]}
            return lesson
    return None


# --------------------------------------------------------------------- run
def run_code(code, lesson=None, stdin=""):
    """Run student code on the pretend robot, in its own folder, with a time limit."""
    if not _running.acquire(timeout=5):
        return {"ok": False, "output": "The lab is busy. Try again in a moment.", "exit_code": None}
    work = tempfile.mkdtemp(prefix="robotlab-")
    try:
        folder = os.path.join(work, "lessons", "lesson")
        os.makedirs(folder)
        os.symlink(os.path.join(LESSONS, "common"), os.path.join(work, "lessons", "common"))
        if lesson:
            src = next((os.path.join(LESSONS, x["folder"]) for x in list_lessons() if x["n"] == lesson), None)
            if src:
                for f in os.listdir(src):
                    if f.endswith(".json"):
                        shutil.copy(os.path.join(src, f), folder)
        path = os.path.join(folder, "main.py")
        with open(path, "w", encoding="utf-8") as f:
            f.write(code)
        env = {
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "PYTHONPATH": os.path.join(LESSONS, "sim") + os.pathsep + REPO,
            "ROBOTLAB_SIM": "1",
            "ROBOTLAB_SIM_SPEED": "8",
            "PYTHONUNBUFFERED": "1",
            "HOME": work,
        }
        try:
            p = subprocess.run([sys.executable, path], input=stdin or "\n" * 30, capture_output=True,
                               text=True, timeout=RUN_SECONDS, cwd=folder, env=env)
            out = (p.stdout + p.stderr).replace(path, "main.py")
            return {"ok": p.returncode == 0, "exit_code": p.returncode, "output": out[-MAX_OUTPUT:]}
        except subprocess.TimeoutExpired as e:
            out = (e.stdout or "") if isinstance(e.stdout, str) else (e.stdout or b"").decode(errors="replace")
            return {"ok": False, "exit_code": None, "timed_out": True,
                    "output": out[-MAX_OUTPUT:] + f"\n⏱ Stopped after {RUN_SECONDS} seconds. Is there a loop that never ends?"}
    finally:
        _running.release()
        shutil.rmtree(work, ignore_errors=True)


def run_code_live(code, lesson=None, stdin=""):
    """Run student code for REAL, via live_runner.py, streaming one JSON
    object per line (newline-delimited) as it happens: motor telemetry,
    sensor readings, camera frames, and the program's own print() output.
    Motors WILL move. Unlike run_code(), this is NOT the pretend robot --
    only call this when hardware_available() and the student chose "Run on
    the real Pi" -- and it is not sandboxed beyond what live_runner.py does.
    """
    if not _running.acquire(timeout=5):
        yield json.dumps({"type": "error", "message": "The lab is busy. Try again in a moment."}) + "\n"
        return
    work = tempfile.mkdtemp(prefix="robotlab-live-")
    proc = None
    try:
        folder = os.path.join(work, "lessons", "lesson")
        os.makedirs(folder)
        os.symlink(os.path.join(LESSONS, "common"), os.path.join(work, "lessons", "common"))
        if lesson:
            src = next((os.path.join(LESSONS, x["folder"]) for x in list_lessons() if x["n"] == lesson), None)
            if src:
                for f in os.listdir(src):
                    if f.endswith(".json"):
                        shutil.copy(os.path.join(src, f), folder)
        path = os.path.join(folder, "main.py")
        with open(path, "w", encoding="utf-8") as f:
            f.write(code)
        env = {
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "PYTHONPATH": REPO,  # real buildhat + real camera, not lessons/sim
            "PYTHONUNBUFFERED": "1",
            "HOME": work,
        }
        proc = subprocess.Popen([sys.executable, LIVE_RUNNER, path], cwd=folder, env=env,
                                 stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                 stderr=subprocess.STDOUT, text=True, bufsize=1)
        try:
            proc.stdin.write(stdin or "\n" * 30)
            proc.stdin.close()
        except (BrokenPipeError, OSError):
            pass
        deadline = time.monotonic() + RUN_SECONDS_LIVE
        for line in proc.stdout:
            line = line.rstrip("\n").replace(path, "main.py")
            if line.startswith("##LIVE##"):
                yield line[len("##LIVE##"):] + "\n"
            elif line:
                yield json.dumps({"type": "log", "line": line}) + "\n"
            if time.monotonic() > deadline:
                yield json.dumps({"type": "log",
                                   "line": f"⏱ Stopped after {RUN_SECONDS_LIVE} seconds."}) + "\n"
                break
        proc.stdout.close()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
        yield json.dumps({"type": "done", "exit_code": proc.returncode}) + "\n"
    except GeneratorExit:
        # The browser disconnected (Stop button, or the tab closed): send the
        # same signal a student's own Ctrl+C would, so each lesson's own
        # try/finally cleanup (left.stop(); right.stop(); eye.close()) still
        # runs, instead of abandoning the motors mid-spin.
        if proc is not None and proc.poll() is None:
            proc.send_signal(signal.SIGINT)
            try:
                proc.wait(timeout=2)
            except subprocess.TimeoutExpired:
                proc.kill()
        raise
    finally:
        _running.release()
        shutil.rmtree(work, ignore_errors=True)


MY_PROGRAMS = os.path.join(REPO, "my_programs")
SAFE_NAME = re.compile(r"[A-Za-z0-9_-]{1,40}\.py")


def class_code():
    """The class code from station.txt (CLASS_CODE=...) or LAB_CLASS_CODE. Empty = uploads off."""
    if os.environ.get("LAB_CLASS_CODE"):
        return os.environ["LAB_CLASS_CODE"]
    for boot in ("/boot/firmware", "/boot"):
        try:
            for line in open(os.path.join(boot, "station.txt"), encoding="utf-8", errors="ignore"):
                key, _, value = line.partition("=")
                if key.strip().upper() == "CLASS_CODE":
                    return value.strip()
        except OSError:
            continue
    return ""


def save_program(filename, code, given_code):
    expected = class_code()
    if not expected:
        return 403, {"error": "Uploads are off on this robot. The teacher sets CLASS_CODE in station.txt."}
    if given_code != expected:
        return 403, {"error": "Wrong class code."}
    if not SAFE_NAME.fullmatch(filename or ""):
        return 400, {"error": "Use a file name of letters, digits, _ or -, ending in .py"}
    if len(code.encode()) > 100_000:
        return 413, {"error": "That program is too big."}
    try:
        os.makedirs(MY_PROGRAMS, exist_ok=True)
        with open(os.path.join(MY_PROGRAMS, filename), "w", encoding="utf-8") as f:
            f.write(code)
    except OSError as e:
        return 500, {"error": f"Could not save the program here ({e.strerror})."}
    name = filename[:-3]
    return 200, {"message": f"Saved on {os.uname().nodename}. On the robot type:  robotlab run {name}"}


# ------------------------------------------------------------ cartoon-lab
def cartoon_asset(path):
    """Serve cartoon-lab's built static files under /cartoon/. `path` has the
    prefix stripped, e.g. "" or "/" for the app shell, "/assets/x.js" for a file."""
    rel = (path or "/").lstrip("/") or "index.html"
    full = os.path.normpath(os.path.join(CARTOON_DIST, rel))
    if not full.startswith(os.path.join(CARTOON_DIST, "")) and full != CARTOON_DIST:
        return None
    if not os.path.isfile(full):
        full = os.path.join(CARTOON_DIST, "index.html")
        if not os.path.isfile(full):
            return None
    ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
    with open(full, "rb") as f:
        return f.read(), ctype


def station_status():
    try:
        return open("/var/lib/robotlab/status.txt", encoding="utf-8").read()
    except OSError:
        return "No boot check on this computer."


# ------------------------------------------------------------------- HTTP
class Handler(BaseHTTPRequestHandler):
    server_version = "RobotLab/1.0"

    def log_message(self, fmt, *args):
        sys.stderr.write("lab: " + fmt % args + "\n")

    def _send(self, code, body, ctype="application/json", origin=None):
        data = body if isinstance(body, bytes) else (json.dumps(body) if ctype == "application/json" else body).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype + ("; charset=utf-8" if "json" in ctype or "text" in ctype else ""))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        allow = origin or ALLOW_ORIGIN
        if allow:
            self.send_header("Access-Control-Allow-Origin", allow)
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Class-Code")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        open_to_all = self.path.split("?")[0] in ("/api/upload", "/api/status")
        self._send(204, b"", "text/plain", origin="*" if open_to_all else None)

    def _upload(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY:
            return self._send(413, {"error": "too large"}, origin="*")
        try:
            body = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self._send(400, {"error": "send JSON"}, origin="*")
        code, reply = save_program(str(body.get("filename", "")), str(body.get("code", "")),
                                   self.headers.get("X-Class-Code", ""))
        return self._send(code, reply, origin="*")

    def do_GET(self):
        path = self.path.split("?")[0]
        if STATUS_ONLY and path != "/api/status":
            return self._send(404, {"error": "this robot station only shares its status"})
        if path in ("/", "/teacher"):
            page = "teacher.html" if path == "/teacher" else "index.html"
            html = open(os.path.join(STATIC, page), encoding="utf-8").read()
            return self._send(200, html.replace("__STATIONS__", json.dumps(STATIONS)), "text/html")
        if path == "/cartoon" or path.startswith("/cartoon/"):
            asset = cartoon_asset(path[len("/cartoon"):])
            if asset is None:
                return self._send(404, {"error": "cartoon-lab isn't built yet — run `npm run build` in cartoon-lab/"})
            body, ctype = asset
            return self._send(200, body, ctype)
        if path == "/api/lessons":
            return self._send(200, list_lessons())
        m = re.fullmatch(r"/api/lessons/(\d+)", path)
        if m:
            lesson = get_lesson(int(m.group(1)))
            return self._send(200, lesson) if lesson else self._send(404, {"error": "no such lesson"})
        if path == "/api/status":
            return self._send(200, {"host": os.uname().nodename, "status": station_status()}, origin="*")
        if path == "/api/hw_status":
            return self._send(200, {"available": hardware_available()})
        return self._send(404, {"error": "not found"})

    def do_POST(self):
        if self.path.split("?")[0] == "/api/upload":
            return self._upload()
        if STATUS_ONLY:
            return self._send(403, {"error": "this robot station only shares its status"})
        if TOKEN and self.headers.get("Authorization", "") != f"Bearer {TOKEN}":
            return self._send(401, {"error": "missing or wrong token"})
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY:
            return self._send(413, {"error": "too large"})
        try:
            body = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self._send(400, {"error": "send JSON"})
        if self.path == "/api/run":
            code = str(body.get("code", ""))
            if not code.strip():
                return self._send(400, {"error": "no code"})
            lesson = body.get("lesson")
            return self._send(200, run_code(code, int(lesson) if str(lesson).isdigit() else None,
                                            str(body.get("stdin", ""))))
        if self.path == "/api/run_live":
            return self._run_live(body)
        return self._send(404, {"error": "not found"})

    def _run_live(self, body):
        if not hardware_available():
            return self._send(409, {"error": "No real hardware library (buildhat) installed on this machine."})
        code = str(body.get("code", ""))
        if not code.strip():
            return self._send(400, {"error": "no code"})
        lesson = body.get("lesson")
        gen = run_code_live(code, int(lesson) if str(lesson).isdigit() else None, str(body.get("stdin", "")))
        self.send_response(200)
        self.send_header("Content-Type", "application/x-ndjson; charset=utf-8")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            for line in gen:
                self.wfile.write(line.encode())
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            gen.close()


def main():
    port = int(os.environ.get("LAB_PORT", "8080"))
    host = os.environ.get("LAB_HOST", "0.0.0.0")
    print(f"Robot Lab: http://localhost:{port}   (teacher view: /teacher)")
    ThreadingHTTPServer((host, port), Handler).serve_forever()


if __name__ == "__main__":
    main()
