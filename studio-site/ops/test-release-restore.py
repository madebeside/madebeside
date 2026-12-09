"""Back up a static build, restore to an isolated folder, and verify every file."""
import argparse
import hashlib
from functools import partial
from http.client import HTTPConnection
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile, ZIP_DEFLATED


def manifest(folder):
    hashes = {}
    for path in folder.rglob("*"):
        if path.is_file():
            with path.open("rb") as file:
                hashes[path.relative_to(folder).as_posix()] = hashlib.file_digest(file, "sha256").hexdigest()
    return hashes


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("build", type=Path)
parser.add_argument("archive", type=Path)
args = parser.parse_args()
build = args.build.resolve()
archive = args.archive.resolve()
if archive.is_relative_to(build) or not all((build / page).is_file() for page in ("index.html", "404.html")):
    parser.error("Choose a built site and a new archive path outside the build directory.")
original = manifest(build)
with ZipFile(archive, "x", ZIP_DEFLATED) as output:
    for name in sorted(original):
        output.write(build / name, name)
with TemporaryDirectory() as scratch, ZipFile(archive) as backup:
    backup.extractall(scratch)
    if manifest(Path(scratch)) != original:
        raise RuntimeError("Restored contents differ from the build")
    handler = partial(SimpleHTTPRequestHandler, directory=scratch)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            client = HTTPConnection("127.0.0.1", server.server_port, timeout=5)
            for route, file in [("/", "index.html"), ("/404.html", "404.html"), ("/favicon.ico", "favicon.ico")]:
                client.request("GET", route)
                response = client.getresponse()
                if response.status != 200 or hashlib.sha256(response.read()).hexdigest() != original[file]:
                    raise RuntimeError(f"Restored HTTP response failed verification for {route}")
            client.close()
        finally:
            server.shutdown()
            thread.join()
print(f"Restored and SHA-256 verified all {len(original)} files from {archive}")
