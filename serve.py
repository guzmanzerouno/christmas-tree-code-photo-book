#!/usr/bin/env python3
"""Minimal static server for the tree: no cache, and reachable on the local network.

Usage:  python3 serve.py [port]      (8791 by default)
Open the "en tu teléfono" URL from a phone on the same Wi-Fi.
"""
import functools
import http.server
import os
import socket
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


if __name__ == "__main__":
    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("0.0.0.0", PORT), handler) as srv:
        ip = lan_ip()
        print(f"arbolito  ·  en esta compu:   http://localhost:{PORT}", flush=True)
        if ip:
            print(f"          ·  en tu teléfono:  http://{ip}:{PORT}", flush=True)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
