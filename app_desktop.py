"""
ESP32 Studio — Native Desktop Application
Powered by pywebview (Edge WebView2) & pyserial for real hardware interfacing.
"""

import os
import sys
import threading
import time
import json
import serial
import serial.tools.list_ports
import webview

import esp_detector

APP_DIR = os.path.dirname(os.path.abspath(__file__))

class ESP32DesktopAPI:
    """Native Python API exposed to JavaScript in the desktop window."""

    def __init__(self):
        self._serial_conn = None
        self._reading_thread = None
        self._stop_reading = threading.Event()
        self._window = None

    def set_window(self, window):
        self._window = window

    def is_desktop_app(self):
        """Returns True to indicate running in native desktop environment."""
        return True

    def list_com_ports(self):
        """Scan real physical COM ports on the Windows machine."""
        return esp_detector.scan_ports()

    def detect_esp(self, port_name=None, simulate=None):
        """Detect what kind of ESP board is connected to the port."""
        if simulate:
            return esp_detector.get_simulated_esp(simulate, port_name=port_name or "COM3")
        return esp_detector.detect_esp_status(target_port=port_name)

    def connect_serial(self, port_name, baud_rate=115200):
        """Connect to real physical hardware serial port or return simulated."""
        try:
            if self._serial_conn and self._serial_conn.is_open:
                self._serial_conn.close()

            self._serial_conn = serial.Serial(port_name, baudrate=int(baud_rate), timeout=0.1)
            self._stop_reading.clear()

            # Start background reading thread to pipe data to JS
            def reader():
                while not self._stop_reading.is_set() and self._serial_conn and self._serial_conn.is_open:
                    try:
                        line = self._serial_conn.readline().decode('utf-8', errors='replace')
                        if line and self._window:
                            escaped = json.dumps(line.rstrip('\r\n'))
                            self._window.evaluate_js(f"window.onDesktopSerialData && window.onDesktopSerialData({escaped})")
                    except Exception:
                        break
                    time.sleep(0.01)

            self._reading_thread = threading.Thread(target=reader, daemon=True)
            self._reading_thread.start()
            return {"status": "ok", "port": port_name, "baud": baud_rate, "mode": "hardware"}

        except Exception as e:
            # Return hardware connection error or fallback info
            return {"status": "error", "error": str(e), "mode": "simulated_fallback"}

    def disconnect_serial(self):
        """Disconnect active serial port."""
        self._stop_reading.set()
        if self._serial_conn and self._serial_conn.is_open:
            self._serial_conn.close()
            self._serial_conn = None
        return {"status": "disconnected"}

    def send_serial(self, data):
        """Send data over physical COM port."""
        if self._serial_conn and self._serial_conn.is_open:
            try:
                self._serial_conn.write(data.encode('utf-8'))
                return {"status": "sent", "length": len(data)}
            except Exception as e:
                return {"status": "error", "error": str(e)}
        return {"status": "not_connected"}

    def save_project_file(self, filename, content):
        """Save sketch file directly to local disk."""
        try:
            path = os.path.join(APP_DIR, filename)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(content)
            return {"status": "ok", "path": path}
        except Exception as e:
            return {"status": "error", "error": str(e)}

    def read_project_file(self, filename):
        """Read sketch file from local disk."""
        try:
            path = os.path.join(APP_DIR, filename)
            if os.path.exists(path):
                with open(path, 'r', encoding='utf-8') as f:
                    return {"status": "ok", "content": f.read()}
            return {"status": "not_found"}
        except Exception as e:
            return {"status": "error", "error": str(e)}


def start_app():
    api = ESP32DesktopAPI()
    index_html = os.path.join(APP_DIR, 'index.html')

    # Create native standalone desktop window
    window = webview.create_window(
        title='ESP32 Studio — Hardware IDE',
        url=f'file:///{index_html.replace(os.sep, "/")}',
        width=1380,
        height=860,
        min_size=(1024, 680),
        js_api=api,
        background_color='#0d1117'
    )
    api.set_window(window)

    print("Launching ESP32 Studio native desktop application window...")
    webview.start(debug=False)


if __name__ == '__main__':
    start_app()
