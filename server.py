import http.server
import socketserver
import os
import sys
import json
import urllib.parse
import esp_detector

PORT = 5173
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        # API: Detect ESP Hardware
        if path == '/api/detect-esp':
            target_port = query.get('port', [None])[0]
            simulate = query.get('simulate', [None])[0]

            if simulate:
                result = esp_detector.get_simulated_esp(simulate, port_name=target_port or "COM3")
            else:
                result = esp_detector.detect_esp_status(target_port=target_port)

            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok", "data": result}).encode('utf-8'))
            return

        # API: List all ports
        if path == '/api/ports':
            ports = esp_detector.scan_ports()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok", "ports": ports}).encode('utf-8'))
            return

        # API: Load main.ino code from disk
        if path == '/api/load-code':
            main_ino_path = os.path.join(DIRECTORY, 'main.ino')
            code = ""
            if os.path.exists(main_ino_path):
                with open(main_ino_path, 'r', encoding='utf-8') as f:
                    code = f.read()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok", "code": code, "filename": "main.ino"}).encode('utf-8'))
            return

        # Default static file handling
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == '/api/save-code':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode('utf-8'))
                code = data.get('code', '')
                filename = data.get('filename', 'main.ino')
                safe_name = os.path.basename(filename)
                target_path = os.path.join(DIRECTORY, safe_name)
                with open(target_path, 'w', encoding='utf-8') as f:
                    f.write(code)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "ok", "message": f"Saved {safe_name} successfully."}).encode('utf-8'))
                return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "error", "message": str(e)}).encode('utf-8'))
                return

        self.send_response(404)
        self.end_headers()

    def guess_type(self, path):
        if path.endswith('.js'):
            return 'application/javascript'
        if path.endswith('.css'):
            return 'text/css'
        if path.endswith('.html'):
            return 'text/html'
        if path.endswith('.json'):
            return 'application/json'
        return super().guess_type(path)


if __name__ == '__main__':
    print(f"Starting ESP32 Studio server on http://localhost:{PORT}")
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print(f"ESP32 Studio running at http://localhost:{PORT}")
            sys.stdout.flush()
            httpd.serve_forever()
    except Exception as e:
        print(f"Error starting server: {e}")
