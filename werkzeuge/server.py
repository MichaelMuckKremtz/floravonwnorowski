#!/usr/bin/env python3
"""Kleiner Webserver für die AR-Galerie.

- liefert die Seite (Hauptordner des Repos) aus, mit den richtigen Typen für .usdz und .glb
  (wichtig, damit das iPhone AR Quick Look öffnet statt die Datei herunterzuladen)
- ist im ganzen WLAN erreichbar, z. B. zum Testen mit dem iPhone oder auf der Ausstellung
- nimmt vom Rahmen-Generator Modelle entgegen und speichert sie in „modelle/“,
  aber NUR von diesem Rechner selbst (127.0.0.1), nicht von anderen Geräten im Netz

Start:   python3 werkzeuge/server.py          (Port 8765, passend zum QR-Code)
         python3 werkzeuge/server.py 8080     (anderer Port)
"""

import gzip
import http.server
import json
import os
import re
import socket
import sys
from urllib.parse import urlparse, parse_qs

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = REPO   # Hauptordner = die Seite, wie GitHub Pages sie ausliefert
SAVE_DIR = "modelle"
MAX_UPLOAD = 200 * 1024 * 1024
SAFE_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$")


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".usdz": "model/vnd.usdz+zip",
        ".glb": "model/gltf-binary",
        ".gltf": "model/gltf+json",
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".csv": "text/csv; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    # Zwischenspeichern im Browser: Bibliotheken, Modelle und Fotos ändern sich selten und sind groß,
    # alles andere (Seiten, Texte) wird bei jedem Aufruf kurz nachgefragt (304, wenn unverändert).
    LANGE = ("/vendor/", "/modelle/", "/inhalt/bilder/", "/inhalt/gross/")

    def end_headers(self):
        pfad = urlparse(self.path).path
        if pfad.startswith(self.LANGE) and not pfad.endswith(".json"):
            self.send_header("Cache-Control", "public, max-age=86400")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def _local(self):
        return self.client_address[0] in ("127.0.0.1", "::1", "::ffff:127.0.0.1")

    def _send(self, code, body, ctype="text/plain; charset=utf-8"):
        data = body.encode("utf-8") if isinstance(body, str) else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        pfad = urlparse(self.path).path
        if pfad.startswith("/eingabe/"):   # lokales Rohmaterial (auch Privates) nie über das Netz ausliefern
            return self._send(404, "nicht gefunden")
        if pfad == "/api/status":
            return self._send(200, json.dumps({"speichern": self._local()}), "application/json")
        # Text-Dateien (v. a. three.js) gepackt ausliefern: ein Viertel der Datenmenge, lädt am Handy deutlich schneller
        if pfad.endswith((".js", ".html", ".json", ".css", ".csv")) and "gzip" in self.headers.get("Accept-Encoding", ""):
            datei = os.path.realpath(os.path.join(ROOT, pfad.lstrip("/")))
            if datei.startswith(ROOT + os.sep) and os.path.isfile(datei):
                return self._send_gzip(datei)
        return super().do_GET()

    _gz_cache = {}

    def _send_gzip(self, datei):
        mtime = os.path.getmtime(datei)
        hit = self._gz_cache.get(datei)
        if not hit or hit[0] != mtime:
            with open(datei, "rb") as f:
                hit = (mtime, gzip.compress(f.read(), 6))
            self._gz_cache[datei] = hit
        data = hit[1]
        etag = '"%x-gz"' % int(mtime * 1000)
        if self.headers.get("If-None-Match") == etag:
            self.send_response(304)
            self.send_header("ETag", etag)
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("ETag", etag)
        self.send_header("Content-Type", self.guess_type(datei))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        url = urlparse(self.path)
        if url.path != "/api/speichern":
            return self._send(404, "Unbekannt")
        if not self._local():
            return self._send(403, "Speichern ist nur von diesem Rechner aus erlaubt.")
        pfad = parse_qs(url.query).get("pfad", [""])[0]
        teile = pfad.split("/")
        if len(teile) != 2 or teile[0] != SAVE_DIR or not SAFE_NAME.match(teile[1]) \
                or not teile[1].lower().endswith((".glb", ".usdz", ".json")):
            return self._send(400, "Ungültiger Dateiname")
        laenge = int(self.headers.get("Content-Length") or 0)
        if laenge <= 0 or laenge > MAX_UPLOAD:
            return self._send(400, "Ungültige Dateigröße")
        daten = self.rfile.read(laenge)
        ziel_dir = os.path.join(ROOT, SAVE_DIR)
        os.makedirs(ziel_dir, exist_ok=True)
        ziel = os.path.join(ziel_dir, teile[1])
        tmp = ziel + ".tmp"
        with open(tmp, "wb") as f:
            f.write(daten)
        os.replace(tmp, ziel)
        return self._send(200, "ok")


def lan_ips():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ips.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    return sorted(ip for ip in ips if not ip.startswith("127."))


def local_hostname():
    """Bonjour-Name des Macs, z. B. muck4pro.local – bleibt gleich, auch wenn sich die IP ändert."""
    try:
        import subprocess
        n = subprocess.run(["scutil", "--get", "LocalHostName"], capture_output=True, text=True, timeout=2).stdout.strip()
        return f"{n.lower()}.local" if n else None
    except Exception:
        return None


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", 8765))
    server = http.server.ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"\n  AR-Galerie läuft.\n")
    print(f"  Auf diesem Mac:   http://localhost:{port}/")
    name = local_hostname()
    if name:
        print(f"  Im WLAN (Name):   http://{name}:{port}/wohnzimmer-viewer.html")
    for ip in lan_ips():
        print(f"  Im WLAN (IP):     http://{ip}:{port}/")
    print(f"\n  Generator:  /rahmen-generator.html")
    print(f"  Viewer:     /wohnzimmer-viewer.html")
    print(f"  QR-Code:    /qr-handy.html")
    print(f"\n  Beenden mit Ctrl+C\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
