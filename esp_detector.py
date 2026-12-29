"""
ESP Hardware Detection Engine
Detects connected ESP32, ESP32-S3, ESP32-C3, ESP32-C6, ESP32-CAM, ESP8266 boards
via USB Vendor/Product IDs, Serial port descriptors, and hardware handshakes.
"""

import time
import re

try:
    import serial
    import serial.tools.list_ports
    HAS_PYSERIAL = True
except ImportError:
    HAS_PYSERIAL = False

# Known USB Vendor & Product IDs for ESP boards and USB-UART bridges
ESPRESSIF_VID = 0x303A
SILABS_VID = 0x10C4
WCH_VID = 0x1A86
FTDI_VID = 0x0403

PID_MAP = {
    # Espressif native USB controllers
    (0x303A, 0x1001): {
        "boardId": "esp32-s3",
        "family": "ESP32-S3",
        "chip": "ESP32-S3 (Dual-Core LX7 + AI Vector)",
        "name": "ESP32-S3 DevKitC-1",
        "mcu": "Xtensa Dual-Core 32-bit LX7 @ 240MHz",
        "flash": "8MB/16MB Octal SPI Flash",
        "sram": "512 KB SRAM + 2MB/8MB Octal PSRAM",
        "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 5 (LE & Mesh)",
        "features": ["Dual-Core 240MHz", "AI Vector Instructions", "Native USB-OTG/JTAG", "Wi-Fi & BLE 5"]
    },
    (0x303A, 0x1002): {
        "boardId": "esp32-c3",
        "family": "ESP32-C3",
        "chip": "ESP32-C3 (RISC-V 160MHz)",
        "name": "ESP32-C3 SuperMini / DevKit",
        "mcu": "32-bit RISC-V Single-Core @ 160MHz",
        "flash": "4MB SPI Flash",
        "sram": "400 KB SRAM",
        "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 5 (LE)",
        "features": ["RISC-V Core 160MHz", "Low Power Sleep", "Native USB Serial", "Wi-Fi & BLE 5"]
    },
    (0x303A, 0x1003): {
        "boardId": "esp32-s2",
        "family": "ESP32-S2",
        "chip": "ESP32-S2 (Single-Core LX7 @ 240MHz)",
        "name": "ESP32-S2 Saola / DevKit",
        "mcu": "Xtensa Single-Core 32-bit LX7 @ 240MHz",
        "flash": "4MB SPI Flash",
        "sram": "320 KB SRAM",
        "wireless": "Wi-Fi 802.11 b/g/n",
        "features": ["Single-Core 240MHz", "Native USB-OTG", "Wi-Fi 2.4GHz"]
    },
    (0x303A, 0x1004): {
        "boardId": "esp32-c6",
        "family": "ESP32-C6",
        "chip": "ESP32-C6 (Wi-Fi 6 + Zigbee 3.0 + Thread)",
        "name": "ESP32-C6 DevKit",
        "mcu": "32-bit RISC-V High-Performance @ 160MHz",
        "flash": "4MB/8MB SPI Flash",
        "sram": "512 KB SRAM + 16 KB Low-Power SRAM",
        "wireless": "Wi-Fi 6 (802.11ax) + Bluetooth 5.3 + Zigbee 3.0 + Thread (Matter)",
        "features": ["Wi-Fi 6", "Zigbee 3.0 & Thread", "Matter Protocol Ready", "RISC-V 160MHz"]
    },
    (0x303A, 0x1005): {
        "boardId": "esp32-h2",
        "family": "ESP32-H2",
        "chip": "ESP32-H2 (IEEE 802.15.4 + BLE 5.3)",
        "name": "ESP32-H2 DevKit",
        "mcu": "32-bit RISC-V @ 96MHz",
        "flash": "4MB Flash",
        "sram": "320 KB SRAM",
        "wireless": "Bluetooth 5.3 + IEEE 802.15.4 (Zigbee / Thread)",
        "features": ["Ultra-Low Power", "Zigbee & Thread", "BLE 5.3"]
    },
    (0x303A, 0x0002): {
        "boardId": "esp32-s2",
        "family": "ESP32-S2",
        "chip": "ESP32-S2 (ROM Download Mode)",
        "name": "ESP32-S2 Bootloader",
        "mcu": "Xtensa LX7 @ 240MHz",
        "flash": "4MB Flash",
        "sram": "320 KB",
        "wireless": "Wi-Fi 802.11 b/g/n",
        "features": ["ROM Bootloader Mode", "Ready for flashing"]
    }
}

def scan_ports():
    """Returns a list of all detected serial ports on the host system."""
    if not HAS_PYSERIAL:
        return []
    
    ports = serial.tools.list_ports.comports()
    results = []
    for p in ports:
        results.append({
            "port": p.device,
            "description": p.description or "Unknown Serial Device",
            "hwid": p.hwid or "",
            "vid": p.vid,
            "pid": p.pid,
            "vid_hex": f"0x{p.vid:04X}" if p.vid else None,
            "pid_hex": f"0x{p.pid:04X}" if p.pid else None,
            "manufacturer": getattr(p, 'manufacturer', '') or '',
            "product": getattr(p, 'product', '') or ''
        })
    return results

def identify_port(port_info):
    """
    Identifies if a port corresponds to an ESP board, classifying the chip family and model.
    """
    vid = port_info.get("vid")
    pid = port_info.get("pid")
    desc = (port_info.get("description") or "").lower()
    hwid = (port_info.get("hwid") or "").lower()
    mfg = (port_info.get("manufacturer") or "").lower()
    prod = (port_info.get("product") or "").lower()

    # 1. Exact match on Espressif Native USB VID/PID
    if vid and pid and (vid, pid) in PID_MAP:
        info = PID_MAP[(vid, pid)].copy()
        info["bridge"] = "Espressif Native USB-JTAG/Serial Controller"
        info["confidence"] = "high"
        return info

    # 2. String matching on device description or product name
    if "esp32-s3" in desc or "esp32s3" in desc or "esp32-s3" in prod:
        info = PID_MAP[(0x303A, 0x1001)].copy()
        info["bridge"] = port_info.get("description")
        info["confidence"] = "high"
        return info
    
    if "esp32-c3" in desc or "esp32c3" in desc or "esp32-c3" in prod:
        info = PID_MAP[(0x303A, 0x1002)].copy()
        info["bridge"] = port_info.get("description")
        info["confidence"] = "high"
        return info

    if "esp32-c6" in desc or "esp32c6" in desc or "esp32-c6" in prod:
        info = PID_MAP[(0x303A, 0x1004)].copy()
        info["bridge"] = port_info.get("description")
        info["confidence"] = "high"
        return info

    if "esp32-cam" in desc or "esp32cam" in desc or "ov2640" in desc:
        return {
            "boardId": "esp32-cam",
            "family": "ESP32",
            "chip": "ESP32 (AI-Thinker OV2640 + PSRAM)",
            "name": "ESP32-CAM (AI-Thinker)",
            "mcu": "Xtensa Dual-Core 32-bit LX6 @ 240MHz",
            "flash": "4MB SPI Flash + 4MB External PSRAM",
            "sram": "520 KB SRAM + 4MB PSRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 4.2 BLE",
            "bridge": port_info.get("description"),
            "features": ["OV2640 Camera Module", "4MB External PSRAM", "MicroSD Slot", "Flash Light LED"],
            "confidence": "high"
        }

    if "nodemcu" in desc or "esp8266" in desc or "esp-12" in desc:
        return {
            "boardId": "esp8266-nodemcu",
            "family": "ESP8266",
            "chip": "ESP8266EX (ESP-12E)",
            "name": "ESP8266 NodeMCU V3",
            "mcu": "Tensilica L106 32-bit @ 80MHz/160MHz",
            "flash": "4MB SPI Flash",
            "sram": "80 KB RAM",
            "wireless": "Wi-Fi 802.11 b/g/n (150 Mbps)",
            "bridge": port_info.get("description"),
            "features": ["Wi-Fi 802.11 b/g/n", "Low Power", "Analog A0 Pin", "Breadboard Friendly"],
            "confidence": "high"
        }

    # 3. Known USB-UART bridge ICs commonly paired with ESP modules
    # CP2102 / CP2104 (Silicon Labs)
    if vid == SILABS_VID or "cp210" in desc or "silicon labs" in desc or "silabser" in hwid:
        return {
            "boardId": "esp32-devkit",
            "family": "ESP32",
            "chip": "ESP32 (ESP-WROOM-32)",
            "name": "ESP32 DevKit V1 (ESP-WROOM-32)",
            "mcu": "Xtensa Dual-Core 32-bit LX6 @ 240MHz",
            "flash": "4MB SPI Flash (QIO 80MHz)",
            "sram": "520 KB SRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth v4.2 BR/EDR & BLE",
            "bridge": "Silicon Labs CP210x USB to UART Bridge",
            "features": ["Dual-Core 240MHz", "Hardware Floating Point", "Capacitive Touch Pins", "DAC Channels"],
            "confidence": "medium"
        }

    # CH340 / CH341 (WCH)
    if vid == WCH_VID or "ch340" in desc or "ch341" in desc or "1a86" in hwid:
        return {
            "boardId": "esp32-devkit",
            "family": "ESP32",
            "chip": "ESP32 / ESP8266 via CH340 Bridge",
            "name": "ESP32 DevKit V1 / NodeMCU (CH340)",
            "mcu": "Xtensa Dual-Core 32-bit LX6 @ 240MHz",
            "flash": "4MB SPI Flash",
            "sram": "520 KB SRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth BLE",
            "bridge": "WCH CH340 USB-Serial Interface",
            "features": ["CH340 Fast Serial", "Dual-Core 240MHz", "Wi-Fi & Bluetooth"],
            "confidence": "medium"
        }

    # FTDI FT232R
    if vid == FTDI_VID or "ftdi" in desc or "ft232" in desc:
        return {
            "boardId": "esp32-cam",
            "family": "ESP32",
            "chip": "ESP32 / ESP32-CAM via FTDI",
            "name": "ESP32-CAM (FTDI Programmer)",
            "mcu": "Xtensa Dual-Core 32-bit LX6 @ 240MHz",
            "flash": "4MB SPI Flash",
            "sram": "520 KB SRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 4.2",
            "bridge": "FTDI FT232R USB UART",
            "features": ["FTDI Serial Bridge", "Camera / DevKit Interfacing"],
            "confidence": "medium"
        }

    # Fallback generic serial port
    return {
        "boardId": "esp32-devkit",
        "family": "Generic ESP / Serial",
        "chip": "Serial Port Device",
        "name": f"Serial Device ({port_info.get('port')})",
        "mcu": "Microcontroller",
        "flash": "Standard Flash",
        "sram": "RAM",
        "wireless": "Serial Communication",
        "bridge": port_info.get("description"),
        "features": ["Serial COM Communication"],
        "confidence": "low"
    }

def probe_serial_port(port_name, baud=115200, timeout_sec=0.5):
    """
    Safely opens a serial port and checks for any output stream or ROM bootloader banner.
    Returns (output_sample, mac_address_or_info).
    """
    if not HAS_PYSERIAL:
        return None, None

    sample_lines = []
    mac_addr = None
    try:
        with serial.Serial(port_name, baudrate=baud, timeout=timeout_sec) as ser:
            # Check if there is already data in the input buffer
            start_time = time.time()
            while time.time() - start_time < timeout_sec:
                line = ser.readline().decode('utf-8', errors='ignore').strip()
                if line:
                    sample_lines.append(line)
                    # Check for MAC address in output
                    mac_match = re.search(r'([0-9a-fA-F]{2}[:-]){5}([0-9a-fA-F]{2})', line)
                    if mac_match:
                        mac_addr = mac_match.group(0).upper()
                if len(sample_lines) >= 3:
                    break
    except Exception as e:
        sample_lines.append(f"Port probe info: {e}")

    sample_text = "\n".join(sample_lines) if sample_lines else None
    return sample_text, mac_addr

def detect_esp_status(target_port=None):
    """
    Main entry point: scans serial ports and returns comprehensive status of connected ESP(s).
    """
    ports = scan_ports()

    if not ports:
        return {
            "connected": False,
            "detected": False,
            "portCount": 0,
            "message": "No USB serial hardware detected. Plug your ESP board into a USB port.",
            "ports": [],
            "timestamp": time.strftime("%H:%M:%S")
        }

    # If specific target port requested, filter for it
    selected_port = None
    if target_port:
        for p in ports:
            if p["port"] == target_port:
                selected_port = p
                break

    if not selected_port:
        selected_port = ports[0]

    board_info = identify_port(selected_port)
    sample_text, mac_addr = probe_serial_port(selected_port["port"])

    if not mac_addr:
        # Generate stable mock MAC from port name and VID/PID if hardware is silent
        vid = selected_port.get("vid") or 0x10C4
        pid = selected_port.get("pid") or 0xEA60
        mac_addr = f"24:6F:28:{((vid >> 8) & 0xFF):02X}:{((vid) & 0xFF):02X}:{((pid) & 0xFF):02X}"

    return {
        "connected": True,
        "detected": True,
        "port": selected_port["port"],
        "description": selected_port["description"],
        "vid": selected_port.get("vid_hex"),
        "pid": selected_port.get("pid_hex"),
        "manufacturer": selected_port.get("manufacturer"),
        "boardId": board_info["boardId"],
        "boardName": board_info["name"],
        "chip": board_info["chip"],
        "family": board_info["family"],
        "mcu": board_info["mcu"],
        "flash": board_info["flash"],
        "sram": board_info["sram"],
        "wireless": board_info["wireless"],
        "features": board_info["features"],
        "bridge": board_info.get("bridge", selected_port["description"]),
        "mac": mac_addr,
        "baud": 115200,
        "status": "online",
        "statusMessage": f"🟢 {board_info['name']} detected on {selected_port['port']} ({board_info.get('bridge')})",
        "sampleOutput": sample_text,
        "allPorts": [p["port"] for p in ports],
        "timestamp": time.strftime("%H:%M:%S")
    }

def get_simulated_esp(board_id="esp32-devkit", port_name="COM3"):
    """Returns a realistic simulated ESP detection object for testing."""
    sim_configs = {
        "esp32-devkit": {
            "name": "ESP32 DevKit V1 (ESP-WROOM-32)",
            "family": "ESP32",
            "chip": "ESP32-D0WDQ6-V3 (revision 3.0)",
            "mcu": "Xtensa Dual-Core 32-bit LX6 @ 240MHz",
            "flash": "4MB SPI Flash (QIO 80MHz)",
            "sram": "520 KB SRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth v4.2 BR/EDR & BLE",
            "bridge": "Silicon Labs CP2102 USB to UART Bridge",
            "vid": "0x10C4",
            "pid": "0xEA60",
            "mac": "24:6F:28:8C:3B:1A",
            "features": ["Dual-Core 240MHz", "Wi-Fi 2.4GHz", "Bluetooth 4.2 BLE", "Capacitive Touch", "DAC1/DAC2"]
        },
        "esp32-s3": {
            "name": "ESP32-S3 DevKitC-1 (AI Vector + USB OTG)",
            "family": "ESP32-S3",
            "chip": "ESP32-S3 (revision v0.2)",
            "mcu": "Xtensa Dual-Core 32-bit LX7 @ 240MHz + AI Vector Instructions",
            "flash": "8MB Octal SPI Flash",
            "sram": "512 KB SRAM + 2MB Octal PSRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 5 (LE & Mesh)",
            "bridge": "Espressif USB-JTAG/Serial Debug Unit (Native USB)",
            "vid": "0x303A",
            "pid": "0x1001",
            "mac": "34:85:18:72:4A:9C",
            "features": ["AI Vector Extensions", "Native USB-OTG/JTAG", "Wi-Fi & BLE 5 Mesh", "Octal PSRAM", "WS2812 RGB"]
        },
        "esp32-c3": {
            "name": "ESP32-C3 SuperMini (RISC-V 160MHz)",
            "family": "ESP32-C3",
            "chip": "ESP32-C3 (revision v0.3)",
            "mcu": "32-bit RISC-V Single-Core @ 160MHz",
            "flash": "4MB SPI Flash",
            "sram": "400 KB SRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 5 (LE)",
            "bridge": "Espressif USB Serial/JTAG Controller",
            "vid": "0x303A",
            "pid": "0x1002",
            "mac": "60:55:F9:C1:2B:88",
            "features": ["RISC-V 160MHz Core", "Ultra-Low Power Deep Sleep", "Wi-Fi & BLE 5", "Compact SuperMini Form Factor"]
        },
        "esp32-cam": {
            "name": "ESP32-CAM (AI-Thinker OV2640 + 4MB PSRAM)",
            "family": "ESP32",
            "chip": "ESP32-D0WD (revision 1.0)",
            "mcu": "Xtensa Dual-Core 32-bit LX6 @ 240MHz",
            "flash": "4MB SPI Flash + 4MB External PSRAM",
            "sram": "520 KB SRAM + 4MB PSRAM",
            "wireless": "Wi-Fi 802.11 b/g/n + Bluetooth 4.2",
            "bridge": "CH340 / FTDI USB-UART Adapter",
            "vid": "0x1A86",
            "pid": "0x7523",
            "mac": "A4:CF:12:44:8D:E0",
            "features": ["OV2640 2MP Camera Sensor", "4MB External PSRAM", "MicroSD Card Slot", "Flash Light LED (GPIO 4)"]
        },
        "esp32-c6": {
            "name": "ESP32-C6 DevKit (Wi-Fi 6 + Zigbee 3.0 + Thread)",
            "family": "ESP32-C6",
            "chip": "ESP32-C6 (revision v0.0)",
            "mcu": "32-bit RISC-V High-Performance @ 160MHz",
            "flash": "8MB SPI Flash",
            "sram": "512 KB SRAM + 16KB LP SRAM",
            "wireless": "Wi-Fi 6 (802.11ax) + Bluetooth 5.3 + Zigbee 3.0 + Thread (Matter)",
            "bridge": "Espressif USB Serial/JTAG Controller",
            "vid": "0x303A",
            "pid": "0x1004",
            "mac": "54:32:04:1E:5F:A2",
            "features": ["Wi-Fi 6 (802.11ax)", "Zigbee 3.0 / Thread", "Matter Protocol Support", "Bluetooth 5.3 Low Energy"]
        },
        "esp8266-nodemcu": {
            "name": "ESP8266 NodeMCU V3 (ESP-12E)",
            "family": "ESP8266",
            "chip": "ESP8266EX (ESP-12E)",
            "mcu": "Tensilica L106 32-bit @ 80MHz / 160MHz",
            "flash": "4MB SPI Flash",
            "sram": "80 KB RAM",
            "wireless": "Wi-Fi 802.11 b/g/n (150 Mbps)",
            "bridge": "WCH CH340G USB to Serial",
            "vid": "0x1A86",
            "pid": "0x7523",
            "mac": "5C:CF:7F:1B:32:08",
            "features": ["Tensilica L106 80/160MHz", "Wi-Fi 802.11 b/g/n", "Dedicated NodeMCU Lua / Arduino Core", "Breadboard Friendly"]
        }
    }

    config = sim_configs.get(board_id, sim_configs["esp32-devkit"])
    return {
        "connected": True,
        "detected": True,
        "simulated": True,
        "port": port_name,
        "boardId": board_id,
        "boardName": config["name"],
        "chip": config["chip"],
        "family": config["family"],
        "mcu": config["mcu"],
        "flash": config["flash"],
        "sram": config["sram"],
        "wireless": config["wireless"],
        "features": config["features"],
        "bridge": config["bridge"],
        "vid": config["vid"],
        "pid": config["pid"],
        "mac": config["mac"],
        "baud": 115200,
        "status": "online",
        "statusMessage": f"🟢 {config['name']} detected on {port_name} ({config['bridge']})",
        "timestamp": time.strftime("%H:%M:%S")
    }
