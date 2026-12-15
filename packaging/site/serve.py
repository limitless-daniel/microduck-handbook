#!/usr/bin/env python3
"""Zero-dependency local static server for the MicroDuck handbook.

Usage:
    python3 serve.py [port] [host]
    python3 serve.py 4173            # http://127.0.0.1:4173/
    python3 serve.py 4173 0.0.0.0    # share on the LAN (use your machine IP)

The site is a single self-contained index.html, so you can also just open
index.html directly in a browser or upload this folder to any static host.
"""
import http.server
import os
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "4173"))
HOST = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("HOST", "127.0.0.1")
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, fmt, *args):
        # Keep the console clean; uncomment for request logs.
        # sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))
        pass


class ReusableServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    if not os.path.isfile(os.path.join(ROOT, "index.html")):
        print("找不到 index.html；请在解压后的 site 目录中运行本脚本。")
        sys.exit(1)
    try:
        with ReusableServer((HOST, PORT), Handler) as httpd:
            shown = "127.0.0.1" if HOST in ("0.0.0.0", "::") else HOST
            print(f"MicroDuck 手搓手册已启动： http://{shown}:{PORT}/")
            if HOST in ("0.0.0.0", "::"):
                print("已监听所有网卡：同一局域网的其他设备可用本机 IP 访问（注意防火墙）。")
            print("按 Ctrl+C 停止。离线也可直接用浏览器打开 index.html。")
            httpd.serve_forever()
    except OSError as error:
        print(f"启动失败：{error}")
        print(f"端口 {PORT} 可能已被占用；换一个端口：python3 serve.py 4180")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\n已停止。")


if __name__ == "__main__":
    main()
