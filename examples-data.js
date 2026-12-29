// Ready-to-use ESP32 Starter Templates
export const STARTER_PROJECTS = {
  "blink": {
    name: "Blink (Onboard LED)",
    description: "Classic Hello World blinking onboard LED on GPIO 2.",
    board: "ESP32 Dev Module",
    files: {
      "main.ino": `/*
  ESP32 Classic Blink Example
  Blinks the onboard LED on GPIO 2 every 1000ms.
*/

#define LED_PIN 2

void setup() {
  Serial.begin(115200);
  delay(500);
  
  pinMode(LED_PIN, OUTPUT);
  Serial.println("=================================");
  Serial.println("  ESP32 Studio: Blink Demo Ready ");
  Serial.println("=================================");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("[LED] Status: HIGH (ON)");
  delay(1000);

  digitalWrite(LED_PIN, LOW);
  Serial.println("[LED] Status: LOW (OFF)");
  delay(1000);
}`
    }
  },

  "bme280-station": {
    name: "BME280 Weather Station",
    description: "Read Temperature, Humidity & Pressure over I2C (GPIO 21 SDA, GPIO 22 SCL).",
    board: "ESP32 Dev Module",
    files: {
      "main.ino": `/*
  ESP32 Environmental Telemetry Monitor
  Sensor: Adafruit BME280 (I2C)
  SDA: GPIO 21 | SCL: GPIO 22
*/

#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;
unsigned long lastReadTime = 0;
const long interval = 2000; // 2 seconds

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println("============================================");
  Serial.println("  ESP32 BME280 Weather Telemetry Station   ");
  Serial.println("============================================");

  Wire.begin(21, 22);

  if (!bme.begin(0x76)) {
    Serial.println("[WARN] Sensor at 0x76 not found. Trying 0x77...");
    if (!bme.begin(0x77)) {
      Serial.println("[ERROR] Could not find BME280! Check wiring to SDA(21), SCL(22).");
      while (1) { delay(1000); }
    }
  }

  Serial.println("[OK] BME280 Sensor initialized successfully.");
}

void loop() {
  unsigned long now = millis();
  if (now - lastReadTime >= interval) {
    lastReadTime = now;

    float temperature = bme.readTemperature();
    float humidity = bme.readHumidity();
    float pressure = bme.readPressure() / 100.0F;

    // Output formatted for both Serial Monitor and Serial Plotter
    Serial.printf("[BME280] Temp: %.2f *C | Hum: %.2f %% | Pres: %.2f hPa\\n", 
      temperature, humidity, pressure);
    
    // Serial Plotter format: variable:value
    Serial.printf("Temp:%.2f,Humidity:%.2f,Pressure:%.2f\\n",
      temperature, humidity, pressure);
  }
}`
    }
  },

  "wifi-scan": {
    name: "WiFi Scanner & Web Server",
    description: "Scan available 2.4GHz WiFi APs and host a local web dashboard.",
    board: "ESP32 Dev Module",
    files: {
      "main.ino": `/*
  ESP32 WiFi Scanner & Embedded Web Server
*/

#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);

void handleRoot() {
  String html = "<!DOCTYPE html><html><head><title>ESP32 Web Studio</title></head>";
  html += "<body style='font-family:sans-serif; background:#121212; color:#00ffaa; padding:40px;'>";
  html += "<h1>ESP32 IoT Node Active</h1>";
  html += "<p>Uptime: " + String(millis() / 1000) + " seconds</p>";
  html += "<p>Free Heap: " + String(ESP.getFreeHeap()) + " bytes</p>";
  html += "</body></html>";
  server.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("Scanning 2.4GHz WiFi networks...");
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  delay(100);

  int n = WiFi.scanNetworks();
  Serial.printf("[SCAN] Found %d networks\\n", n);
  for (int i = 0; i < n; ++i) {
    Serial.printf("  %2d: %-25s (%d dBm) %s\\n", 
      i + 1, 
      WiFi.SSID(i).c_str(), 
      WiFi.RSSI(i), 
      WiFi.encryptionType(i) == WIFI_AUTH_OPEN ? "Open" : "Secured");
  }

  // Connect to AP
  WiFi.begin("HomeIoT_Lab", "SuperSecretKey");
  Serial.print("Connecting to WiFi");
  int timeout = 0;
  while (WiFi.status() != WL_CONNECTED && timeout < 10) {
    delay(500);
    Serial.print(".");
    timeout++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\\n[OK] WiFi Connected!");
    Serial.print("[IP] IP Address: ");
    Serial.println(WiFi.localIP());
    server.on("/", handleRoot);
    server.begin();
    Serial.println("[HTTP] Server started on port 80");
  } else {
    Serial.println("\\n[INFO] Starting in Offline Standalone Mode.");
  }
}

void loop() {
  server.handleClient();
  delay(2);
}`
    }
  },

  "freertos-dual": {
    name: "FreeRTOS Dual-Core Multitasking",
    description: "Run independent tasks concurrently on Core 0 and Core 1.",
    board: "ESP32 Dev Module",
    files: {
      "main.ino": `/*
  ESP32 FreeRTOS Dual-Core Multitasking Demo
  Core 0: High-frequency telemetry acquisition
  Core 1: System heartbeat and watchdog
*/

TaskHandle_t TaskCore0Handle;
TaskHandle_t TaskCore1Handle;

void TaskCore0Code(void * pvParameters) {
  Serial.printf("[TASK 0] Pinned to Core %d\\n", xPortGetCoreID());
  for(;;) {
    Serial.printf("[Core 0] Heavy computation cycle @ %lu ms\\n", millis());
    vTaskDelay(1500 / portTICK_PERIOD_MS);
  }
}

void TaskCore1Code(void * pvParameters) {
  Serial.printf("[TASK 1] Pinned to Core %d\\n", xPortGetCoreID());
  for(;;) {
    Serial.printf("[Core 1] Heartbeat & Memory: %d bytes free\\n", ESP.getFreeHeap());
    vTaskDelay(1000 / portTICK_PERIOD_MS);
  }
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("========================================");
  Serial.println("  ESP32 FreeRTOS Dual-Core Initializer  ");
  Serial.println("========================================");

  xTaskCreatePinnedToCore(
    TaskCore0Code,
    "TaskCore0",
    10000,
    NULL,
    1,
    &TaskCore0Handle,
    0 // Core 0
  );

  xTaskCreatePinnedToCore(
    TaskCore1Code,
    "TaskCore1",
    10000,
    NULL,
    1,
    &TaskCore1Handle,
    1 // Core 1
  );
}

void loop() {
  // FreeRTOS loop worker
  vTaskDelay(portMAX_DELAY);
}`
    }
  },

  "esp32-cam-stream": {
    name: "ESP32-CAM: Video Streaming Server",
    description: "OV2640 MJPEG camera stream web server with flashlight LED control.",
    board: "ESP32-CAM (AI-Thinker)",
    files: {
      "main.ino": `/*
  ESP32-CAM (AI-Thinker) Video Streaming Server
  Camera: Omnivision OV2640 with PSRAM
  Requires Flash LED on GPIO 4, Camera on DVP pins.
*/

#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// AI-Thinker ESP32-CAM Pin Definitions
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

#define FLASH_LED_PIN      4

httpd_handle_t stream_httpd = NULL;

static esp_err_t stream_handler(httpd_req_t *req) {
  camera_fb_t * fb = NULL;
  esp_err_t res = ESP_OK;
  size_t _jpg_buf_len = 0;
  uint8_t * _jpg_buf = NULL;
  char * part_buf[64];

  res = httpd_resp_set_type(req, "multipart/x-mixed-replace;boundary=123456789000000000000987654321");
  if(res != ESP_OK){ return res; }

  while(true){
    fb = esp_camera_fb_get();
    if (!fb) {
      Serial.println("[CAM] Frame capture failed");
      res = ESP_FAIL;
    } else {
      _jpg_buf_len = fb->len;
      _jpg_buf = fb->buf;
    }
    if(res == ESP_OK){
      size_t hlen = snprintf((char *)part_buf, 64, "\\r\\n--123456789000000000000987654321\\r\\nContent-Type: image/jpeg\\r\\nContent-Length: %u\\r\\n\\r\\n", _jpg_buf_len);
      res = httpd_resp_send_chunk(req, (const char *)part_buf, hlen);
    }
    if(res == ESP_OK){
      res = httpd_resp_send_chunk(req, (const char *)_jpg_buf, _jpg_buf_len);
    }
    if(fb){
      esp_camera_fb_return(fb);
      fb = NULL;
      _jpg_buf = NULL;
    } else if(_jpg_buf){
      free(_jpg_buf);
      _jpg_buf = NULL;
    }
    if(res != ESP_OK){ break; }
  }
  return res;
}

void startCameraServer(){
  httpd_config_t config = HTTPD_DEFAULT_CONFIG();
  config.server_port = 80;
  httpd_uri_t stream_uri = {
    .uri       = "/",
    .method    = HTTP_GET,
    .handler   = stream_handler,
    .user_ctx  = NULL
  };
  if (httpd_start(&stream_httpd, &config) == ESP_OK) {
    httpd_register_uri_handler(stream_httpd, &stream_uri);
    Serial.println("[HTTP] Camera live stream ready on port 80");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(FLASH_LED_PIN, OUTPUT);
  digitalWrite(FLASH_LED_PIN, LOW); // Flashlight off

  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sccb_sda = SIOD_GPIO_NUM;
  config.pin_sccb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_SVGA;
  config.jpeg_quality = 12;
  config.fb_count = 2;

  // Initialize Camera
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("[ERROR] Camera init failed with error 0x%x\\n", err);
    return;
  }
  Serial.println("[OK] OV2640 Camera initialized with PSRAM.");

  // Connect WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\n[WiFi] Connected! View live camera stream at: http://" + WiFi.localIP().toString());
  startCameraServer();
}

void loop() {
  delay(10000);
}`
    }
  },

  "esp32-s3-rgb": {
    name: "ESP32-S3: WS2812 RGB + USB CDC",
    family: "ESP32-S3",
    description: "Drive the onboard addressable RGB LED (GPIO 48) with rainbow cycles and USB CDC Serial.",
    board: "ESP32-S3 DevKitC-1",
    files: {
      "main.ino": `/*
  ESP32-S3 DevKitC-1 Addressable RGB LED (WS2812 on GPIO 48)
  Uses Hardware RMT / FastLED driver + Native USB OTG.
*/

#include <FastLED.h>

#define NUM_LEDS     1
#define RGB_DATA_PIN 48 // Onboard RGB LED on ESP32-S3 DevKitC-1
CRGB leds[NUM_LEDS];

uint8_t hue = 0;

void setup() {
  // ESP32-S3 Native USB Serial
  Serial.begin(115200);
  delay(1000);

  Serial.println("==========================================");
  Serial.println("  ESP32-S3 Dual-Core LX7 Rainbow Engine   ");
  Serial.println("  MCU: 240MHz + AI Vector Instructions    ");
  Serial.println("==========================================");

  FastLED.addLeds<WS2812B, RGB_DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(40);
}

void loop() {
  // Smoothly cycle hue spectrum
  leds[0] = CHSV(hue++, 255, 255);
  FastLED.show();

  if (hue % 32 == 0) {
    Serial.printf("[S3 Telemetry] Hue: %d | Free PSRAM: %d bytes | Heap: %d bytes\\n", 
      hue, ESP.getFreePsram(), ESP.getFreeHeap());
  }

  delay(20);
}`
    }
  },

  "esp32-c3-beacon": {
    name: "ESP32-C3: RISC-V BLE Telemetry",
    family: "ESP32-C3",
    description: "Ultra-low power RISC-V 160MHz BLE environmental beacon with GPIO 8 LED.",
    board: "ESP32-C3 SuperMini",
    files: {
      "main.ino": `/*
  ESP32-C3 SuperMini RISC-V 32-bit Core @ 160MHz
  BLE Environmental Telemetry Beacon
  Status LED: GPIO 8
*/

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define STATUS_LED 8 // Built-in LED on ESP32-C3 SuperMini
#define BEACON_SERVICE_UUID "0000181a-0000-1000-8000-00805f9b34fb" // Environmental Sensing

BLECharacteristic *pChar;
int seqNumber = 0;

void setup() {
  Serial.begin(115200);
  pinMode(STATUS_LED, OUTPUT);

  Serial.println("========================================");
  Serial.println("  ESP32-C3 RISC-V 160MHz Beacon Ready   ");
  Serial.println("========================================");

  BLEDevice::init("C3_RISCV_NODE");
  BLEServer *pServer = BLEDevice::createServer();
  BLEService *pService = pServer->createService(BEACON_SERVICE_UUID);

  pChar = pService->createCharacteristic(
    "00002a6e-0000-1000-8000-00805f9b34fb", // Temperature
    BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY
  );

  pService->start();
  BLEAdvertising *pAdv = BLEDevice::getAdvertising();
  pAdv->addServiceUUID(BEACON_SERVICE_UUID);
  pAdv->start();
  Serial.println("[BLE] C3 Advertising started.");
}

void loop() {
  digitalWrite(STATUS_LED, HIGH);
  float simulatedTemp = 23.5 + (sin(millis() / 3000.0) * 3.0);

  int16_t tempPayload = (int16_t)(simulatedTemp * 100);
  pChar->setValue((uint8_t*)&tempPayload, 2);
  pChar->notify();

  Serial.printf("[C3 Telemetry] Temp: %.2f *C (Seq #%d)\\n", simulatedTemp, seqNumber++);
  delay(100);
  digitalWrite(STATUS_LED, LOW);
  delay(1900);
}`
    }
  },

  "esp8266-nodemcu-server": {
    name: "ESP8266: NodeMCU WiFi Controller",
    family: "ESP8266",
    description: "NodeMCU V3 / ESP-12E Web Switch using ESP8266WiFi & ESP8266WebServer.",
    board: "ESP8266 NodeMCU V3",
    files: {
      "main.ino": `/*
  ESP8266 NodeMCU V3 (ESP-12E) Web Controller
  Tensilica L106 Core @ 80MHz / 160MHz
  Built-in Blue LED: D4 (GPIO 2, active LOW)
  Relay Output: D1 (GPIO 5)
*/

#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

#define LED_PIN   D4 // GPIO 2 (Active LOW onboard LED)
#define RELAY_PIN D1 // GPIO 5 (Safe general I/O)

ESP8266WebServer server(80);
bool state = false;

void handleRoot() {
  String html = "<!DOCTYPE html><html><body style='background:#1b2028; color:#fff; font-family:sans-serif; text-align:center; padding:40px;'>";
  html += "<h2>⚡ ESP8266 NodeMCU V3 Control</h2>";
  html += "<p>Device IP: " + WiFi.localIP().toString() + "</p>";
  html += "<p>Relay Status: <strong>" + String(state ? "ON" : "OFF") + "</strong></p>";
  html += "<p><a href='/toggle' style='padding:12px 24px; background:#0284c7; color:#fff; text-decoration:none; border-radius:6px; font-weight:bold;'>TOGGLE RELAY</a></p>";
  html += "</body></html>";
  server.send(200, "text/html", html);
}

void handleToggle() {
  state = !state;
  digitalWrite(RELAY_PIN, state ? HIGH : LOW);
  digitalWrite(LED_PIN, state ? LOW : HIGH); // Inverted LED
  Serial.printf("[NodeMCU] Relay switched to: %s\\n", state ? "ON" : "OFF");
  server.sendHeader("Location", "/");
  server.send(303);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH); // Off
  digitalWrite(RELAY_PIN, LOW);

  Serial.println("=========================================");
  Serial.println("  ESP8266 NodeMCU V3 Web Node Ready     ");
  Serial.println("=========================================");

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\\n[OK] WiFi Connected! Open browser at: http://" + WiFi.localIP().toString());
  server.on("/", handleRoot);
  server.on("/toggle", handleToggle);
  server.begin();
}

void loop() {
  server.handleClient();
  delay(1);
}`
    }
  }
};

