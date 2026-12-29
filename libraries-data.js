// ESP32 Curated Library Database
export const ESP32_LIBRARIES = [
  {
    id: "adafruit-bme280",
    name: "Adafruit BME280",
    include: "#include <Adafruit_BME280.h>",
    category: "Sensors",
    icon: "thermometer",
    version: "2.2.4",
    author: "Adafruit",
    description: "Driver for BME280 temperature, humidity, and barometric pressure sensor over I2C or SPI.",
    tags: ["Sensor", "I2C", "Weather", "Temperature", "Pressure", "Humidity"],
    sampleCode: `// Adafruit BME280 Initializer
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme; // I2C

void initBME280() {
  if (!bme.begin(0x76)) {
    Serial.println("Could not find a valid BME280 sensor, check wiring!");
    while (1);
  }
}

void readBME280() {
  float temp = bme.readTemperature();
  float hum = bme.readHumidity();
  float pres = bme.readPressure() / 100.0F;
  Serial.printf("Temp: %.1f °C | Hum: %.1f %% | Pres: %.1f hPa\\n", temp, hum, pres);
}`
  },
  {
    id: "u8g2",
    name: "U8g2",
    include: "#include <U8g2lib.h>",
    category: "Display",
    icon: "monitor",
    version: "2.35.9",
    author: "oliver",
    description: "Monochrome LCD and OLED display library for SSD1306, SH1106, ST7920 and many others with fast font rendering.",
    tags: ["OLED", "Display", "SSD1306", "Graphics", "I2C", "SPI"],
    sampleCode: `// U8g2 SSD1306 128x64 I2C Setup
#include <U8g2lib.h>
#include <Wire.h>

U8G2_SSD1306_128X64_NONAME_F_HW_I2C u8g2(U8G2_R0, /* reset=*/ U8X8_PIN_NONE);

void initDisplay() {
  u8g2.begin();
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_ncenB08_tr);
  u8g2.drawStr(0, 20, "ESP32 Ready!");
  u8g2.sendBuffer();
}`
  },
  {
    id: "wifi",
    name: "WiFi (ESP32 Built-in)",
    include: "#include <WiFi.h>",
    category: "Networking",
    icon: "wifi",
    version: "2.0.0",
    author: "Espressif",
    description: "Official ESP32 Wi-Fi station and access point management library with WPA2/WPA3 support.",
    tags: ["WiFi", "Network", "IoT", "Espressif", "Core"],
    sampleCode: `// WiFi Connection Handler
#include <WiFi.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

void connectToWiFi() {
  Serial.printf("Connecting to %s ", ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWiFi Connected! IP: " + WiFi.localIP().toString());
}`
  },
  {
    id: "esp-async-webserver",
    name: "ESPAsyncWebServer",
    include: "#include <ESPAsyncWebServer.h>",
    category: "Networking",
    icon: "server",
    version: "1.2.3",
    author: "me-no-dev",
    description: "Asynchronous HTTP and WebSocket server for ESP32 with zero-delay request handling.",
    tags: ["WebServer", "Async", "WebSocket", "REST", "HTTP"],
    sampleCode: `// Asynchronous Web Server
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>

AsyncWebServer server(80);

void setupServer() {
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/plain", "Hello from ESP32 Studio!");
  });
  server.begin();
}`
  },
  {
    id: "arduino-json",
    name: "ArduinoJson",
    include: "#include <ArduinoJson.h>",
    category: "Data & Protocols",
    icon: "code",
    version: "7.0.4",
    author: "Benoît Blanchon",
    description: "Efficient JSON serialization and deserialization library optimized for embedded microcontrollers.",
    tags: ["JSON", "Parser", "Serializer", "Data", "REST API"],
    sampleCode: `// ArduinoJson Serialization
#include <ArduinoJson.h>

void createJsonPayload() {
  StaticJsonDocument<200> doc;
  doc["sensor"] = "BME280";
  doc["temp"] = 24.5;
  doc["status"] = "OK";
  
  String output;
  serializeJson(doc, output);
  Serial.println("JSON Payload: " + output);
}`
  },
  {
    id: "pubsubclient",
    name: "PubSubClient",
    include: "#include <PubSubClient.h>",
    category: "IoT & Cloud",
    icon: "cloud",
    version: "2.8.0",
    author: "Nick O'Leary",
    description: "Client for MQTT broker messaging. Ideal for Home Assistant, AWS IoT, and Adafruit IO telemetry.",
    tags: ["MQTT", "IoT", "HomeAssistant", "Telemetry", "Broker"],
    sampleCode: `// MQTT Telemetry with PubSubClient
#include <WiFi.h>
#include <PubSubClient.h>

WiFiClient espClient;
PubSubClient client(espClient);
const char* mqttServer = "broker.hivemq.com";

void reconnectMQTT() {
  while (!client.connected()) {
    if (client.connect("ESP32_Client_Device")) {
      client.publish("esp32/status", "online");
      client.subscribe("esp32/commands");
    } else {
      delay(2000);
    }
  }
}`
  },
  {
    id: "esp32-servo",
    name: "ESP32Servo",
    include: "#include <ESP32Servo.h>",
    category: "Actuators",
    icon: "cpu",
    version: "1.1.2",
    author: "Kevin Harrington",
    description: "High-resolution 16-channel LEDC hardware timer-based servo control library for ESP32.",
    tags: ["Servo", "Motor", "PWM", "LEDC", "Robotics"],
    sampleCode: `// Hardware Servo Controller
#include <ESP32Servo.h>

Servo myServo;
const int servoPin = 18;

void setupServo() {
  myServo.setPeriodHertz(50); // Standard 50hz servo
  myServo.attach(servoPin, 500, 2400); // us pulses
  myServo.write(90); // Center position
}`
  },
  {
    id: "ble-device",
    name: "BLEDevice",
    include: "#include <BLEDevice.h>",
    category: "Wireless",
    icon: "bluetooth",
    version: "2.0.0",
    author: "Espressif",
    description: "Bluetooth Low Energy (BLE) Client, Server, and Beacon stack for ESP32.",
    tags: ["BLE", "Bluetooth", "Wireless", "iBeacon", "GATT"],
    sampleCode: `// BLE GATT Server
#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEServer.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHAR_UUID    "beb5483e-36e1-4688-b7f5-ea07361b26a8"

void initBLE() {
  BLEDevice::init("ESP32_Smart_Node");
  BLEServer *pServer = BLEDevice::createServer();
  BLEService *pService = pServer->createService(SERVICE_UUID);
  BLECharacteristic *pChar = pService->createCharacteristic(
    CHAR_UUID,
    BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE
  );
  pChar->setValue("ESP32 Ready");
  pService->start();
  BLEDevice::startAdvertising();
}`
  },
  {
    id: "fastled",
    name: "FastLED",
    include: "#include <FastLED.h>",
    category: "Display",
    icon: "sparkles",
    version: "3.6.0",
    author: "Daniel Garcia",
    description: "High-performance RGB LED animations for WS2812B, NeoPixel, APA102 strips with math helpers.",
    tags: ["WS2812B", "NeoPixel", "LED", "RGB", "Animations"],
    sampleCode: `// WS2812B Addressable LED Strip
#include <FastLED.h>

#define NUM_LEDS 16
#define DATA_PIN 4
CRGB leds[NUM_LEDS];

void setupLEDs() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(50);
}

void loopLEDs() {
  for(int i = 0; i < NUM_LEDS; i++) {
    leds[i] = CRGB::Cyan;
    FastLED.show();
    delay(30);
  }
}`
  },
  {
    id: "littlefs",
    name: "LittleFS",
    include: "#include <LittleFS.h>",
    category: "Storage",
    icon: "hard-drive",
    version: "2.0.0",
    author: "Espressif",
    description: "Power-failure resilient, fast flash file system for ESP32 SPI NOR flash storage.",
    tags: ["Filesystem", "Flash", "Storage", "Config", "LittleFS"],
    sampleCode: `// LittleFS Flash Storage
#include <LittleFS.h>

void initFilesystem() {
  if (!LittleFS.begin(true)) {
    Serial.println("LittleFS Mount Failed");
    return;
  }
  Serial.printf("Total Space: %d KB | Used: %d KB\\n", 
    LittleFS.totalBytes() / 1024, 
    LittleFS.usedBytes() / 1024);
}`
  },
  {
    id: "preferences",
    name: "Preferences (NVS)",
    include: "#include <Preferences.h>",
    category: "Storage",
    icon: "database",
    version: "2.0.0",
    author: "Espressif",
    description: "Non-Volatile Storage (NVS) key-value engine for persisting configurations across resets.",
    tags: ["NVS", "EEPROM", "Config", "Storage", "Keys"],
    sampleCode: `// Persistent Preferences (NVS)
#include <Preferences.h>

Preferences prefs;

void saveConfig() {
  prefs.begin("esp-settings", false);
  prefs.putUInt("bootCount", prefs.getUInt("bootCount", 0) + 1);
  prefs.putString("deviceId", "ESP32-NODE-01");
  prefs.end();
}`
  },
  {
    id: "tft-espi",
    name: "TFT_eSPI",
    include: "#include <TFT_eSPI.h>",
    category: "Display",
    icon: "tv",
    version: "2.5.34",
    author: "Bodmer",
    description: "Blazing-fast SPI color display library for ST7789, ILI9341, ST7735 with DMA & sprite rendering.",
    tags: ["TFT", "Color", "ST7789", "ILI9341", "DMA", "Graphics"],
    sampleCode: `// TFT_eSPI Color Graphics
#include <TFT_eSPI.h>

TFT_eSPI tft = TFT_eSPI();

void initTFT() {
  tft.init();
  tft.setRotation(1);
  tft.fillScreen(TFT_BLACK);
  tft.setTextColor(TFT_CYAN, TFT_BLACK);
  tft.drawString("ESP32 Studio", 10, 20, 4);
}`
  },
  {
    id: "wire",
    name: "Wire (I2C)",
    include: "#include <Wire.h>",
    category: "Hardware Bus",
    icon: "cpu",
    version: "2.0.0",
    author: "Arduino / Espressif",
    description: "Standard I2C 2-wire communication bus with configurable SDA (GPIO21) and SCL (GPIO22) pins.",
    tags: ["I2C", "Wire", "SDA", "SCL", "Bus"],
    sampleCode: `// I2C Bus Scanner
#include <Wire.h>

void scanI2C() {
  Wire.begin(21, 22); // SDA, SCL
  Serial.println("Scanning I2C addresses...");
  for (byte address = 1; address < 127; ++address) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.printf("Found I2C device at 0x%02X\\n", address);
    }
  }
}`
  },
  {
    id: "spi",
    name: "SPI",
    include: "#include <SPI.h>",
    category: "Hardware Bus",
    icon: "cpu",
    version: "2.0.0",
    author: "Arduino / Espressif",
    description: "High-speed 4-wire Serial Peripheral Interface for SD cards, displays, and sensors.",
    tags: ["SPI", "MOSI", "MISO", "SCK", "Hardware"],
    sampleCode: `// Hardware SPI Master
#include <SPI.h>

void setupSPI() {
  SPI.begin(/*SCK=*/18, /*MISO=*/19, /*MOSI=*/23, /*SS=*/5);
  SPI.setFrequency(20000000); // 20 MHz
}`
  },
  {
    id: "dht",
    name: "DHT sensor library",
    include: "#include <DHT.h>",
    category: "Sensors",
    icon: "thermometer-snowflake",
    version: "1.4.6",
    author: "Adafruit",
    description: "Simple driver for DHT11, DHT22, and AM2302 digital temperature and humidity sensors.",
    tags: ["DHT11", "DHT22", "Humidity", "Temperature", "Sensor"],
    sampleCode: `// DHT22 Sensor Reader
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

void setupDHT() {
  dht.begin();
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  Serial.printf("Temperature: %.1f °C, Humidity: %.1f %%\\n", t, h);
}`
  },
  {
    id: "freertos",
    name: "FreeRTOS (Task & Queue)",
    include: "#include <freertos/FreeRTOS.h>\n#include <freertos/task.h>",
    category: "Core OS",
    icon: "activity",
    version: "10.4.3",
    author: "FreeRTOS / Espressif",
    description: "Real-time operating system kernel for dual-core multitasking, queues, semaphores, and timers.",
    tags: ["RTOS", "Multitasking", "DualCore", "Threads", "Mutex"],
    sampleCode: `// FreeRTOS Task pinned to Core 0
void taskCore0(void *pvParameters) {
  while (1) {
    Serial.printf("Task running on Core %d\\n", xPortGetCoreID());
    vTaskDelay(1000 / portTICK_PERIOD_MS);
  }
}

void initTasks() {
  xTaskCreatePinnedToCore(
    taskCore0,
    "Task0",
    4096,
    NULL,
    1,
    NULL,
    0 // Core 0
  );
}`
  }
];
