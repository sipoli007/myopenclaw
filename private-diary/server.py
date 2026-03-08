#!/usr/bin/env python3
"""
Private Diary Server with JSON file storage
"""

import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

PORT = 8080
DIARY_FILE = "diaries.json"
DIARY_DIR = r"D:\60.robot\claude\private-diary2\private-diary2\private-diary"

class DiaryHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/diaries':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            file_path = os.path.join(DIARY_DIR, DIARY_FILE)
            if os.path.exists(file_path):
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = f.read()
            else:
                data = '[]'
            self.wfile.write(data.encode('utf-8'))
        else:
            super().do_GET()
    
    def do_POST(self):
        if self.path == '/api/diaries':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                diaries = json.loads(post_data.decode('utf-8'))
                file_path = os.path.join(DIARY_DIR, DIARY_FILE)
                with open(file_path, 'w', encoding='utf-8') as f:
                    json.dump(diaries, f, ensure_ascii=False, indent=2)
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(b'{"status":"ok"}')
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
        else:
            self.send_error(404)
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == '__main__':
    os.chdir(DIARY_DIR)
    server = HTTPServer(('localhost', PORT), DiaryHandler)
    print(f"Private Diary Server running at http://localhost:{PORT}")
    print(f"Diary file: {os.path.join(DIARY_DIR, DIARY_FILE)}")
    server.serve_forever()
