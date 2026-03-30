#!/usr/bin/env python3
# Simple dev server — run: python3 serve.py
import http.server, socketserver, os, webbrowser

PORT = 8080
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args): pass  # quiet

print(f"Post Treematic → http://localhost:{PORT}")
print("Ctrl+C to stop\n")
with socketserver.TCPServer(("", PORT), Handler) as httpd:
    httpd.serve_forever()
