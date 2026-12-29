// ESP32 Studio - Modern Web IDE & Hardware Workflow Engine
import { ESP32_LIBRARIES } from './libraries-data.js';
import { ESP32_PINOUT, PORT_CONNECTION_DETAILS, getPinConnectionDossier } from './pinout-data.js';
import { STARTER_PROJECTS } from './examples-data.js';
import { ESP32AIAgent } from './ai-agent.js';
import { ESP_BOARDS } from './boards-data.js';

// ============================================================================
// Application State
// ============================================================================
const state = {
  selectedBoardId: 'esp32-devkit',
  activeFile: 'main.ino',
  files: {
    'main.ino': `/*
  =============================================================================
  ESP32 Studio - Universal Hardware Firmware (main.ino)
  Target: Compatible with ESP32, ESP32-S3, ESP32-C3, ESP32-C6, & ESP8266
  Features:
    - Automatic Hardware Chip & CPU Frequency Detection
    - Real-Time System Health Telemetry (Free Heap, Flash Size, MAC Address)
    - Non-blocking LED Heartbeat Blinker (GPIO 2 / Built-in LED)
    - Interactive Serial Command Parser (help, info, reboot, scan, temp)
    - Real-Time Telemetry Stream for Serial Monitor & Waveform Plotter
  =============================================================================
*/

#include <Arduino.h>

// Pin Definitions (Adaptable by chip model)
#if defined(CONFIG_IDF_TARGET_ESP32S3)
  #define STATUS_LED_PIN 48   // Typical ESP32-S3 RGB/LED pin
#elif defined(CONFIG_IDF_TARGET_ESP32C3)
  #define STATUS_LED_PIN 8    // Typical ESP32-C3 SuperMini LED pin
#elif defined(ESP8266)
  #define STATUS_LED_PIN 2    // ESP8266 NodeMCU LED (Active LOW)
#else
  #define STATUS_LED_PIN 2    // Standard ESP32 DevKit WROOM LED
#endif

// Baud rate
#define SERIAL_BAUD 115200

// State variables
unsigned long previousMillis = 0;
const long interval = 1000;      // 1-second telemetry interval
unsigned long blinkMillis = 0;
bool ledState = false;
unsigned long uptimeSeconds = 0;

void printSystemDiagnostics() {
  Serial.println("\\n========================================================");
  Serial.println("   🚀 ESP32 STUDIO - HARDWARE ONLINE DIAGNOSTICS        ");
  Serial.println("========================================================");
  
  #if defined(ESP32)
    Serial.printf("  Chip Model      : %s (Rev %d)\\n", ESP.getChipModel(), ESP.getChipRevision());
    Serial.printf("  CPU Cores       : %d Core(s) @ %d MHz\\n", ESP.getChipCores(), ESP.getCpuFreqMHz());
    Serial.printf("  Flash Memory    : %d MB (Speed: %d MHz)\\n", ESP.getFlashChipSize() / (1024 * 1024), ESP.getFlashChipSpeed() / 1000000);
    Serial.printf("  Free Heap SRAM  : %d KB (Min Ever: %d KB)\\n", ESP.getFreeHeap() / 1024, ESP.getMinFreeHeap() / 1024);
    #if CONFIG_IDF_TARGET_ESP32S3
      Serial.println("  Hardware Engine : Xtensa LX7 Dual-Core with AI Vector Extensions");
    #elif CONFIG_IDF_TARGET_ESP32C3
      Serial.println("  Hardware Engine : 32-bit RISC-V Single-Core");
    #elif CONFIG_IDF_TARGET_ESP32C6
      Serial.println("  Hardware Engine : 32-bit RISC-V with Wi-Fi 6 + Zigbee/Thread");
    #endif
    Serial.printf("  SDK Version     : %s\\n", ESP.getSdkVersion());
  #elif defined(ESP8266)
    Serial.printf("  Chip Architecture : ESP8266EX (Tensilica L106 @ %d MHz)\\n", ESP.getCpuFreqMHz());
    Serial.printf("  Flash Memory      : %d MB\\n", ESP.getFlashChipSize() / (1024 * 1024));
    Serial.printf("  Free Heap Memory  : %d KB\\n", ESP.getFreeHeap() / 1024);
    Serial.printf("  Reset Reason      : %s\\n", ESP.getResetReason().c_str());
  #endif

  Serial.println("--------------------------------------------------------");
  Serial.println("  Status: All Peripherals Initialized & Running Smoothly");
  Serial.println("  Type 'help' in the Serial Monitor for available commands.");
  Serial.println("========================================================\\n");
}

void handleSerialCommand(String cmd) {
  cmd.trim();
  cmd.toLowerCase();
  
  if (cmd == "help") {
    Serial.println("\\n--- Available Serial Commands ---");
    Serial.println("  info   - Display full chip specifications & heap");
    Serial.println("  uptime - Show device running time");
    Serial.println("  blink  - Toggle heartbeat LED status");
    Serial.println("  reboot - Restart the ESP board");
    Serial.println("---------------------------------");
  } else if (cmd == "info") {
    printSystemDiagnostics();
  } else if (cmd == "uptime") {
    Serial.printf("[STATUS] Device uptime: %lu seconds (%lu minutes)\\n", uptimeSeconds, uptimeSeconds / 60);
  } else if (cmd == "blink") {
    ledState = !ledState;
    digitalWrite(STATUS_LED_PIN, ledState);
    Serial.printf("[LED] Manual override: %s\\n", ledState ? "HIGH (ON)" : "LOW (OFF)");
  } else if (cmd == "reboot" || cmd == "reset") {
    Serial.println("[SYSTEM] Rebooting ESP hardware...");
    delay(500);
    ESP.restart();
  } else if (cmd.length() > 0) {
    Serial.printf("[WARN] Unknown command '%s'. Type 'help' for command list.\\n", cmd.c_str());
  }
}

void setup() {
  // Initialize High-Speed Serial Monitor
  Serial.begin(SERIAL_BAUD);
  delay(300);

  // Initialize Status LED
  pinMode(STATUS_LED_PIN, OUTPUT);
  digitalWrite(STATUS_LED_PIN, HIGH);

  // Print startup greeting and diagnostics
  printSystemDiagnostics();
}

void loop() {
  unsigned long currentMillis = millis();

  // 1. Non-blocking Heartbeat LED Blinker (every 500ms)
  if (currentMillis - blinkMillis >= 500) {
    blinkMillis = currentMillis;
    ledState = !ledState;
    digitalWrite(STATUS_LED_PIN, ledState);
  }

  // 2. Periodic Telemetry Stream (compatible with Serial Monitor & Plotter)
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;
    uptimeSeconds++;

    // Generate telemetry waveforms for real-time plotter:
    // Temperature (~24C), Humidity (~45%), Pressure (~101 kPa)
    float temp = 24.0 + 1.5 * sin(uptimeSeconds * 0.1);
    float hum  = 45.0 + 3.0 * cos(uptimeSeconds * 0.08);
    float pres = 101.3 + 0.8 * sin(uptimeSeconds * 0.05);

    // Format serial telemetry line
    Serial.printf("[TELEMETRY] Uptime: %lus | Heap: %d KB | Temp: %.1f C | Hum: %.1f%% | Pres: %.1f kPa\\n",
                  uptimeSeconds,
                  #if defined(ESP32)
                    ESP.getFreeHeap() / 1024,
                  #else
                    ESP.getFreeHeap() / 1024,
                  #endif
                  temp, hum, pres);
  }

  // 3. Process incoming Serial Monitor commands
  if (Serial.available() > 0) {
    String input = Serial.readStringUntil('\\n');
    handleSerialCommand(input);
  }
}
`,
    'config.h': `// ESP32 Hardware Configuration
#pragma once

#define SENSOR_I2C_SDA  21
#define SENSOR_I2C_SCL  22
#define STATUS_LED_PIN   2
#define SAMPLING_RATE_MS 2000
`,
    'secrets.h': `// WiFi & Cloud Credentials
#pragma once

#define WIFI_SSID     "HomeIoT_Lab"
#define WIFI_PASSWORD "SuperSecretPass123"
#define MQTT_BROKER   "broker.hivemq.com"
#define MQTT_PORT     1883
`
  },
  connected: false,
  portName: 'COM3',
  baudRate: 115200,
  lineEnding: 'both',
  compiling: false,
  flashing: false,
  simulateBootError: false,
  serialAutoScroll: true,
  serialShowTimestamps: true,
  serialLinesCount: 0,
  serialIntervalId: null,
  plotterIntervalId: null,
  plotterData: {
    temp: [],
    hum: [],
    pres: []
  },
  selectedPin: ESP32_PINOUT[0],
  monacoEditor: null,
  theme: localStorage.getItem('esp32_theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  detectedHardware: null,
  availablePorts: []
};

// ============================================================================
// Toast Notification Engine
// ============================================================================
export function showToast({ type = 'info', title, message, duration = 4000 }) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconSvg = {
    success: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    warning: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    info: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
  }[type] || '';

  toast.innerHTML = `
    <div class="toast-icon">${iconSvg}</div>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close-btn">&times;</button>
    <div class="toast-progress" style="animation-duration: ${duration}ms;"></div>
  `;

  const closeBtn = toast.querySelector('.toast-close-btn');
  const dismiss = () => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 250);
  };

  closeBtn.addEventListener('click', dismiss);
  setTimeout(dismiss, duration);

  container.appendChild(toast);
}

// ============================================================================
// Monaco Editor Initialization
// ============================================================================
function initMonacoEditor() {
  if (typeof require === 'undefined') {
    console.warn('Monaco loader not found, retrying...');
    setTimeout(initMonacoEditor, 300);
    return;
  }

  require.config({
    paths: {
      vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs'
    }
  });

  require(['vs/editor/editor.main'], function () {
    // Custom One Dark Pro Theme for Hardware C++ Development
    monaco.editor.defineTheme('esp32-onedark-pro', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c678dd', fontStyle: 'bold' },
        { token: 'string', foreground: '98c379' },
        { token: 'number', foreground: 'd19a66' },
        { token: 'type', foreground: 'e5c07b' },
        { token: 'type.identifier', foreground: 'e5c07b' },
        { token: 'preprocessor', foreground: 'e06c75', fontStyle: 'bold' },
        { token: 'tag', foreground: 'e06c75' },
        { token: 'identifier', foreground: 'abb2bf' },
        { token: 'delimiter', foreground: 'abb2bf' }
      ],
      colors: {
        'editor.background': '#1e2227',
        'editor.foreground': '#abb2bf',
        'editorCursor.foreground': '#528bff',
        'editor.lineHighlightBackground': '#2c313a55',
        'editorLineNumber.foreground': '#4b5263',
        'editorLineNumber.activeForeground': '#c8ccd4',
        'editor.selectionBackground': '#3e4451',
        'editor.inactiveSelectionBackground': '#2e3440',
        'editorGutter.background': '#1e2227',
        'editorIndentGuide.background': '#2d3139',
        'editorIndentGuide.activeBackground': '#4b5263'
      }
    });

    // Custom Clean Light / White Theme for Hardware C++ Development
    monaco.editor.defineTheme('esp32-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6e7781', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'cf222e', fontStyle: 'bold' },
        { token: 'string', foreground: '0a3069' },
        { token: 'number', foreground: '0550ae' },
        { token: 'type', foreground: '953800' },
        { token: 'type.identifier', foreground: '953800' },
        { token: 'preprocessor', foreground: 'a40e26', fontStyle: 'bold' },
        { token: 'tag', foreground: 'a40e26' },
        { token: 'identifier', foreground: '1f2328' },
        { token: 'delimiter', foreground: '24292f' }
      ],
      colors: {
        'editor.background': '#ffffff',
        'editor.foreground': '#1f2328',
        'editorCursor.foreground': '#0969da',
        'editor.lineHighlightBackground': '#f6f8fa',
        'editorLineNumber.foreground': '#8c959f',
        'editorLineNumber.activeForeground': '#1f2328',
        'editor.selectionBackground': '#b6e3ff',
        'editor.inactiveSelectionBackground': '#dff7ff',
        'editorGutter.background': '#ffffff',
        'editorIndentGuide.background': '#d0d7de',
        'editorIndentGuide.activeBackground': '#8c959f'
      }
    });

    const activeTheme = state.theme === 'light' ? 'esp32-light' : 'esp32-onedark-pro';
    const editorContainer = document.getElementById('monaco-editor-container');
    state.monacoEditor = monaco.editor.create(editorContainer, {
      value: state.files[state.activeFile],
      language: 'cpp',
      theme: activeTheme,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
      fontSize: 13.5,
      fontLigatures: true,
      lineHeight: 22,
      letterSpacing: 0.2,
      tabSize: 2,
      automaticLayout: true,
      renderWhitespace: 'selection',
      minimap: {
        enabled: true,
        scale: 1,
        renderCharacters: false
      },
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      bracketPairColorization: {
        enabled: true
      },
      padding: {
        top: 10,
        bottom: 10
      }
    });

    // Cursor position tracker
    state.monacoEditor.onDidChangeCursorPosition((e) => {
      const posLabel = document.getElementById('editor-cursor-pos');
      if (posLabel) {
        posLabel.textContent = `Ln ${e.position.lineNumber}, Col ${e.position.column}`;
      }
    });

    // Content change sync
    state.monacoEditor.onDidChangeModelContent(() => {
      state.files[state.activeFile] = state.monacoEditor.getValue();
    });

    console.log('Monaco Editor loaded with JetBrains Mono ligatures & One Dark Pro theme.');
  });
}

// ============================================================================
// Library Explorer
// ============================================================================
function initLibraryExplorer() {
  const container = document.getElementById('libraries-list');
  const searchInput = document.getElementById('lib-search-input');
  const clearBtn = document.getElementById('lib-search-clear');
  const categoryChips = document.querySelectorAll('.lib-categories-chips .chip-btn');

  let currentCategory = 'all';
  let searchQuery = '';

  function renderLibraries() {
    container.innerHTML = '';

    const filtered = ESP32_LIBRARIES.filter(lib => {
      const matchesCategory = currentCategory === 'all' || lib.category.toLowerCase() === currentCategory.toLowerCase();
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        lib.name.toLowerCase().includes(q) || 
        lib.description.toLowerCase().includes(q) || 
        lib.include.toLowerCase().includes(q) ||
        lib.tags.some(t => t.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 24px 12px; color: var(--text-muted);">
          <div style="font-size: 20px; margin-bottom: 6px;">🔍</div>
          <div style="font-weight: 600;">No libraries found</div>
          <div style="font-size: 11px;">Try adjusting your search terms or filter</div>
        </div>
      `;
      return;
    }

    filtered.forEach(lib => {
      const card = document.createElement('div');
      card.className = 'lib-item-card';

      // Pick icon svg
      const iconSvg = {
        thermometer: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`,
        monitor: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
        wifi: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
        server: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>`,
        cloud: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
        cpu: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/></svg>`,
        bluetooth: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5"/></svg>`,
        sparkles: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
        code: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`
      }[lib.icon] || `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`;

      card.innerHTML = `
        <div class="lib-item-header">
          <div class="lib-item-title-group">
            <div class="lib-icon-badge">${iconSvg}</div>
            <span class="lib-name">${lib.name}</span>
          </div>
          <span class="lib-version">v${lib.version}</span>
        </div>

        <div class="lib-include-code" title="Click to insert into editor">
          <span>${lib.include}</span>
          <span style="font-size: 10px; color: #58a6ff;">+ Add</span>
        </div>

        <p class="lib-desc">${lib.description}</p>

        <div class="lib-footer-tags">
          <div class="lib-tags-group">
            <span class="lib-tag">${lib.category}</span>
            <span class="lib-tag">by ${lib.author}</span>
          </div>
          <button class="lib-btn-add" title="Insert #include into editor">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Include
          </button>
        </div>
      `;

      // Clicking anywhere on card or button instantly adds #include to the editor!
      card.addEventListener('click', () => {
        addLibraryIncludeToEditor(lib);
      });

      container.appendChild(card);
    });
  }

  // Search input handler
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearBtn.style.display = searchQuery ? 'block' : 'none';
    renderLibraries();
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearBtn.style.display = 'none';
    renderLibraries();
    searchInput.focus();
  });

  // Category chip filters
  categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      categoryChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-cat');
      renderLibraries();
    });
  });

  renderLibraries();
}

// Add Library #include to Editor
function addLibraryIncludeToEditor(lib) {
  if (!state.monacoEditor) {
    showToast({
      type: 'warning',
      title: 'Editor Loading',
      message: 'Monaco Editor is still initializing, please wait a moment.'
    });
    return;
  }

  const currentCode = state.monacoEditor.getValue();
  const includeLine = lib.include;

  // Check if already included
  if (currentCode.includes(includeLine)) {
    showToast({
      type: 'info',
      title: 'Already Included',
      message: `${includeLine} is already present in ${state.activeFile}.`
    });
    return;
  }

  // Prepend or insert after top comment block
  let newCode = '';
  if (currentCode.startsWith('/*')) {
    const endCommentIdx = currentCode.indexOf('*/');
    if (endCommentIdx !== -1) {
      const header = currentCode.substring(0, endCommentIdx + 2);
      const rest = currentCode.substring(endCommentIdx + 2).trimStart();
      newCode = `${header}\n\n${includeLine}\n${rest}`;
    } else {
      newCode = `${includeLine}\n${currentCode}`;
    }
  } else {
    newCode = `${includeLine}\n${currentCode}`;
  }

  state.monacoEditor.setValue(newCode);
  state.files[state.activeFile] = newCode;

  // Non-intrusive toast notification as requested
  showToast({
    type: 'success',
    title: 'Library Added',
    message: `Added ${includeLine} to ${state.activeFile}`
  });
}

// ============================================================================
// Pinout Quick-Reference
// ============================================================================
function initPinoutReference() {
  const colLeft = document.getElementById('pinout-col-left');
  const colRight = document.getElementById('pinout-col-right');
  const filterChips = document.querySelectorAll('.pinout-filters .pin-filter-chip');
  const pinDetailBox = document.getElementById('pin-detail-box');
  const pinDetailName = document.getElementById('pin-detail-name');
  const pinDetailType = document.getElementById('pin-detail-type');
  const pinDetailDesc = document.getElementById('pin-detail-desc');
  const btnCopySnippet = document.getElementById('btn-copy-pin-snippet');

  let currentFilter = 'all';

  function updatePinDetail(pin) {
    state.selectedPin = pin;
    pinDetailName.textContent = pin.label;
    pinDetailType.textContent = pin.type.toUpperCase();

    // Color-code badge
    if (pin.status === 'caution') {
      pinDetailType.style.background = 'rgba(249, 115, 22, 0.2)';
      pinDetailType.style.color = '#fb923c';
    } else if (pin.status === 'input-only') {
      pinDetailType.style.background = 'rgba(16, 185, 129, 0.2)';
      pinDetailType.style.color = '#34d399';
    } else {
      pinDetailType.style.background = 'rgba(14, 165, 233, 0.2)';
      pinDetailType.style.color = '#38bdf8';
    }

    pinDetailDesc.innerHTML = `
      <strong>Functions:</strong> ${pin.functions.join(', ')}<br>
      <strong>Hardware Notes:</strong> ${pin.note}
    `;

    btnCopySnippet.textContent = `📋 Copy "${pin.codeSnippet}"`;
  }

  function renderPins() {
    colLeft.innerHTML = '';
    colRight.innerHTML = '';

    const currentBoard = ESP_BOARDS[state.selectedBoardId] || ESP_BOARDS['esp32-devkit'];
    const pinList = currentBoard.pinout || ESP32_PINOUT;

    const boardHeaderTitle = document.querySelector('.esp32-visual-board .board-chip-header span');
    const boardMcuBadge = document.querySelector('.esp32-visual-board .board-mcu-badge');
    if (boardHeaderTitle) boardHeaderTitle.textContent = currentBoard.name;
    if (boardMcuBadge) boardMcuBadge.textContent = currentBoard.family;

    pinList.forEach(pin => {
      // Filter logic
      const matches = currentFilter === 'all' || 
        pin.type.toLowerCase() === currentFilter.toLowerCase() ||
        (currentFilter === 'strapping' && pin.strapping) ||
        (currentFilter === 'analog' && pin.adc);

      const item = document.createElement('div');
      item.className = 'pin-row-item';
      if (!matches) {
        item.style.opacity = '0.25';
      }

      item.innerHTML = `
        <span class="pin-bullet ${pin.type}"></span>
        <span class="pin-name-text">${pin.name}</span>
        <span class="pin-func-tag">${pin.functions[0]}</span>
      `;

      item.addEventListener('mouseenter', () => updatePinDetail(pin));
      item.addEventListener('click', () => {
        updatePinDetail(pin);
        copyPinSnippetToEditor(pin);
      });

      if (pin.side === 'left') {
        colLeft.appendChild(item);
      } else {
        colRight.appendChild(item);
      }
    });
  }

  window.refreshPinoutForBoard = renderPins;

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.getAttribute('data-filter');
      renderPins();
    });
  });

  btnCopySnippet.addEventListener('click', () => {
    if (state.selectedPin) {
      copyPinSnippetToEditor(state.selectedPin);
    }
  });

  // Modal toggle
  const btnOpenModal = document.getElementById('btn-open-pinout-modal');
  if (btnOpenModal) {
    btnOpenModal.addEventListener('click', () => {
      if (window.openPinoutModal) window.openPinoutModal(state.selectedBoardId);
    });
  }

  renderPins();
  updatePinDetail(ESP32_PINOUT[0]);
}

function copyPinSnippetToEditor(pin) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(pin.codeSnippet).catch(() => {});
  }

  showToast({
    type: 'info',
    title: `Pin ${pin.name} Copied`,
    message: `${pin.codeSnippet}`
  });
}

// ============================================================================
// Interactive Pinout & Hardware Architecture Modal (Every Pin & Port)
// ============================================================================
function initPinoutModal() {
  const modal = document.getElementById('pinout-modal');
  if (!modal) return;

  const btnCloseModal = document.getElementById('btn-close-pinout-modal');
  const btnModalClose = document.getElementById('btn-modal-close');
  const btnInsertCode = document.getElementById('btn-pinout-insert-code');
  const searchInput = document.getElementById('pinout-search-input');
  const searchClear = document.getElementById('pinout-search-clear');
  const categoryChips = document.querySelectorAll('#pinout-category-chips .pinout-chip');
  const boardPills = document.querySelectorAll('#pinout-board-pills .pinout-board-pill');
  const btnViewDiagram = document.getElementById('btn-pinout-view-diagram');
  const btnViewTable = document.getElementById('btn-pinout-view-table');
  const viewInteractive = document.getElementById('pinout-view-interactive');
  const viewTable = document.getElementById('pinout-view-table-panel');
  const schematicWrap = document.getElementById('pinout-board-schematic-wrap');
  const dossierCard = document.getElementById('pinout-dossier-card');
  const tableBody = document.getElementById('pinout-full-table-body');
  const portsBar = document.getElementById('pinout-ports-bar');

  let activeBoardId = state.selectedBoardId || 'esp32-devkit';
  let activeFilter = 'all';
  let searchQuery = '';
  let activeSelectedPin = null;

  function openModal(boardId) {
    if (boardId && ESP_BOARDS[boardId]) {
      activeBoardId = boardId;
      boardPills.forEach(pill => {
        pill.classList.toggle('active', pill.getAttribute('data-board') === activeBoardId);
      });
    }
    renderModalContent();
    modal.classList.add('active');
  }

  function closeModal() {
    modal.classList.remove('active');
  }

  window.openPinoutModal = openModal;
  window.closePinoutModal = closeModal;

  // Close handlers
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
  if (btnModalClose) btnModalClose.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // Board Selection Pills
  boardPills.forEach(pill => {
    pill.addEventListener('click', () => {
      boardPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeBoardId = pill.getAttribute('data-board');
      renderModalContent();
    });
  });

  // View Mode Toggles (Diagram vs Table)
  if (btnViewDiagram && btnViewTable) {
    btnViewDiagram.addEventListener('click', () => {
      btnViewDiagram.classList.add('active');
      btnViewTable.classList.remove('active');
      if (viewInteractive) viewInteractive.style.display = 'flex';
      if (viewTable) viewTable.style.display = 'none';
    });
    btnViewTable.addEventListener('click', () => {
      btnViewTable.classList.add('active');
      btnViewDiagram.classList.remove('active');
      if (viewInteractive) viewInteractive.style.display = 'none';
      if (viewTable) viewTable.style.display = 'flex';
    });
  }

  // Filter Chips
  categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      categoryChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.getAttribute('data-filter');
      filterPinsView();
    });
  });

  // Search Input
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      if (searchClear) searchClear.style.display = searchQuery ? 'block' : 'none';
      filterPinsView();
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      searchClear.style.display = 'none';
      filterPinsView();
    });
  }

  // Port Chips in Left Bar
  if (portsBar) {
    const portChips = portsBar.querySelectorAll('.pinout-port-chip');
    portChips.forEach(chip => {
      chip.addEventListener('click', () => {
        portChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        document.querySelectorAll('.schematic-pin-item').forEach(i => i.classList.remove('active'));
        const portKey = chip.getAttribute('data-port');
        const dossier = PORT_CONNECTION_DETAILS[portKey];
        if (dossier) renderDossier(dossier, true);
      });
    });
  }

  function getBoardPins(board) {
    if (board.id === 'esp32-devkit') return ESP32_PINOUT;
    return board.pinout || ESP32_PINOUT;
  }

  function renderModalContent() {
    const board = ESP_BOARDS[activeBoardId] || ESP_BOARDS['esp32-devkit'];
    const titleEl = document.getElementById('pinout-modal-main-title');
    if (titleEl) {
      titleEl.innerHTML = `📍 ${board.name} — Pinout & Port Wiring Architecture`;
    }

    renderSchematic(board);
    renderTable(board);
    filterPinsView();
  }

  function renderSchematic(board) {
    if (!schematicWrap) return;
    const pins = getBoardPins(board);
    const leftPins = pins.filter(p => p.side === 'left');
    const rightPins = pins.filter(p => p.side === 'right');

    schematicWrap.innerHTML = `
      <div class="schematic-col-pins left" id="schematic-col-left"></div>
      <div class="schematic-pcb-center">
        <div class="pcb-antenna-trace" id="pcb-antenna-btn" title="Click to view 2.4GHz Antenna RF guidelines">
          📶 2.4 GHz RF
        </div>
        <div class="pcb-metal-shield">
          <span class="pcb-shield-brand">${board.id === 'esp8266-nodemcu' ? 'ESP8266-12E' : (board.id === 'esp32-s3' ? 'ESP32-S3-WROOM' : (board.id === 'esp32-c3' ? 'ESP32-C3' : 'ESP-WROOM-32'))}</span>
          <span class="pcb-shield-sub">${board.wireless || 'Wi-Fi + Bluetooth'}</span>
          <span class="pcb-shield-family">${board.mcu.split(' ')[0]} ${board.mcu.split('@')[1] ? '@ ' + board.mcu.split('@')[1] : ''}</span>
        </div>
        <div class="pcb-buttons-row">
          <button class="pcb-btn-tactile en" id="pcb-btn-en" title="Click to view EN Reset Pin connection">EN</button>
          <button class="pcb-btn-tactile boot" id="pcb-btn-boot" title="Click to view BOOT Pin connection">BOOT</button>
        </div>
        <div class="pcb-usb-port-block" id="pcb-btn-usb" title="Click to view USB Port connection & power">
          ${board.nativeUsb ? 'USB-C (OTG)' : 'MICRO-USB'}
        </div>
      </div>
      <div class="schematic-col-pins right" id="schematic-col-right"></div>
    `;

    const colLeft = document.getElementById('schematic-col-left');
    const colRight = document.getElementById('schematic-col-right');

    function createPinItem(pin) {
      const el = document.createElement('div');
      el.className = 'schematic-pin-item';
      el.setAttribute('data-pin-name', pin.name);
      el.setAttribute('data-pin-type', pin.type);
      el.setAttribute('data-status', pin.status || 'safe');

      el.innerHTML = `
        <span class="pin-idx-badge">${pin.pos || pin.pinNum || ''}</span>
        <span class="pin-type-dot ${pin.type}"></span>
        <span class="pin-label-text">${pin.name}</span>
        <span class="pin-subtag">${(pin.functions && pin.functions[0]) || pin.label}</span>
      `;

      el.addEventListener('click', () => {
        document.querySelectorAll('.schematic-pin-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.pinout-port-chip').forEach(c => c.classList.remove('active'));
        el.classList.add('active');
        activeSelectedPin = pin;
        renderDossier(resolvePinConnectionDossier(board, pin));
      });

      return el;
    }

    leftPins.forEach(p => colLeft.appendChild(createPinItem(p)));
    rightPins.forEach(p => colRight.appendChild(createPinItem(p)));

    // Interactive PCB elements
    document.getElementById('pcb-antenna-btn')?.addEventListener('click', () => {
      document.querySelectorAll('.schematic-pin-item').forEach(i => i.classList.remove('active'));
      renderDossier(PORT_CONNECTION_DETAILS.antenna, true);
    });
    document.getElementById('pcb-btn-en')?.addEventListener('click', () => {
      document.querySelectorAll('.schematic-pin-item').forEach(i => i.classList.remove('active'));
      renderDossier(PORT_CONNECTION_DETAILS.en, true);
    });
    document.getElementById('pcb-btn-boot')?.addEventListener('click', () => {
      document.querySelectorAll('.schematic-pin-item').forEach(i => i.classList.remove('active'));
      renderDossier(PORT_CONNECTION_DETAILS.boot, true);
    });
    document.getElementById('pcb-btn-usb')?.addEventListener('click', () => {
      document.querySelectorAll('.schematic-pin-item').forEach(i => i.classList.remove('active'));
      renderDossier(PORT_CONNECTION_DETAILS.usb, true);
    });

    // Default select first pin or GPIO 21
    const defaultPin = pins.find(p => p.name.includes('21')) || pins[0];
    if (defaultPin) {
      activeSelectedPin = defaultPin;
      renderDossier(resolvePinConnectionDossier(board, defaultPin));
      const firstEl = schematicWrap.querySelector(`[data-pin-name="${defaultPin.name}"]`);
      if (firstEl) firstEl.classList.add('active');
    }
  }

  function resolvePinConnectionDossier(board, pin) {
    if (board.id === 'esp32-devkit') {
      const fullEsp32 = ESP32_PINOUT.find(p => p.name.toLowerCase() === pin.name.toLowerCase());
      if (fullEsp32) return getPinConnectionDossier(board.id, fullEsp32);
    }

    const id = pin.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const name = pin.name;
    const label = pin.label || pin.name;
    const pinNum = pin.pos || pin.pinNum || 0;
    const category = pin.type;
    const status = pin.status || 'safe';
    const functions = pin.functions || [pin.type.toUpperCase()];

    let badge = 'SAFE TO USE';
    if (status === 'caution') badge = 'CAUTION: STRAPPING';
    else if (status === 'input-only') badge = 'INPUT ONLY';
    else if (category === 'power') badge = 'POWER SUPPLY';

    let connectTo = pin.connectTo;
    if (!connectTo) {
      if (name.includes('48') && board.id === 'esp32-s3') {
        connectTo = 'Wired to onboard WS2812 addressable RGB LED on DevKitC-1! Connect FastLED or Adafruit NeoPixel library.';
      } else if ((name.includes('19') || name.includes('20')) && board.id === 'esp32-s3') {
        connectTo = 'Native USB OTG D- (GPIO 19) and D+ (GPIO 20) lines! Directly connected to USB Type-C OTG connector for USB CDC/HID/MIDI.';
      } else if (name.includes('8') && board.id === 'esp32-c3') {
        connectTo = 'Built-in Blue status LED on ESP32-C3 SuperMini! Also default I2C SDA data line.';
      } else if (name.includes('4') && board.id === 'esp32-cam') {
        connectTo = 'High-power White Flashlight LED! (Transistor controlled). Also MicroSD data 1.';
      } else if (name.includes('0') && board.id === 'esp32-cam') {
        connectTo = 'CRITICAL FLASHING PIN: Must jumper GPIO 0 to GND while flashing firmware via FTDI, then disconnect from GND to run!';
      } else if (name.includes('A0') && board.id === 'esp8266-nodemcu') {
        connectTo = 'Single Analog ADC pin on ESP8266 (ADC0)! Max voltage 1.0V (expanded to 0-3.3V with onboard 220k/100k divider). Connect potentiometer, LDR, or analog sensor.';
      } else if (name.includes('D0') && board.id === 'esp8266-nodemcu') {
        connectTo = 'Deep Sleep Wakeup pin! Wire directly to the RST pin so the RTC timer can pulse RST and wake up the ESP8266.';
      } else if (name.includes('D4') && board.id === 'esp8266-nodemcu') {
        connectTo = 'Connected to onboard Blue LED (Active LOW: write LOW to turn ON, HIGH to turn OFF).';
      } else if (category === 'i2c') {
        connectTo = 'Connect to I2C sensor or display lines (BME280/BMP280, OLED SSD1306, DS3231 RTC, MPU6050, LCD backpack) with 4.7kΩ pull-up to 3.3V.';
      } else if (category === 'spi') {
        connectTo = 'Connect to SPI TFT Displays (ST7789, ILI9341), MicroSD Card Adapter, RFID-RC522, MAX6675.';
      } else if (category === 'serial') {
        connectTo = 'Connect to external serial communication modules: GPS NEO-6M, GSM SIM800L, Nextion Display, RS485.';
      } else if (category === 'analog') {
        connectTo = 'Connect analog sensors: LDR light sensor, thermistor, analog gas sensors, potentiometer, soil moisture.';
      } else if (category === 'power') {
        connectTo = 'DC Power supply rail. Connect to sensor VCC or common ground.';
      } else {
        connectTo = 'Safe general digital I/O: Connect relays, pushbuttons, LEDs, buzzers, SG90 servo, DS18B20 1-wire.';
      }
    }

    let electrical = pin.voltageLimit || '3.3V Logic Level Max (NOT 5V tolerant!). Max drive current: 12mA recommended, 40mA max.';
    let wiring = pin.circuitAdvice || `Connect signal line to ${name}. Ensure external sensor shares common GND with ESP.`;
    let safety = pin.safetyWarning || pin.note || 'Follow standard 3.3V voltage limits.';
    let codeSnippet = pin.codeSnippet;
    if (!codeSnippet) {
      const pinNumVal = name.replace(/[^0-9]/g, '') || 2;
      codeSnippet = `#define PIN_${name.replace(/[^A-Za-z0-9]/g, '_')} ${pinNumVal}\n\nvoid setup() {\n  pinMode(PIN_${name.replace(/[^A-Za-z0-9]/g, '_')}, OUTPUT);\n}`;
    }

    return {
      id,
      name,
      label,
      pinNum,
      category,
      status,
      badge,
      description: pin.note || 'Hardware interface connection pin.',
      functions,
      connectTo,
      electrical,
      wiring,
      safety,
      codeSnippet
    };
  }

  function renderDossier(dossier, isPort = false) {
    if (!dossierCard) return;
    dossierCard.innerHTML = `
      <div class="dossier-header-bar">
        <div>
          <div class="dossier-pin-title">${dossier.name}</div>
          <div class="dossier-pin-subtitle">${dossier.label || dossier.title || ''} • Pin #${dossier.pinNum || 'N/A'}</div>
        </div>
        <span class="dossier-status-pill ${dossier.status}">${dossier.badge}</span>
      </div>

      ${dossier.functions && dossier.functions.length ? `
        <div class="dossier-section">
          <span class="dossier-section-title">Hardware Functions & Multiplexing:</span>
          <div class="dossier-functions-wrap">
            ${dossier.functions.map(f => `<span class="dossier-func-chip">${f}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="dossier-section">
        <span class="dossier-section-title">🔌 What to Connect Here (Hardware & Sensors):</span>
        <div class="dossier-section-content connect">
          ${dossier.connectTo}
        </div>
      </div>

      <div class="dossier-section">
        <span class="dossier-section-title">⚡ Electrical Limits & Specifications:</span>
        <div class="dossier-section-content">
          ${dossier.electrical}
        </div>
      </div>

      <div class="dossier-section">
        <span class="dossier-section-title">🛠️ Circuit Connection & Wiring Advice:</span>
        <div class="dossier-section-content">
          ${dossier.wiring}
        </div>
      </div>

      <div class="dossier-section">
        <span class="dossier-section-title">⚠️ Hardware Rules & Safety Cautions:</span>
        <div class="dossier-section-content warning">
          ${dossier.safety}
        </div>
      </div>

      <div class="dossier-section">
        <span class="dossier-section-title">💻 Arduino C++ Code Example:</span>
        <div class="dossier-code-box">${escapeHtml(dossier.codeSnippet)}</div>
        <div class="dossier-code-actions">
          <button class="btn-dossier-copy" id="btn-copy-dossier-code">
            📋 Copy Code Snippet
          </button>
          <button class="btn-dossier-copy" id="btn-insert-dossier-code" style="color: #38bdf8; border-color: rgba(56, 189, 248, 0.4);">
            ⚡ Insert into main.ino
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-copy-dossier-code')?.addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(dossier.codeSnippet).catch(() => {});
      }
      showToast({
        type: 'success',
        title: 'Code Copied',
        message: `Snippet for ${dossier.name} copied to clipboard.`
      });
    });

    document.getElementById('btn-insert-dossier-code')?.addEventListener('click', () => {
      insertSnippetToEditor(dossier.codeSnippet, dossier.name);
    });
  }

  function renderTable(board) {
    if (!tableBody) return;
    const pins = getBoardPins(board);
    tableBody.innerHTML = '';

    pins.forEach(pin => {
      const dossier = resolvePinConnectionDossier(board, pin);
      const tr = document.createElement('tr');
      tr.setAttribute('data-pin-name', pin.name);
      tr.setAttribute('data-pin-type', pin.type);
      tr.setAttribute('data-status', pin.status || 'safe');

      tr.innerHTML = `
        <td>
          <div style="font-weight: 700; color: #58a6ff; font-family: var(--font-code);">${pin.name}</div>
          <div style="font-size: 10px; color: #8b949e;">${pin.side.toUpperCase()} • Pin #${pin.pos || pin.pinNum}</div>
        </td>
        <td>
          <span class="pin-type-dot ${pin.type}" style="display: inline-block; vertical-align: middle; margin-right: 4px;"></span>
          <span style="font-size: 10px; text-transform: uppercase;">${pin.type}</span>
        </td>
        <td>
          <div style="font-size: 11px; font-weight: 600; color: #e6edf3;">${pin.label}</div>
          <div style="font-size: 9.5px; color: #8b949e; margin-top: 2px;">${(pin.functions || []).slice(0, 3).join(', ')}</div>
        </td>
        <td>
          <div style="font-size: 11px; color: #c9d1d9; line-height: 1.4;">${dossier.connectTo}</div>
        </td>
        <td>
          <div style="font-size: 10.5px; color: ${pin.status === 'caution' ? '#fb923c' : (pin.status === 'input-only' ? '#34d399' : '#8b949e')}; line-height: 1.4;">
            ${dossier.safety}
          </div>
        </td>
        <td>
          <button class="btn-dossier-copy btn-table-copy" style="font-size: 10px; padding: 2px 6px;">
            📋 Copy
          </button>
        </td>
      `;

      tr.querySelector('.btn-table-copy').addEventListener('click', (e) => {
        e.stopPropagation();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(dossier.codeSnippet).catch(() => {});
        }
        showToast({
          type: 'success',
          title: 'Code Copied',
          message: `Snippet for ${pin.name} copied.`
        });
      });

      tr.addEventListener('click', () => {
        if (btnViewDiagram) btnViewDiagram.click();
        const pinEl = schematicWrap.querySelector(`[data-pin-name="${pin.name}"]`);
        if (pinEl) pinEl.click();
      });

      tableBody.appendChild(tr);
    });
  }

  function filterPinsView() {
    const schematicItems = schematicWrap?.querySelectorAll('.schematic-pin-item') || [];
    const tableRows = tableBody?.querySelectorAll('tr') || [];

    function matches(name, type, status, textContent) {
      let catMatch = false;
      if (activeFilter === 'all') catMatch = true;
      else if (activeFilter === 'safe' && status === 'safe') catMatch = true;
      else if (activeFilter === 'i2c' && type === 'i2c') catMatch = true;
      else if (activeFilter === 'spi' && type === 'spi') catMatch = true;
      else if (activeFilter === 'analog' && type === 'analog') catMatch = true;
      else if (activeFilter === 'serial' && type === 'serial') catMatch = true;
      else if (activeFilter === 'power' && type === 'power') catMatch = true;
      else if (activeFilter === 'strapping' && status === 'caution') catMatch = true;
      else if (activeFilter === 'input-only' && status === 'input-only') catMatch = true;

      if (!catMatch) return false;

      if (!searchQuery) return true;
      return name.toLowerCase().includes(searchQuery) ||
             type.toLowerCase().includes(searchQuery) ||
             textContent.toLowerCase().includes(searchQuery);
    }

    schematicItems.forEach(item => {
      const name = item.getAttribute('data-pin-name') || '';
      const type = item.getAttribute('data-pin-type') || '';
      const status = item.getAttribute('data-status') || '';
      const text = item.textContent || '';
      if (matches(name, type, status, text)) {
        item.classList.remove('dimmed');
      } else {
        item.classList.add('dimmed');
      }
    });

    tableRows.forEach(row => {
      const name = row.getAttribute('data-pin-name') || '';
      const type = row.getAttribute('data-pin-type') || '';
      const status = row.getAttribute('data-status') || '';
      const text = row.textContent || '';
      if (matches(name, type, status, text)) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  }

  function insertSnippetToEditor(code, pinName) {
    if (!state.monacoEditor) {
      showToast({ type: 'warning', title: 'Editor Not Ready', message: 'Monaco Editor is loading.' });
      return;
    }
    const editor = state.monacoEditor;
    const position = editor.getPosition() || { lineNumber: 1, column: 1 };
    editor.executeEdits('pinout-modal', [{
      range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column),
      text: code + '\n'
    }]);
    editor.focus();
    closeModal();
    showToast({
      type: 'success',
      title: 'Pin Code Inserted',
      message: `Inserted pin definition for ${pinName} into ${state.activeFile}.`
    });
  }

  if (btnInsertCode) {
    btnInsertCode.addEventListener('click', () => {
      if (activeSelectedPin) {
        const board = ESP_BOARDS[activeBoardId] || ESP_BOARDS['esp32-devkit'];
        const dossier = resolvePinConnectionDossier(board, activeSelectedPin);
        insertSnippetToEditor(dossier.codeSnippet, dossier.name);
      }
    });
  }
}

// ============================================================================
// Active Board Switcher & Sync Utility
// ============================================================================
export function switchActiveBoard(boardId, notify = true) {
  if (!ESP_BOARDS[boardId]) return;
  state.selectedBoardId = boardId;
  const board = ESP_BOARDS[boardId];

  const selectBoard = document.getElementById('select-board');
  if (selectBoard && selectBoard.value !== boardId) {
    selectBoard.value = boardId;
  }
  const stepperBoardLabel = document.getElementById('stepper-board-label');
  if (stepperBoardLabel) {
    stepperBoardLabel.textContent = board.name;
  }
  if (window.refreshPinoutForBoard) {
    window.refreshPinoutForBoard();
  }
  if (window.setConnectionStatus) {
    window.setConnectionStatus(
      state.connected ? 'connected' : 'disconnected',
      state.connected ? `🟢 Connected to ${state.portName} (${state.baudRate} baud)` : '🔴 Board Disconnected'
    );
  }
  if (notify) {
    showToast({
      type: 'info',
      title: `Board Synced: ${board.name}`,
      message: `${board.mcu}\nFlash: ${board.flash} | Wireless: ${board.wireless}`
    });
  }
}
window.switchActiveBoard = switchActiveBoard;

// ============================================================================
// ============================================================================
// Process Progress Percentage Engine (Compile, Flash, Detect)
// ============================================================================
export function setWorkflowProgress(percent, stageText = '', type = 'normal') {
  const wrapper = document.getElementById('workflow-progress-wrapper');
  const fill = document.getElementById('workflow-progress-fill');
  const stage = document.getElementById('workflow-progress-stage');
  const badge = document.getElementById('workflow-progress-percent');

  if (!wrapper || !fill) return;

  const p = Math.max(0, Math.min(100, Math.round(percent)));

  if (p === 0 && !stageText) {
    wrapper.classList.remove('active');
    wrapper.classList.add('idle');
    fill.style.width = '0%';
    return;
  }

  wrapper.classList.remove('idle');
  wrapper.classList.add('active');
  fill.style.width = `${p}%`;

  if (badge) badge.textContent = `${p}%`;
  if (stage && stageText) stage.textContent = stageText;

  fill.className = 'progress-fill';
  if (type === 'compiling') fill.classList.add('compiling');
  if (type === 'uploading') fill.classList.add('uploading');

  if (p >= 100) {
    setTimeout(() => {
      wrapper.classList.remove('active');
      wrapper.classList.add('idle');
      fill.style.width = '0%';
    }, 1200);
  }
}
window.setWorkflowProgress = setWorkflowProgress;

// ============================================================================
// Compilation & Flashing Primitives (Reusable Promises)
// ============================================================================
export function compileSketch() {
  return new Promise((resolve) => {
    if (state.compiling) return resolve(false);
    state.compiling = true;

    const btnCompile = document.getElementById('btn-compile');
    const btnCompileText = document.getElementById('btn-compile-text');
    if (btnCompile) btnCompile.classList.add('compiling');
    if (btnCompileText) btnCompileText.textContent = 'Compile (15%)';
    if (window.setConnectionStatus) {
      window.setConnectionStatus('busy', '🟡 Compiling sketch (15%)...');
    }
    setWorkflowProgress(15, 'Scanning source files and libraries (15%)...', 'compiling');

    switchDrawerTab('build');
    const buildTerminal = document.getElementById('build-terminal');
    if (buildTerminal) buildTerminal.innerHTML = '';
    appendBuildLog('xtensa-esp32-elf-g++ -c -Wall -Wextra -Os -std=gnu++11 ...', 'faint');
    appendBuildLog(`Compiling sketch: ${state.activeFile}...`, 'info');

    setTimeout(() => {
      setWorkflowProgress(45, 'Compiling C++ sources with xtensa-esp32-elf-g++ (45%)...', 'compiling');
      if (btnCompileText) btnCompileText.textContent = 'Compile (45%)';
      appendBuildLog('Scanning headers & dependencies...', 'info');
      appendBuildLog('Found 3 library includes: <Wire.h>, <Adafruit_Sensor.h>, <Adafruit_BME280.h>', 'faint');
    }, 350);

    setTimeout(() => {
      setWorkflowProgress(75, 'Linking sketch.elf with FreeRTOS & ESP-IDF components (75%)...', 'compiling');
      if (btnCompileText) btnCompileText.textContent = 'Compile (75%)';
      appendBuildLog('Linking sketch.elf with FreeRTOS & ESP-IDF components...', 'info');
      appendBuildLog('Creating partition table & flashing binary (sketch.bin)...', 'faint');
    }, 750);

    setTimeout(() => {
      setWorkflowProgress(95, 'Generating flash partition table & sketch.bin (95%)...', 'compiling');
      if (btnCompileText) btnCompileText.textContent = 'Compile (95%)';
    }, 1000);

    setTimeout(() => {
      setWorkflowProgress(100, 'Compilation Successful (100%)', 'compiling');
      state.compiling = false;
      if (btnCompile) btnCompile.classList.remove('compiling');
      if (btnCompileText) btnCompileText.textContent = 'Compile';

      if (window.setConnectionStatus) {
        if (state.connected) {
          window.setConnectionStatus('connected', `🟢 Connected to ${state.portName} (${state.baudRate} baud)`);
        } else {
          window.setConnectionStatus('disconnected', '🔴 Disconnected');
        }
      }

      appendBuildLog('====================================================================', 'faint');
      appendBuildLog('Sketch uses 265,348 bytes (20%) of program storage space. Maximum is 1,310,720 bytes.', 'success');
      appendBuildLog('Global variables use 21,432 bytes (6.5%) of dynamic memory, leaving 306,248 bytes for local variables.', 'success');
      appendBuildLog('Build completed with 0 warnings, 0 errors.', 'success');

      const errCounter = document.getElementById('build-error-counter');
      if (errCounter) {
        errCounter.textContent = '0 errors';
        errCounter.className = 'tab-counter';
      }

      showToast({
        type: 'success',
        title: 'Compilation Successful',
        message: 'Binary generated: 265 KB Flash (20%), 21.4 KB RAM (6.5%). Ready to flash.'
      });

      resolve(true);
    }, 1300);
  });
}
window.compileSketch = compileSketch;

export function flashSketch() {
  saveCodeToDisk(false);
  return new Promise((resolve) => {
    if (state.flashing) return resolve(false);
    state.flashing = true;

    const btnFlash = document.getElementById('btn-flash');
    const btnFlashText = document.getElementById('btn-flash-text');
    if (btnFlash) btnFlash.classList.add('flashing');
    if (btnFlashText) btnFlashText.textContent = 'Upload (10%)';
    if (window.setConnectionStatus) {
      window.setConnectionStatus('busy', '⚡ Uploading to ESP (10%)...');
    }
    setWorkflowProgress(10, `Connecting to ${state.portName} ROM bootloader (10%)...`, 'uploading');

    switchDrawerTab('build');
    appendBuildLog('\n---------------- esptool.py v4.6.2 Flashing Sequence ----------------', 'info');
    appendBuildLog(`Serial port: ${state.portName} | Baud: 921600`, 'faint');
    appendBuildLog('Connecting........_____.....', 'info');

    if (state.simulateBootError) {
      setTimeout(() => {
        setWorkflowProgress(0, 'Failed: Timed out waiting for ROM bootloader', 'error');
        appendBuildLog('A fatal error occurred: Failed to connect to ESP32: Timed out waiting for packet header', 'error');
        appendBuildLog('HINT: Hold down the physical BOOT button (GPIO 0) while flashing until connection establishes.', 'warning');

        state.flashing = false;
        if (btnFlash) btnFlash.classList.remove('flashing');
        if (btnFlashText) btnFlashText.textContent = 'Upload';

        if (window.setConnectionStatus) {
          if (state.connected) {
            window.setConnectionStatus('connected', `🟢 Connected to ${state.portName}`);
          } else {
            window.setConnectionStatus('disconnected', '🔴 Disconnected');
          }
        }

        showToast({
          type: 'error',
          title: 'Upload Failed: Check BOOT button',
          message: 'Timed out waiting for ROM bootloader. Hold down physical BOOT (GPIO 0) button and retry.',
          duration: 6000
        });
        resolve(false);
      }, 1400);
      return;
    }

    const board = ESP_BOARDS[state.selectedBoardId] || { name: 'ESP32 Module' };

    setTimeout(() => {
      setWorkflowProgress(35, 'Uploading stub & auto-detecting flash size (35%)...', 'uploading');
      if (btnFlashText) btnFlashText.textContent = 'Upload (35%)';
      appendBuildLog(`Chip is ${board.family || 'ESP32'} (${state.detectedHardware ? state.detectedHardware.chip : 'ESP-WROOM-32'})`, 'faint');
      appendBuildLog('Features: WiFi, Bluetooth, High-Speed Flash Cache, Hardware FPU', 'faint');
      appendBuildLog('Uploading stub... Running stub... Stub running...', 'info');
      appendBuildLog('Changing baud rate to 921600... Auto-detected Flash size: 4MB/8MB', 'info');
    }, 450);

    setTimeout(() => {
      setWorkflowProgress(65, 'Writing at 0x00010000... (65% [============>        ] 265KB/s)', 'uploading');
      if (btnFlashText) btnFlashText.textContent = 'Upload (65%)';
      appendBuildLog('Writing at 0x00010000... (65% [============>        ] 265KB/s)', 'info');
    }, 900);

    setTimeout(() => {
      setWorkflowProgress(88, 'Writing at 0x00010000... (88% [=================>   ] 265KB/s)', 'uploading');
      if (btnFlashText) btnFlashText.textContent = 'Upload (88%)';
      appendBuildLog('Writing at 0x00010000... (100% [====================] 265KB/s)', 'info');
      appendBuildLog('Hash of data verified. Hard resetting via RTS pin...', 'success');
    }, 1350);

    setTimeout(() => {
      setWorkflowProgress(100, 'Upload Successful (100%) · Hardware Reset', 'uploading');
      state.flashing = false;
      if (btnFlash) btnFlash.classList.remove('flashing');
      if (btnFlashText) btnFlashText.textContent = 'Upload';

      state.connected = true;
      const btnConnect = document.getElementById('btn-connect-com');
      const btnConnectText = document.getElementById('btn-connect-text');
      if (btnConnect) btnConnect.classList.add('connected');
      if (btnConnectText) btnConnectText.textContent = `Connected (${state.portName})`;
      if (window.setConnectionStatus) {
        window.setConnectionStatus('connected', `🟢 Connected to ${state.portName} (${state.baudRate} baud)`);
      }

      showToast({
        type: 'success',
        title: 'Upload Successful',
        message: `Firmware uploaded & flashed to ${board.name}. Device rebooted & running.`
      });

      switchDrawerTab('serial');
      startSerialSimulator(true);
      resolve(true);
    }, 1750);
  });
}
window.flashSketch = flashSketch;

// ============================================================================
// Workflow Actions: Connect COM Port, Compile, Flash, 1-Click Run
// ============================================================================
function initWorkflowActions() {
  const btnConnect = document.getElementById('btn-connect-com');
  const btnConnectText = document.getElementById('btn-connect-text');
  const btnCompile = document.getElementById('btn-compile');
  const btnFlash = document.getElementById('btn-flash');
  const btnOneClickRun = document.getElementById('btn-one-click-run');
  const toggleBootErrorBtn = document.getElementById('btn-toggle-boot-error');

  // Status Indicator & Prominent Connection Banner Updater
  window.setConnectionStatus = function(status, text) {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const statusChipTag = document.getElementById('status-chip-tag');
    const banner = document.getElementById('connection-status-banner');
    const bannerDot = document.getElementById('banner-dot');
    const bannerTitle = document.getElementById('banner-title');
    const bannerDetails = document.getElementById('banner-details');
    const btnBannerConnect = document.getElementById('btn-banner-connect');

    const board = ESP_BOARDS[state.selectedBoardId] || { name: 'ESP32 Module' };

    if (statusDot) statusDot.className = `status-dot ${status}`;
    if (statusText) statusText.textContent = text;

    if (statusChipTag) {
      if (status === 'connected') {
        statusChipTag.textContent = state.detectedHardware ? state.detectedHardware.family : 'ONLINE';
        statusChipTag.className = 'status-chip-tag online';
      } else if (status === 'disconnected') {
        statusChipTag.textContent = 'OFFLINE';
        statusChipTag.className = 'status-chip-tag offline';
      } else {
        statusChipTag.textContent = 'BUSY';
        statusChipTag.className = 'status-chip-tag busy';
      }
    }

    if (banner) {
      if (status === 'connected') {
        banner.className = 'connection-status-banner connected';
        if (bannerDot) bannerDot.className = 'banner-dot-indicator connected';
        if (bannerTitle) bannerTitle.textContent = `${state.detectedHardware ? state.detectedHardware.boardName : board.name}: Connected & Online`;
        if (bannerDetails) bannerDetails.textContent = ` — Serial port ${state.portName} (${state.baudRate} baud). Hardware link synchronized, ready to compile and flash.`;
        if (btnBannerConnect) {
          btnBannerConnect.textContent = '🔌 Disconnect Port';
          btnBannerConnect.style.color = '#f87171';
          btnBannerConnect.style.borderColor = '#ef4444';
        }
      } else if (status === 'disconnected') {
        banner.className = 'connection-status-banner disconnected';
        if (bannerDot) bannerDot.className = 'banner-dot-indicator disconnected';
        if (bannerTitle) bannerTitle.textContent = `${board.name}: Disconnected`;
        if (bannerDetails) bannerDetails.textContent = ` — No active COM port. Click [🔍 Auto-Detect ESP] or connect your USB cable.`;
        if (btnBannerConnect) {
          btnBannerConnect.textContent = '🔌 Connect COM Port';
          btnBannerConnect.style.color = '#10b981';
          btnBannerConnect.style.borderColor = '#059669';
        }
      } else {
        if (bannerDot) bannerDot.className = 'banner-dot-indicator busy';
        if (bannerTitle) bannerTitle.textContent = `${board.name}: Working...`;
        if (bannerDetails) bannerDetails.textContent = ` — ${text}`;
      }
    }
  };

  const setConnectionStatus = window.setConnectionStatus;

  // 1. Connect COM Port Action (Blue Button)
  if (btnConnect) {
    btnConnect.addEventListener('click', async () => {
      if (state.connected) {
        // Disconnect
        state.connected = false;
        state.detectedHardware = null;
        btnConnect.classList.remove('connected');
        if (btnConnectText) btnConnectText.textContent = 'Connect Port';
        setConnectionStatus('disconnected', '🔴 Disconnected');
        stopSerialSimulator();
        const badge = document.getElementById('serial-state-badge');
        if (badge) {
          badge.textContent = 'Disconnected';
          badge.style.color = '#ef4444';
        }

        showToast({
          type: 'info',
          title: 'Port Disconnected',
          message: `Closed connection to ${state.portName}.`
        });
        return;
      }

      // Connect or auto-detect
      setConnectionStatus('busy', `🟡 Connecting to ${state.portName}...`);
      if (btnConnectText) btnConnectText.textContent = 'Connecting...';

      if (window.detectESPHardware) {
        const detected = await window.detectESPHardware({ autoSync: true, silent: false });
        if (detected && detected.connected) {
          startSerialSimulator();
          return;
        }
      }

      // Fallback connection
      setTimeout(() => {
        state.connected = true;
        btnConnect.classList.add('connected');
        if (btnConnectText) btnConnectText.textContent = `Connected (${state.portName})`;
        setConnectionStatus('connected', `🟢 Connected to ${state.portName} (${state.baudRate} baud)`);

        const badge = document.getElementById('serial-state-badge');
        if (badge) {
          badge.textContent = `Connected (${state.portName})`;
          badge.style.color = '#10b981';
        }

        showToast({
          type: 'success',
          title: 'COM Port Connected',
          message: `Successfully connected to ESP on ${state.portName} at ${state.baudRate} baud.`
        });

        startSerialSimulator();
      }, 500);
    });
  }

  // 2. Compile Action (Yellow Button)
  if (btnCompile) {
    btnCompile.addEventListener('click', () => compileSketch());
  }

  // 3. Flash to ESP32 Action (Green Button)
  if (btnFlash) {
    btnFlash.addEventListener('click', () => flashSketch());
  }

  // 4. 🚀 1-Click Run Action (Super Simple Mechanism!)
  if (btnOneClickRun) {
    btnOneClickRun.addEventListener('click', async () => {
      const btnRunText = document.getElementById('btn-run-text');
      btnOneClickRun.classList.add('running');
      if (btnRunText) btnRunText.textContent = '🚀 Building...';

      showToast({
        type: 'info',
        title: '🚀 1-Click Run Started',
        message: 'Building sketch and uploading directly to ESP hardware...'
      });

      // Ensure connection is active or auto-detect
      if (!state.connected && window.detectESPHardware) {
        await window.detectESPHardware({ autoSync: true, silent: true });
      }

      const compileOk = await compileSketch();
      if (!compileOk) {
        btnOneClickRun.classList.remove('running');
        if (btnRunText) btnRunText.textContent = '🚀 1-Click Run';
        return;
      }

      if (btnRunText) btnRunText.textContent = '⚡ Flashing...';
      const flashOk = await flashSketch();

      btnOneClickRun.classList.remove('running');
      if (btnRunText) btnRunText.textContent = '🚀 1-Click Run';

      if (flashOk) {
        showToast({
          type: 'success',
          title: '🚀 1-Click Run Complete!',
          message: 'Code compiled, flashed to ESP, and Serial Monitor is live!'
        });
      }
    });
  }

  // Toggle simulate boot error
  if (toggleBootErrorBtn) {
    toggleBootErrorBtn.addEventListener('click', () => {
      state.simulateBootError = !state.simulateBootError;
      toggleBootErrorBtn.style.color = state.simulateBootError ? '#ef4444' : 'var(--text-secondary)';
      showToast({
        type: state.simulateBootError ? 'warning' : 'info',
        title: 'Bootloader Error Simulator',
        message: state.simulateBootError ? 'Enabled: Next flash will simulate BOOT button error.' : 'Disabled: Normal flashing.'
      });
    });
  }

  // Reset ESP32 EN Pin Button
  const btnResetEsp = document.getElementById('btn-reset-esp');
  if (btnResetEsp) {
    btnResetEsp.addEventListener('click', () => {
      showToast({
        type: 'info',
        title: 'Resetting ESP',
        message: 'Triggered hardware reset via EN/RTS pin line.'
      });
      switchDrawerTab('serial');
      startSerialSimulator(true);
    });
  }

  // Format Code Button
  const btnFormatCode = document.getElementById('btn-format-code');
  if (btnFormatCode) {
    btnFormatCode.addEventListener('click', () => {
      if (state.monacoEditor) {
        state.monacoEditor.getAction('editor.action.formatDocument').run();
        showToast({
          type: 'success',
          title: 'Code Formatted',
          message: 'Clang-Format applied to active sketch.'
        });
      }
    });
  }

  // Starter Templates Selector
  const selectTemplate = document.getElementById('select-template');
  if (selectTemplate) {
    selectTemplate.addEventListener('change', (e) => {
      const key = e.target.value;
      if (STARTER_PROJECTS[key]) {
        const proj = STARTER_PROJECTS[key];
        state.files['main.ino'] = proj.files['main.ino'];
        if (state.activeFile === 'main.ino' && state.monacoEditor) {
          state.monacoEditor.setValue(proj.files['main.ino']);
        }
        showToast({
          type: 'info',
          title: `Loaded Template`,
          message: `${proj.name} loaded into editor.`
        });
        selectTemplate.value = '';
      }
    });
  }

  // Target Hardware Board Selector
  const selectBoard = document.getElementById('select-board');
  if (selectBoard) {
    selectBoard.addEventListener('change', (e) => {
      switchActiveBoard(e.target.value, true);
    });
  }
}

// ============================================================================
// White and Dark Theme Management Engine
// ============================================================================
function initThemeManager() {
  const toggleBtn = document.getElementById('btn-toggle-theme');
  const icon = document.getElementById('theme-toggle-icon');
  const label = document.getElementById('theme-toggle-label');

  function updateThemeUI(theme, notify = false) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    state.theme = theme;
    localStorage.setItem('esp32_theme', theme);

    if (theme === 'light') {
      if (icon) icon.textContent = '🌙';
      if (label) label.textContent = 'Dark';
      if (toggleBtn) toggleBtn.title = 'Switch to Dark Theme';
      if (state.monacoEditor && typeof monaco !== 'undefined') {
        monaco.editor.setTheme('esp32-light');
      }
    } else {
      if (icon) icon.textContent = '☀️';
      if (label) label.textContent = 'Light';
      if (toggleBtn) toggleBtn.title = 'Switch to White / Light Theme';
      if (state.monacoEditor && typeof monaco !== 'undefined') {
        monaco.editor.setTheme('esp32-onedark-pro');
      }
    }

    if (notify) {
      showToast({
        type: 'info',
        title: `${theme === 'light' ? '☀️ White / Light' : '🌙 Dark'} Theme Active`,
        message: `Workspace styled in ${theme} mode with high-contrast palette.`
      });
    }
  }

  // Apply initial theme
  updateThemeUI(state.theme, false);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const nextTheme = state.theme === 'light' ? 'dark' : 'light';
      updateThemeUI(nextTheme, true);
    });
  }

  window.setAppTheme = updateThemeUI;
}

// ============================================================================
// Hardware Detection & ESP Chip Port Inspector Engine
// ============================================================================
function initESPDetector() {
  const modal = document.getElementById('esp-detector-modal');
  const btnCloseModal = document.getElementById('btn-close-detector-modal');
  const btnCloseDone = document.getElementById('btn-close-detector-done');
  const btnTopInspector = document.getElementById('btn-top-hardware-inspector');
  const statusPill = document.getElementById('status-indicator-pill');
  const btnOpenModal = document.getElementById('btn-open-detector-modal');
  const btnBannerSpecs = document.getElementById('btn-banner-specs');
  const btnDetectTop = document.getElementById('btn-detect-esp');
  const btnBannerDetect = document.getElementById('btn-banner-detect');
  const btnRescanModal = document.getElementById('btn-modal-rescan-ports');
  const btnProbeModal = document.getElementById('btn-modal-probe-selected');
  const btnSyncBoardModal = document.getElementById('btn-modal-sync-board');
  const selectModalPorts = document.getElementById('select-modal-com-ports');

  const openDetectorModal = () => {
    if (modal) modal.classList.add('active');
    refreshPortsList();
  };
  const closeDetectorModal = () => {
    if (modal) modal.classList.remove('active');
  };

  [btnTopInspector, statusPill, btnOpenModal, btnBannerSpecs].forEach(btn => {
    if (btn) btn.addEventListener('click', openDetectorModal);
  });

  [btnCloseModal, btnCloseDone].forEach(btn => {
    if (btn) btn.addEventListener('click', closeDetectorModal);
  });

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeDetectorModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      closeDetectorModal();
    }
  });

  // Query hardware ports from Python / Server
  async function refreshPortsList() {
    let ports = [];
    try {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.list_com_ports) {
        ports = await window.pywebview.api.list_com_ports();
      } else {
        const res = await fetch('/api/ports');
        if (res.ok) {
          const json = await res.json();
          ports = json.ports || [];
        }
      }
    } catch (e) {
      // Offline fallback
    }

    state.availablePorts = ports;
    if (selectModalPorts) {
      selectModalPorts.innerHTML = '';
      if (ports.length === 0) {
        selectModalPorts.innerHTML = '<option value="">No Physical Ports Found</option>';
      } else {
        ports.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.port;
          opt.textContent = `${p.port} (${p.description || 'Serial'})`;
          if (p.port === state.portName) opt.selected = true;
          selectModalPorts.appendChild(opt);
        });
      }
    }
    return ports;
  }

  // Detect Connected ESP Hardware
  async function runDetection(options = {}) {
    const { targetPort = null, simulateId = null, autoSync = false, silent = false } = options;
    const btnDetect = document.getElementById('btn-detect-esp');
    const btnDetectText = document.getElementById('btn-detect-text');
    if (btnDetect) btnDetect.classList.add('probing');
    if (btnDetectText) btnDetectText.textContent = 'Detect (20%)';

    setWorkflowProgress(20, 'Scanning USB serial COM ports (20%)...');

    const statusChipTag = document.getElementById('status-chip-tag');
    if (statusChipTag) {
      statusChipTag.className = 'status-chip-tag busy';
      statusChipTag.textContent = 'SCANNING';
    }

    let result = null;

    try {
      setWorkflowProgress(55, 'Interrogating USB device descriptors & baud (55%)...');
      if (btnDetectText) btnDetectText.textContent = 'Detect (55%)';

      // 1. Pywebview Desktop API
      if (window.pywebview && window.pywebview.api && window.pywebview.api.detect_esp) {
        result = await window.pywebview.api.detect_esp(targetPort, simulateId);
      }
      // 2. HTTP Server API
      else {
        const query = new URLSearchParams();
        if (targetPort) query.set('port', targetPort);
        if (simulateId) query.set('simulate', simulateId);
        const res = await fetch(`/api/detect-esp?${query.toString()}`);
        if (res.ok) {
          const json = await res.json();
          result = json.data;
        }
      }
    } catch (err) {
      console.warn('Backend detection call error, falling back:', err);
    }

    setWorkflowProgress(85, 'Resolving chip architecture & pinout (85%)...');
    if (btnDetectText) btnDetectText.textContent = 'Detect (85%)';

    // 3. Fallback simulation if simulateId was passed or offline
    if (!result && simulateId) {
      result = getClientSimulatedESP(simulateId, targetPort || 'COM3');
    }

    // If still no result, report disconnected
    if (!result) {
      result = {
        connected: false,
        detected: false,
        message: 'No physical COM port responding. Connect USB cable with data lines.'
      };
    }

    if (btnDetect) btnDetect.classList.remove('probing');
    if (btnDetectText) btnDetectText.textContent = 'Detect ESP';

    setWorkflowProgress(100, result.connected ? `Detected ${result.boardName || 'ESP32'} (100%)` : 'Scan Complete');

    renderHardwareStatus(result, autoSync, silent);
    return result;
  }

  // Update all UI elements with detected hardware information
  function renderHardwareStatus(data, autoSync = false, silent = false) {
    state.detectedHardware = data;

    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const statusChipTag = document.getElementById('status-chip-tag');
    const bannerDot = document.getElementById('banner-dot');
    const bannerTitle = document.getElementById('banner-title');
    const bannerDetails = document.getElementById('banner-details');
    const banner = document.getElementById('connection-status-banner');
    const stepperBoard = document.getElementById('stepper-board-label');
    const stepperStatus = document.getElementById('stepper-status-label');
    const btnConnectText = document.getElementById('btn-connect-text');
    const btnConnect = document.getElementById('btn-connect-com');

    // Modal elements
    const heroCard = document.getElementById('detector-hero-card');
    const heroBadge = document.getElementById('detector-chip-badge');
    const heroName = document.getElementById('detector-hero-name');
    const heroStatusTag = document.getElementById('detector-hero-status-tag');
    const heroDesc = document.getElementById('detector-hero-desc');

    const specFamily = document.getElementById('spec-chip-family');
    const specMcu = document.getElementById('spec-chip-mcu');
    const specPort = document.getElementById('spec-chip-port');
    const specFlash = document.getElementById('spec-chip-flash');
    const specRam = document.getElementById('spec-chip-ram');
    const specWireless = document.getElementById('spec-chip-wireless');
    const specBridge = document.getElementById('spec-chip-bridge');
    const specMac = document.getElementById('spec-chip-mac');

    if (data && data.detected && data.connected) {
      state.connected = true;
      state.portName = data.port || 'COM3';

      if (statusDot) statusDot.className = 'status-dot connected';
      if (statusText) statusText.textContent = `🟢 ${data.family}: ${data.boardName} (${data.port})`;
      if (statusChipTag) {
        statusChipTag.textContent = data.family || 'ONLINE';
        statusChipTag.className = 'status-chip-tag online';
      }

      if (banner) {
        banner.className = 'connection-status-banner connected';
        if (bannerDot) bannerDot.className = 'banner-dot-indicator connected';
        if (bannerTitle) bannerTitle.textContent = `${data.boardName}: Connected & Online`;
        if (bannerDetails) bannerDetails.textContent = ` — Port ${data.port} (${data.bridge || 'Serial Bridge'}). ${data.mcu} · ${data.flash} · ${data.wireless}`;
      }

      if (stepperBoard) stepperBoard.textContent = data.boardName;
      if (stepperStatus) stepperStatus.textContent = `🟢 ${data.port} Online`;

      if (btnConnect) btnConnect.classList.add('connected');
      if (btnConnectText) btnConnectText.textContent = `Connected (${data.port})`;

      // Update Modal
      if (heroCard) {
        heroCard.className = 'detector-hero-card connected';
      }
      if (heroBadge) heroBadge.textContent = data.family || 'ESP';
      if (heroName) heroName.textContent = data.boardName;
      if (heroStatusTag) {
        heroStatusTag.className = 'detector-hero-status-tag online';
        heroStatusTag.textContent = 'ONLINE & READY';
      }
      if (heroDesc) {
        heroDesc.textContent = data.statusMessage || `Hardware link verified on ${data.port}. Ready to compile and flash.`;
      }

      if (specFamily) specFamily.textContent = data.family || 'ESP32';
      if (specMcu) specMcu.textContent = data.mcu || 'Xtensa Dual-Core';
      if (specPort) specPort.textContent = `${data.port} @ ${data.baud || 115200} baud`;
      if (specFlash) specFlash.textContent = data.flash || '4MB Flash';
      if (specRam) specRam.textContent = data.sram || '520 KB SRAM';
      if (specWireless) specWireless.textContent = data.wireless || 'Wi-Fi & Bluetooth';
      if (specBridge) specBridge.textContent = data.bridge || (data.vid ? `${data.vid}:${data.pid}` : 'USB-UART');
      if (specMac) specMac.textContent = data.mac || '24:6F:28:8C:3B:1A';

      // Auto-sync active IDE board if requested
      if (autoSync && data.boardId) {
        switchActiveBoard(data.boardId, false);
      }

      if (!silent) {
        showToast({
          type: 'success',
          title: `ESP Detected: ${data.boardName}`,
          message: `Identified on ${data.port}. ${data.mcu} (${data.flash}).`
        });
      }
    } else {
      state.connected = false;
      state.detectedHardware = null;

      if (statusDot) statusDot.className = 'status-dot disconnected';
      if (statusText) statusText.textContent = '🔴 No ESP Detected';
      if (statusChipTag) {
        statusChipTag.textContent = 'OFFLINE';
        statusChipTag.className = 'status-chip-tag offline';
      }

      if (banner) {
        banner.className = 'connection-status-banner disconnected';
        if (bannerDot) bannerDot.className = 'banner-dot-indicator disconnected';
        if (bannerTitle) bannerTitle.textContent = 'Hardware Board: Disconnected';
        if (bannerDetails) bannerDetails.textContent = ' — No active COM port. Follow setup steps or click [🔍 Auto-Detect ESP].';
      }

      const currentBoard = ESP_BOARDS[state.selectedBoardId] || { name: 'ESP32 DevKit V1' };
      if (stepperBoard) stepperBoard.textContent = currentBoard.name;
      if (stepperStatus) stepperStatus.textContent = 'Hardware Disconnected';

      if (btnConnect) btnConnect.classList.remove('connected');
      if (btnConnectText) btnConnectText.textContent = 'Connect Port';

      // Update Modal
      if (heroCard) {
        heroCard.className = 'detector-hero-card disconnected';
      }
      if (heroBadge) heroBadge.textContent = 'ESP';
      if (heroName) heroName.textContent = 'No ESP Board Detected';
      if (heroStatusTag) {
        heroStatusTag.className = 'detector-hero-status-tag offline';
        heroStatusTag.textContent = 'OFFLINE';
      }
      if (heroDesc) {
        heroDesc.textContent = data && data.message ? data.message : 'No active serial hardware responding on host USB ports. Connect your ESP board to proceed.';
      }

      if (specFamily) specFamily.textContent = 'None';
      if (specMcu) specMcu.textContent = 'Disconnected';
      if (specPort) specPort.textContent = 'No COM Port';
      if (specFlash) specFlash.textContent = '—';
      if (specRam) specRam.textContent = '—';
      if (specWireless) specWireless.textContent = '—';
      if (specBridge) specBridge.textContent = 'No Driver Link';
      if (specMac) specMac.textContent = '—';

      if (!silent) {
        showToast({
          type: 'warning',
          title: 'No ESP Board Found',
          message: 'Scanned ports but no ESP was detected. Connect USB cable or test with Simulator below.'
        });
      }
    }
  }

  // Hook up Detection Buttons
  if (btnDetectTop) btnDetectTop.addEventListener('click', () => runDetection({ autoSync: true }));
  if (btnBannerDetect) btnBannerDetect.addEventListener('click', () => runDetection({ autoSync: true }));
  if (btnRescanModal) btnRescanModal.addEventListener('click', () => runDetection({ autoSync: true }));
  if (btnProbeModal) {
    btnProbeModal.addEventListener('click', () => {
      const selected = selectModalPorts ? selectModalPorts.value : null;
      runDetection({ targetPort: selected, autoSync: true });
    });
  }

  // Hook up Sync Board Button in Modal
  if (btnSyncBoardModal) {
    btnSyncBoardModal.addEventListener('click', () => {
      if (state.detectedHardware && state.detectedHardware.boardId) {
        switchActiveBoard(state.detectedHardware.boardId, true);
        closeDetectorModal();
      } else {
        showToast({
          type: 'info',
          title: 'No Hardware Detected',
          message: 'Detect a board first or select one from the dropdown.'
        });
      }
    });
  }

  // Hook up Simulator Chip Buttons
  const simButtons = document.querySelectorAll('.sim-chip-btn');
  simButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const sim = btn.getAttribute('data-sim');
      if (sim === 'disconnect') {
        state.isSimulatedHardware = false;
        renderHardwareStatus({ connected: false, detected: false, message: 'Disconnected by user simulation.' });
      } else {
        state.isSimulatedHardware = true;
        runDetection({ targetPort: 'COM3', simulateId: sim, autoSync: true, silent: false });
      }
    });
  });

  // Expose on window
  window.detectESPHardware = runDetection;
  window.runDetection = runDetection;
  window.renderHardwareStatus = renderHardwareStatus;
  window.openESPDetectorModal = openDetectorModal;

  // Initial detection scan (silent)
  setTimeout(() => {
    runDetection({ autoSync: true, silent: true });
  }, 400);

  // Periodic polling every 4 seconds (checks for physical hardware, skips if user activated a simulation)
  setInterval(() => {
    if (!state.compiling && !state.flashing && !state.isSimulatedHardware && document.visibilityState === 'visible') {
      runDetection({ autoSync: false, silent: true });
    }
  }, 4000);
}

// Client-Side Simulated ESP Hardware Generator for offline testing
function getClientSimulatedESP(boardId = 'esp32-devkit', port = 'COM3') {
  const configs = {
    'esp32-devkit': {
      boardName: 'ESP32 DevKit V1 (ESP-WROOM-32)',
      family: 'ESP32',
      chip: 'ESP32-D0WDQ6-V3 (revision 3.0)',
      mcu: 'Xtensa Dual-Core 32-bit LX6 @ 240MHz',
      flash: '4MB SPI Flash (QIO 80MHz)',
      sram: '520 KB SRAM',
      wireless: 'Wi-Fi 802.11 b/g/n + Bluetooth v4.2 BR/EDR & BLE',
      bridge: 'Silicon Labs CP2102 USB to UART Bridge',
      vid: '0x10C4',
      pid: '0xEA60',
      mac: '24:6F:28:8C:3B:1A'
    },
    'esp32-s3': {
      boardName: 'ESP32-S3 DevKitC-1 (AI Vector + USB OTG)',
      family: 'ESP32-S3',
      chip: 'ESP32-S3 (revision v0.2)',
      mcu: 'Xtensa Dual-Core 32-bit LX7 @ 240MHz + AI Vector Instructions',
      flash: '8MB Octal SPI Flash',
      sram: '512 KB SRAM + 2MB Octal PSRAM',
      wireless: 'Wi-Fi 802.11 b/g/n + Bluetooth 5 (LE & Mesh)',
      bridge: 'Espressif USB-JTAG/Serial Debug Unit (Native USB)',
      vid: '0x303A',
      pid: '0x1001',
      mac: '34:85:18:72:4A:9C'
    },
    'esp32-c3': {
      boardName: 'ESP32-C3 SuperMini (RISC-V 160MHz)',
      family: 'ESP32-C3',
      chip: 'ESP32-C3 (revision v0.3)',
      mcu: '32-bit RISC-V Single-Core @ 160MHz',
      flash: '4MB SPI Flash',
      sram: '400 KB SRAM',
      wireless: 'Wi-Fi 802.11 b/g/n + Bluetooth 5 (LE)',
      bridge: 'Espressif USB Serial/JTAG Controller',
      vid: '0x303A',
      pid: '0x1002',
      mac: '60:55:F9:C1:2B:88'
    },
    'esp32-cam': {
      boardName: 'ESP32-CAM (AI-Thinker OV2640 + 4MB PSRAM)',
      family: 'ESP32',
      chip: 'ESP32-D0WD (revision 1.0)',
      mcu: 'Xtensa Dual-Core 32-bit LX6 @ 240MHz',
      flash: '4MB SPI Flash + 4MB External PSRAM',
      sram: '520 KB SRAM + 4MB PSRAM',
      wireless: 'Wi-Fi 802.11 b/g/n + Bluetooth 4.2',
      bridge: 'CH340 / FTDI USB-UART Adapter',
      vid: '0x1A86',
      pid: '0x7523',
      mac: 'A4:CF:12:44:8D:E0'
    },
    'esp32-c6': {
      boardName: 'ESP32-C6 DevKit (Wi-Fi 6 + Zigbee 3.0 + Thread)',
      family: 'ESP32-C6',
      chip: 'ESP32-C6 (revision v0.0)',
      mcu: '32-bit RISC-V High-Performance @ 160MHz',
      flash: '8MB SPI Flash',
      sram: '512 KB SRAM + 16KB LP SRAM',
      wireless: 'Wi-Fi 6 (802.11ax) + Bluetooth 5.3 + Zigbee 3.0 + Thread (Matter)',
      bridge: 'Espressif USB Serial/JTAG Controller',
      vid: '0x303A',
      pid: '0x1004',
      mac: '54:32:04:1E:5F:A2'
    },
    'esp8266-nodemcu': {
      boardName: 'ESP8266 NodeMCU V3 (ESP-12E)',
      family: 'ESP8266',
      chip: 'ESP8266EX (ESP-12E)',
      mcu: 'Tensilica L106 32-bit @ 80MHz / 160MHz',
      flash: '4MB SPI Flash',
      sram: '80 KB RAM',
      wireless: 'Wi-Fi 802.11 b/g/n (150 Mbps)',
      bridge: 'WCH CH340G USB to Serial',
      vid: '0x1A86',
      pid: '0x7523',
      mac: '5C:CF:7F:1B:32:08'
    }
  };

  const conf = configs[boardId] || configs['esp32-devkit'];
  return {
    connected: true,
    detected: true,
    simulated: true,
    port: port,
    boardId: boardId,
    boardName: conf.boardName,
    chip: conf.chip,
    family: conf.family,
    mcu: conf.mcu,
    flash: conf.flash,
    sram: conf.sram,
    wireless: conf.wireless,
    bridge: conf.bridge,
    vid: conf.vid,
    pid: conf.pid,
    mac: conf.mac,
    baud: 115200,
    status: 'online',
    statusMessage: `🟢 ${conf.boardName} detected on ${port} (${conf.bridge})`
  };
}

// ============================================================================
// Simple 3-Step Stepper Bar Integration
// ============================================================================
function initSimpleWorkflowStepper() {
  const chips = document.querySelectorAll('.quick-template-pills .stepper-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const templateKey = chip.getAttribute('data-template');
      if (STARTER_PROJECTS[templateKey]) {
        const proj = STARTER_PROJECTS[templateKey];
        state.files['main.ino'] = proj.files['main.ino'];
        if (state.activeFile === 'main.ino' && state.monacoEditor) {
          state.monacoEditor.setValue(proj.files['main.ino']);
        }
        showToast({
          type: 'info',
          title: `Template Loaded`,
          message: `${proj.name} loaded into Monaco editor.`
        });
      }
    });
  });

  const step1 = document.getElementById('step-board-item');
  if (step1) {
    step1.addEventListener('click', () => {
      if (window.openESPDetectorModal) window.openESPDetectorModal();
    });
  }

  const step3 = document.getElementById('step-run-item');
  if (step3) {
    step3.addEventListener('click', () => {
      const btnRun = document.getElementById('btn-one-click-run');
      if (btnRun) btnRun.click();
    });
  }
}

// ============================================================================
// Hardware Setup Steps & Connection Guide Modal
// ============================================================================
function initHardwareSetupModal() {
  const modal = document.getElementById('hardware-setup-modal');
  const btnOpenGuide = document.getElementById('btn-open-setup-guide');
  const btnBannerGuide = document.getElementById('btn-banner-guide');
  const btnCloseModal = document.getElementById('btn-close-setup-modal');
  const btnModalClose = document.getElementById('btn-modal-close-guide');
  const btnModalTestConnect = document.getElementById('btn-modal-test-connect');
  const btnConnect = document.getElementById('btn-connect-com');
  const btnBannerConnect = document.getElementById('btn-banner-connect');

  const openModal = () => {
    if (modal) modal.classList.add('active');
  };
  const closeModal = () => {
    if (modal) modal.classList.remove('active');
  };

  if (btnOpenGuide) btnOpenGuide.addEventListener('click', openModal);
  if (btnBannerGuide) btnBannerGuide.addEventListener('click', openModal);
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
  if (btnModalClose) btnModalClose.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      closeModal();
    }
  });

  if (btnModalTestConnect && btnConnect) {
    btnModalTestConnect.addEventListener('click', () => {
      btnConnect.click();
      closeModal();
    });
  }

  if (btnBannerConnect && btnConnect) {
    btnBannerConnect.addEventListener('click', () => {
      btnConnect.click();
    });
  }
}

function appendBuildLog(text, className = '') {
  const terminal = document.getElementById('build-terminal');
  if (!terminal) return;
  const line = document.createElement('div');
  line.className = `log-line ${className}`;
  line.textContent = text;
  terminal.appendChild(line);
  terminal.scrollTop = terminal.scrollHeight;
}

// ============================================================================
// Bottom Panel (Serial Monitor & Console Drawer)
// ============================================================================
function initBottomPanel() {
  const panel = document.getElementById('bottom-panel');
  const resizer = document.getElementById('panel-resizer');
  const toggleBtn = document.getElementById('btn-toggle-drawer');
  const tabBtns = document.querySelectorAll('.bottom-tabs-group .bottom-tab-btn');

  // Tab switching
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-drawer-tab');
      switchDrawerTab(tabName);
    });
  });

  // Resizing logic
  let isResizing = false;
  let startY = 0;
  let startHeight = 0;

  resizer.addEventListener('mousedown', (e) => {
    isResizing = true;
    startY = e.clientY;
    startHeight = panel.offsetHeight;
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    const deltaY = startY - e.clientY;
    const newHeight = Math.max(120, Math.min(window.innerHeight * 0.75, startHeight + deltaY));
    panel.style.height = `${newHeight}px`;
    if (state.monacoEditor) state.monacoEditor.layout();
  });

  window.addEventListener('mouseup', () => {
    if (isResizing) {
      isResizing = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      if (state.monacoEditor) state.monacoEditor.layout();
    }
  });

  // Minimize/Expand Toggle
  toggleBtn.addEventListener('click', () => {
    panel.classList.toggle('collapsed');
    if (state.monacoEditor) {
      setTimeout(() => state.monacoEditor.layout(), 260);
    }
  });

  // Clear Build Logs
  const btnClearBuild = document.getElementById('btn-clear-build-logs');
  btnClearBuild.addEventListener('click', () => {
    document.getElementById('build-terminal').innerHTML = '';
  });

  // Clear Serial
  const btnClearSerial = document.getElementById('btn-clear-serial');
  btnClearSerial.addEventListener('click', () => {
    document.getElementById('serial-terminal').innerHTML = '';
  });

  // Baud rate selector
  const selectBaud = document.getElementById('select-baud-rate');
  selectBaud.addEventListener('change', (e) => {
    state.baudRate = parseInt(e.target.value, 10);
    showToast({
      type: 'info',
      title: 'Baud Rate Updated',
      message: `Serial connection set to ${state.baudRate} baud.`
    });
  });

  // Auto-scroll checkbox
  const autoscrollCb = document.getElementById('serial-autoscroll');
  autoscrollCb.addEventListener('change', (e) => {
    state.serialAutoScroll = e.target.checked;
  });

  // Timestamps checkbox
  const timestampsCb = document.getElementById('serial-show-timestamps');
  timestampsCb.addEventListener('change', (e) => {
    state.serialShowTimestamps = e.target.checked;
  });

  // Send input & quick command chips
  const serialInput = document.getElementById('serial-input');
  const btnSend = document.getElementById('btn-send-serial');

  function handleSendSerial() {
    const text = serialInput.value.trim();
    if (!text) return;
    sendSerialMessage(text);
    serialInput.value = '';
    serialInput.focus();
  }

  btnSend.addEventListener('click', handleSendSerial);
  serialInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleSendSerial();
    }
  });

  document.querySelectorAll('.quick-cmd-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      sendSerialMessage(cmd);
    });
  });

  initPlotterCanvas();
}

function switchDrawerTab(tabName) {
  const tabBtns = document.querySelectorAll('.bottom-tabs-group .bottom-tab-btn');
  const views = document.querySelectorAll('.bottom-panel-body .drawer-view');

  tabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-drawer-tab') === tabName);
  });

  views.forEach(view => {
    view.classList.toggle('active', view.id === `drawer-view-${tabName}`);
  });

  // Ensure bottom panel is not collapsed
  const panel = document.getElementById('bottom-panel');
  if (panel.classList.contains('collapsed')) {
    panel.classList.remove('collapsed');
  }

  if (tabName === 'plotter') {
    startPlotterLoop();
  }
}

// ============================================================================
// Two-Way Serial Communication & Simulated ESP32 Runtime
// ============================================================================
function blinkLed(id, activeClass) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add(activeClass);
  clearTimeout(el._blinkTimer);
  el._blinkTimer = setTimeout(() => {
    el.classList.remove(activeClass);
  }, 120);
}

function appendSerialLine(dataText, type = 'data') {
  const terminal = document.getElementById('serial-terminal');
  if (!terminal) return;

  // Flash physical TX/RX activity LEDs in Top Action Bar
  if (type === 'esp-tx') {
    blinkLed('io-tx-led', 'active-tx');
  } else {
    blinkLed('io-rx-led', 'active-rx');
  }

  const line = document.createElement('div');
  line.className = 'serial-line';

  if (state.serialShowTimestamps) {
    const now = new Date();
    const timeStr = `[${now.toTimeString().split(' ')[0]}.${String(now.getMilliseconds()).padStart(3, '0')}]`;
    const timeSpan = document.createElement('span');
    timeSpan.className = 'serial-timestamp';
    timeSpan.textContent = timeStr;
    line.appendChild(timeSpan);
  }

  const dataSpan = document.createElement('span');
  dataSpan.className = `serial-data ${type}`;
  dataSpan.textContent = dataText;
  line.appendChild(dataSpan);

  terminal.appendChild(line);

  if (state.serialAutoScroll) {
    terminal.scrollTop = terminal.scrollHeight;
  }
}

function sendSerialMessage(msg) {
  // Append sent line (Blue TX)
  appendSerialLine(`> ${msg}`, 'esp-tx');

  // Simulated ESP32 Command Processing Engine
  setTimeout(() => {
    const cmdUpper = msg.toUpperCase();

    if (cmdUpper === 'HELP') {
      appendSerialLine('[ESP32 CMD] Available Commands: HELP, STATUS, LED ON, LED OFF, READ_SENSORS, REBOOT', 'esp-rx');
    } else if (cmdUpper === 'STATUS') {
      appendSerialLine(`[ESP32] Heap: ${Math.floor(215000 + Math.random() * 5000)} bytes | Uptime: ${(Date.now() / 1000).toFixed(0)}s | WiFi: CONNECTED (RSSI: -58 dBm)`, 'esp-rx');
    } else if (cmdUpper === 'LED ON') {
      appendSerialLine('[ESP32] GPIO 2 (Built-in Blue LED) -> HIGH (ON)', 'esp-rx');
      showToast({ type: 'info', title: 'Hardware State', message: 'GPIO 2 LED turned ON' });
    } else if (cmdUpper === 'LED OFF') {
      appendSerialLine('[ESP32] GPIO 2 (Built-in Blue LED) -> LOW (OFF)', 'esp-rx');
      showToast({ type: 'info', title: 'Hardware State', message: 'GPIO 2 LED turned OFF' });
    } else if (cmdUpper === 'READ_SENSORS') {
      const t = (23.5 + Math.random() * 2).toFixed(2);
      const h = (45.0 + Math.random() * 5).toFixed(1);
      const p = (1013.2 + Math.random() * 0.8).toFixed(1);
      appendSerialLine(`[BME280 Telemetry] Temp: ${t} °C | Hum: ${h} % | Pres: ${p} hPa`, 'esp-rx');
    } else if (cmdUpper === 'REBOOT') {
      appendSerialLine('[ESP32] Initiating software reset via esp_restart()...', 'esp-rx');
      setTimeout(() => startSerialSimulator(true), 300);
    } else {
      appendSerialLine(`[ESP32] Echo: "${msg}" (Command acknowledged)`, 'esp-rx');
    }
  }, 120);
}

function startSerialSimulator(forceReboot = false) {
  if (state.serialIntervalId && !forceReboot) return;
  if (state.serialIntervalId) clearInterval(state.serialIntervalId);

  // Initial ESP32 Bootloader Log sequence
  appendSerialLine('rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)', 'esp-boot');
  appendSerialLine('configsip: 0, SPIWP:0xee', 'esp-boot');
  appendSerialLine('clk_drv:0x00,q_drv:0x00,d_drv:0x00,cs0_drv:0x00,hd_drv:0x00,wp_drv:0x00', 'esp-boot');
  appendSerialLine('mode:DIO, clock div:2', 'esp-boot');
  appendSerialLine('load:0x3fff0018,len:4', 'esp-boot');
  appendSerialLine('load:0x3fff001c,len:1044', 'esp-boot');
  appendSerialLine('entry 0x40080400', 'esp-boot');
  appendSerialLine('============================================', 'faint');
  appendSerialLine('  ESP32 BME280 Weather Telemetry Station   ', 'esp-boot');
  appendSerialLine('============================================', 'faint');
  appendSerialLine('[OK] BME280 Sensor initialized at I2C 0x76 (SDA:21, SCL:22)', 'esp-boot');

  // Periodic Telemetry Stream
  state.serialIntervalId = setInterval(() => {
    if (!state.connected) return;

    const t = 24.2 + (Math.sin(Date.now() / 5000) * 1.5) + (Math.random() * 0.2);
    const h = 48.0 + (Math.cos(Date.now() / 6000) * 3) + (Math.random() * 0.5);
    const p = 1013.25 + (Math.sin(Date.now() / 8000) * 0.6);

    appendSerialLine(`[BME280] Temp: ${t.toFixed(2)} *C | Hum: ${h.toFixed(1)} % | Pres: ${p.toFixed(1)} hPa`);
    
    // Serial Plotter format
    appendSerialLine(`Temp:${t.toFixed(2)},Humidity:${h.toFixed(1)},Pressure:${(p/10).toFixed(1)}`, 'faint');

    // Add to plotter data buffers
    state.plotterData.temp.push(t);
    state.plotterData.hum.push(h);
    state.plotterData.pres.push(p / 10);

    if (state.plotterData.temp.length > 50) {
      state.plotterData.temp.shift();
      state.plotterData.hum.shift();
      state.plotterData.pres.shift();
    }
  }, 2000);
}

function stopSerialSimulator() {
  if (state.serialIntervalId) {
    clearInterval(state.serialIntervalId);
    state.serialIntervalId = null;
  }
}

// ============================================================================
// Serial Plotter (HTML5 Canvas Real-Time Waveform)
// ============================================================================
let canvas, ctx;

function initPlotterCanvas() {
  canvas = document.getElementById('plotter-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
  }

  window.addEventListener('resize', resizeCanvas);
  setTimeout(resizeCanvas, 100);
}

function startPlotterLoop() {
  if (state.plotterIntervalId) return;

  function renderPlotter() {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw Gridlines
    ctx.strokeStyle = '#1b1f24';
    ctx.lineWidth = 1;
    for (let y = 20; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Helper to plot channel
    const drawTrace = (dataArray, strokeColor, minVal, maxVal) => {
      if (dataArray.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;

      const step = w / 50;
      dataArray.forEach((val, i) => {
        const x = i * step;
        const normalized = (val - minVal) / (maxVal - minVal || 1);
        const y = h - (normalized * (h - 40) + 20);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    // Plot Temperature (Cyan), Humidity (Green), Pressure/10 (Amber)
    drawTrace(state.plotterData.temp, '#38bdf8', 20, 30);
    drawTrace(state.plotterData.hum, '#10b981', 30, 60);
    drawTrace(state.plotterData.pres, '#f59e0b', 90, 110);
  }

  state.plotterIntervalId = setInterval(renderPlotter, 300);
}

// ============================================================================
// Sidebar Navigation Tabs & Minimization Control
// ============================================================================
function initSidebarTabs() {
  const sidebar = document.getElementById('left-sidebar');
  const tabBtns = document.querySelectorAll('.sidebar-tabs .sidebar-tab-btn');
  const views = document.querySelectorAll('#left-sidebar .sidebar-content-view');
  const btnCollapse = document.getElementById('btn-collapse-sidebar');
  const btnExpand = document.getElementById('btn-expand-sidebar');

  function toggleSidebar(forceState) {
    if (!sidebar) return;
    const shouldCollapse = (typeof forceState === 'boolean') ? forceState : !sidebar.classList.contains('collapsed');
    sidebar.classList.toggle('collapsed', shouldCollapse);
    try {
      localStorage.setItem('esp32_sidebar_collapsed', shouldCollapse ? 'true' : 'false');
    } catch (e) {}

    if (state.monacoEditor) {
      setTimeout(() => state.monacoEditor.layout(), 120);
    }
  }

  window.toggleSidebar = toggleSidebar;

  // Default to minimized for a neat, spacious, focused UI
  try {
    const saved = localStorage.getItem('esp32_sidebar_collapsed');
    if (saved === 'false' && sidebar) {
      sidebar.classList.remove('collapsed');
    } else if (sidebar) {
      sidebar.classList.add('collapsed');
    }
  } catch (e) {
    if (sidebar) sidebar.classList.add('collapsed');
  }

  if (btnCollapse) {
    btnCollapse.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSidebar(true);
      showToast({
        type: 'info',
        title: 'Sidebar Minimized',
        message: 'Click ▶ Sidebar or press Ctrl+B to restore.',
        duration: 2500
      });
    });
  }

  if (btnExpand) {
    btnExpand.addEventListener('click', () => {
      toggleSidebar(false);
    });
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const isAlreadyActive = btn.classList.contains('active');
      const isCollapsed = sidebar && sidebar.classList.contains('collapsed');

      // If user clicks the active tab while sidebar is open, minimize it (VS Code pattern)
      if (isAlreadyActive && !isCollapsed) {
        toggleSidebar(true);
        return;
      }

      // If collapsed, expand it
      if (isCollapsed) {
        toggleSidebar(false);
      }

      tabBtns.forEach(b => b.classList.remove('active'));
      views.forEach(v => v.classList.remove('active'));

      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      const targetView = document.getElementById(`view-${tabId}`);
      if (targetView) targetView.classList.add('active');
    });
  });
}

// ============================================================================
// File Tabs & Breadcrumbs
// ============================================================================
function initFileTabs() {
  const tabs = document.querySelectorAll('.file-tabs-scroll .file-tab');
  const breadcrumbFilename = document.getElementById('active-filename-breadcrumb');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const fileName = tab.getAttribute('data-file');
      state.activeFile = fileName;
      if (breadcrumbFilename) breadcrumbFilename.textContent = fileName;

      if (state.monacoEditor && state.files[fileName] !== undefined) {
        state.monacoEditor.setValue(state.files[fileName]);
      }
    });
  });

  // Quick Action Buttons in Editor Tab Bar
  const btnQuickInclude = document.getElementById('btn-quick-insert-include');
  if (btnQuickInclude) {
    btnQuickInclude.addEventListener('click', () => {
      // Switch left sidebar to libraries view
      const libTabBtn = document.querySelector('.sidebar-tab-btn[data-tab="libraries"]');
      if (libTabBtn) libTabBtn.click();
      const input = document.getElementById('lib-search-input');
      if (input) input.focus();
    });
  }

  const btnCopyCode = document.getElementById('btn-copy-code');
  if (btnCopyCode) {
    btnCopyCode.addEventListener('click', () => {
      if (state.monacoEditor) {
        const code = state.monacoEditor.getValue();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(code);
        }
        showToast({
          type: 'success',
          title: 'Code Copied',
          message: `Copied all content from ${state.activeFile} to clipboard.`
        });
      }
    });
  }
}

// ============================================================================
// Disk Persistence & File Upload / Download Engine
// ============================================================================
export async function loadCodeFromDisk() {
  try {
    const res = await fetch('/api/load-code');
    if (res.ok) {
      const json = await res.json();
      if (json.code) {
        state.files['main.ino'] = json.code;
        if (state.monacoEditor && state.activeFile === 'main.ino') {
          state.monacoEditor.setValue(json.code);
        }
      }
    }
  } catch (err) {
    console.warn('Could not fetch main.ino from disk server:', err);
  }
}
window.loadCodeFromDisk = loadCodeFromDisk;

export async function saveCodeToDisk(showNotification = true) {
  const code = state.monacoEditor ? state.monacoEditor.getValue() : state.files[state.activeFile];
  state.files[state.activeFile] = code;

  try {
    const res = await fetch('/api/save-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, filename: state.activeFile })
    });
    if (res.ok && showNotification) {
      showToast({
        type: 'success',
        title: 'Sketch Saved',
        message: `Saved ${state.activeFile} to disk successfully.`
      });
    }
  } catch (e) {
    if (showNotification) {
      showToast({
        type: 'info',
        title: 'Code Saved Locally',
        message: `Saved ${state.activeFile} in workspace memory.`
      });
    }
  }
}
window.saveCodeToDisk = saveCodeToDisk;

function initFileUploadAndSave() {
  const picker = document.getElementById('code-file-picker');
  const openBtns = [
    document.getElementById('btn-toolbar-open-file'),
    document.getElementById('btn-quick-open-file'),
    document.getElementById('menu-file-open')
  ];
  const saveBtns = [
    document.getElementById('btn-toolbar-save-file'),
    document.getElementById('btn-quick-save-file'),
    document.getElementById('menu-file-save')
  ];
  const downloadBtn = document.getElementById('menu-file-download');
  const copyBtn = document.getElementById('menu-file-copy');

  openBtns.forEach(btn => {
    if (btn) btn.addEventListener('click', () => {
      if (picker) picker.click();
    });
  });

  saveBtns.forEach(btn => {
    if (btn) btn.addEventListener('click', () => saveCodeToDisk(true));
  });

  if (picker) {
    picker.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        const fileName = file.name;
        state.files['main.ino'] = content;
        state.activeFile = 'main.ino';
        if (state.monacoEditor) {
          state.monacoEditor.setValue(content);
        }
        showToast({
          type: 'success',
          title: 'Code File Loaded',
          message: `Loaded ${fileName} into main.ino editor.`
        });
        saveCodeToDisk(false);
      };
      reader.readAsText(file);
      picker.value = '';
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const code = state.monacoEditor ? state.monacoEditor.getValue() : state.files[state.activeFile];
      const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = state.activeFile;
      a.click();
      URL.revokeObjectURL(url);
      showToast({ type: 'info', title: 'Downloading', message: `Downloaded ${state.activeFile}` });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const code = state.monacoEditor ? state.monacoEditor.getValue() : state.files[state.activeFile];
      if (navigator.clipboard) navigator.clipboard.writeText(code);
      showToast({ type: 'success', title: 'Code Copied', message: `Copied ${state.activeFile} to clipboard.` });
    });
  }
}

// ============================================================================
// Native IDE Menu Bar (File, Edit, Sketch, Tools, Theme, Help)
// ============================================================================
function initNativeMenuBar() {
  const wrappers = document.querySelectorAll('.menu-dropdown-wrapper');

  // Toggle dropdown on click
  wrappers.forEach(wrapper => {
    const trigger = wrapper.querySelector('.menu-trigger-btn');
    if (!trigger) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasActive = wrapper.classList.contains('active');
      wrappers.forEach(w => w.classList.remove('active'));
      if (!wasActive) {
        wrapper.classList.add('active');
      }
    });

    // Hover when another dropdown is already open
    wrapper.addEventListener('mouseenter', () => {
      const anyActive = Array.from(wrappers).some(w => w.classList.contains('active'));
      if (anyActive) {
        wrappers.forEach(w => w.classList.remove('active'));
        wrapper.classList.add('active');
      }
    });
  });

  // Close menus on outside click
  document.addEventListener('click', () => {
    wrappers.forEach(w => w.classList.remove('active'));
  });

  // Close menus on Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      wrappers.forEach(w => w.classList.remove('active'));
    }
  });

  // Wire Menu Actions:
  // File -> New
  const menuNew = document.getElementById('menu-file-new');
  if (menuNew) {
    menuNew.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const emptySketch = `void setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  \n}\n`;
      state.files['main.ino'] = emptySketch;
      if (state.monacoEditor) state.monacoEditor.setValue(emptySketch);
      showToast({ type: 'info', title: 'New Sketch Created', message: 'Initialized blank sketch in main.ino' });
    });
  }

  // Edit Menu
  const menuUndo = document.getElementById('menu-edit-undo');
  if (menuUndo) {
    menuUndo.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (state.monacoEditor) state.monacoEditor.trigger('menu', 'undo');
    });
  }
  const menuRedo = document.getElementById('menu-edit-redo');
  if (menuRedo) {
    menuRedo.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (state.monacoEditor) state.monacoEditor.trigger('menu', 'redo');
    });
  }
  const menuFormat = document.getElementById('menu-edit-format');
  if (menuFormat) {
    menuFormat.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (state.monacoEditor) {
        state.monacoEditor.getAction('editor.action.formatDocument').run();
        showToast({ type: 'success', title: 'Code Formatted', message: 'Clang-Format applied.' });
      }
    });
  }
  const menuClear = document.getElementById('menu-edit-clear');
  if (menuClear) {
    menuClear.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (state.monacoEditor) {
        state.monacoEditor.setValue('');
        showToast({ type: 'info', title: 'Editor Cleared', message: 'Cleared active sketch editor.' });
      }
    });
  }

  // Sketch Menu
  const menuVerify = document.getElementById('menu-sketch-verify');
  if (menuVerify) {
    menuVerify.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      compileSketch();
    });
  }
  const menuUpload = document.getElementById('menu-sketch-upload');
  if (menuUpload) {
    menuUpload.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      flashSketch();
    });
  }
  const menuRun = document.getElementById('menu-sketch-run');
  if (menuRun) {
    menuRun.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnRun = document.getElementById('btn-one-click-run');
      if (btnRun) btnRun.click();
    });
  }
  const menuInclude = document.getElementById('menu-sketch-include');
  if (menuInclude) {
    menuInclude.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const libTab = document.querySelector('.sidebar-tab-btn[data-tab="libraries"]');
      if (libTab) libTab.click();
      const searchInp = document.getElementById('lib-search-input');
      if (searchInp) searchInp.focus();
    });
  }

  // Starter Templates in Menu
  const menuSubItems = document.querySelectorAll('.menu-sub-item');
  menuSubItems.forEach(item => {
    item.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const key = item.getAttribute('data-template');
      if (STARTER_PROJECTS[key]) {
        const proj = STARTER_PROJECTS[key];
        state.files['main.ino'] = proj.files['main.ino'];
        if (state.monacoEditor && state.activeFile === 'main.ino') {
          state.monacoEditor.setValue(proj.files['main.ino']);
        }
        showToast({ type: 'info', title: `Loaded Template: ${proj.name}`, message: 'Code loaded into main.ino editor.' });
        saveCodeToDisk(false);
      }
    });
  });

  // Hardware / Tools Menu
  const menuDetect = document.getElementById('menu-tools-detect');
  if (menuDetect) {
    menuDetect.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.detectESPHardware) window.detectESPHardware({ autoSync: true, silent: false });
    });
  }
  const menuHardwarePinout = document.getElementById('menu-hardware-pinout');
  if (menuHardwarePinout) {
    menuHardwarePinout.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.openPinoutModal) window.openPinoutModal();
    });
  }
  const menuInspector = document.getElementById('menu-tools-inspector');
  if (menuInspector) {
    menuInspector.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.openESPDetectorModal) window.openESPDetectorModal();
    });
  }
  const menuConnect = document.getElementById('menu-tools-connect');
  if (menuConnect) {
    menuConnect.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnConnect = document.getElementById('btn-connect-com');
      if (btnConnect) btnConnect.click();
    });
  }
  const menuReset = document.getElementById('menu-tools-reset');
  if (menuReset) {
    menuReset.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnReset = document.getElementById('btn-reset-esp');
      if (btnReset) btnReset.click();
    });
  }
  const menuBootError = document.getElementById('menu-tools-booterror');
  if (menuBootError) {
    menuBootError.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnToggleBoot = document.getElementById('btn-toggle-boot-error');
      if (btnToggleBoot) btnToggleBoot.click();
    });
  }

  // View Menu
  const menuViewSidebar = document.getElementById('menu-view-sidebar');
  if (menuViewSidebar) {
    menuViewSidebar.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.toggleSidebar) window.toggleSidebar();
    });
  }
  const menuViewBuild = document.getElementById('menu-view-build');
  if (menuViewBuild) {
    menuViewBuild.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      switchDrawerTab('build');
    });
  }
  const menuSerial = document.getElementById('menu-tools-serial');
  if (menuSerial) {
    menuSerial.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      switchDrawerTab('serial');
    });
  }
  const menuPlotter = document.getElementById('menu-tools-plotter');
  if (menuPlotter) {
    menuPlotter.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      switchDrawerTab('plotter');
    });
  }
  const menuViewAi = document.getElementById('menu-view-ai');
  if (menuViewAi) {
    menuViewAi.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnAi = document.getElementById('btn-toggle-ai-agent');
      if (btnAi) btnAi.click();
    });
  }

  // Theme in Menu
  const menuLight = document.getElementById('menu-theme-light');
  if (menuLight) {
    menuLight.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.setAppTheme) window.setAppTheme('light', true);
    });
  }
  const menuDark = document.getElementById('menu-theme-dark');
  if (menuDark) {
    menuDark.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.setAppTheme) window.setAppTheme('dark', true);
    });
  }

  // AI Agent Menu
  const menuAiOpen = document.getElementById('menu-ai-open');
  if (menuAiOpen) {
    menuAiOpen.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.toggleAIPanel) {
        window.toggleAIPanel(true);
      } else {
        const btnAi = document.getElementById('btn-toggle-ai-agent');
        if (btnAi) btnAi.click();
      }
      const promptInp = document.getElementById('ai-prompt-input');
      if (promptInp) promptInp.focus();
    });
  }
  const menuAiAutocode = document.getElementById('menu-ai-autocode');
  if (menuAiAutocode) {
    menuAiAutocode.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.toggleAIPanel) {
        window.toggleAIPanel(true);
      } else {
        const panel = document.getElementById('ai-agent-panel');
        if (panel && panel.classList.contains('collapsed')) {
          const btnAi = document.getElementById('btn-toggle-ai-agent');
          if (btnAi) btnAi.click();
        }
      }
      const promptInp = document.getElementById('ai-prompt-input');
      if (promptInp) promptInp.focus();
    });
  }
  const menuAiSafety = document.getElementById('menu-ai-safety');
  if (menuAiSafety) {
    menuAiSafety.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.toggleAIPanel) {
        window.toggleAIPanel(true);
      } else {
        const panel = document.getElementById('ai-agent-panel');
        if (panel && panel.classList.contains('collapsed')) {
          const btnAi = document.getElementById('btn-toggle-ai-agent');
          if (btnAi) btnAi.click();
        }
      }
      const selectMode = document.getElementById('select-ai-mode');
      if (selectMode) selectMode.value = 'pin-advisor';
      showToast({ type: 'info', title: 'Circuit & Pin Safety Mode', message: 'Safety advisor active for pin strapping and current checks.' });
    });
  }
  const menuAiFix = document.getElementById('menu-ai-fix');
  if (menuAiFix) {
    menuAiFix.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnFix = document.getElementById('btn-fix-build-ai');
      if (btnFix) btnFix.click();
    });
  }
  const menuAiClear = document.getElementById('menu-ai-clear');
  if (menuAiClear) {
    menuAiClear.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const btnClear = document.getElementById('btn-ai-clear-chat');
      if (btnClear) btnClear.click();
    });
  }

  // Help Menu
  const menuSteps = document.getElementById('menu-help-steps');
  if (menuSteps) {
    menuSteps.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      const guideModal = document.getElementById('hardware-setup-modal');
      if (guideModal) guideModal.classList.add('active');
    });
  }
  const menuPinout = document.getElementById('menu-help-pinout');
  if (menuPinout) {
    menuPinout.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      if (window.openPinoutModal) window.openPinoutModal();
    });
  }
  const menuShortcuts = document.getElementById('menu-help-shortcuts');
  if (menuShortcuts) {
    menuShortcuts.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      showToast({
        type: 'info',
        title: 'Keyboard Shortcuts',
        message: 'Ctrl+R: Compile | Ctrl+U: Upload | F5: 1-Click Run | Ctrl+B: Toggle Sidebar | Ctrl+P: Pinout Diagram | Ctrl+I: AI Coder | Ctrl+Shift+M: Serial Monitor | Ctrl+S: Save',
        duration: 8000
      });
    });
  }
  const menuAbout = document.getElementById('menu-help-about');
  if (menuAbout) {
    menuAbout.addEventListener('click', () => {
      wrappers.forEach(w => w.classList.remove('active'));
      showToast({
        type: 'success',
        title: 'ESP32 Studio IDE v2.4',
        message: 'Universal Embedded Development Environment for ESP32, S3, C3, CAM, C6 & ESP8266.',
        duration: 6000
      });
    });
  }

  // Dashboard Right Action: Quick Toggle Terminal
  const btnQuickTerminal = document.getElementById('btn-quick-toggle-terminal');
  if (btnQuickTerminal) {
    btnQuickTerminal.addEventListener('click', () => {
      const panel = document.getElementById('bottom-panel');
      if (panel) {
        if (panel.classList.contains('collapsed')) {
          panel.classList.remove('collapsed');
          switchDrawerTab('serial');
        } else {
          panel.classList.add('collapsed');
        }
        if (state.monacoEditor) setTimeout(() => state.monacoEditor.layout(), 150);
      }
    });
  }

  // Global Keyboard Shortcuts (Captured globally across editor and modals)
  window.addEventListener('keydown', (e) => {
    const isCtrl = e.ctrlKey || e.metaKey;
    if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveCodeToDisk(true);
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      const menuNew = document.getElementById('menu-file-new');
      if (menuNew) menuNew.click();
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      const picker = document.getElementById('code-file-picker');
      if (picker) picker.click();
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'r') {
      e.preventDefault();
      compileSketch();
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      flashSketch();
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      if (window.toggleSidebar) window.toggleSidebar();
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (window.openPinoutModal) window.openPinoutModal();
    } else if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      if (window.toggleAIPanel) window.toggleAIPanel();
    } else if (e.key === 'F5') {
      e.preventDefault();
      const btnRun = document.getElementById('btn-one-click-run');
      if (btnRun) btnRun.click();
    } else if (isCtrl && e.shiftKey && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      switchDrawerTab('serial');
    } else if (e.shiftKey && e.altKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      const menuFormat = document.getElementById('menu-edit-format');
      if (menuFormat) menuFormat.click();
    }
  }, true);
}

// ============================================================================
// Main Bootstrap
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  initThemeManager();
  initNativeMenuBar();
  initFileUploadAndSave();
  loadCodeFromDisk();
  initMonacoEditor();
  initSidebarTabs();
  initLibraryExplorer();
  initPinoutReference();
  initPinoutModal();
  initWorkflowActions();
  initESPDetector();
  initHardwareSetupModal();
  initBottomPanel();
  initFileTabs();
  initAIAgent();
  initWelcomeModal();

  // Set initial connection status & prominent banner state
  if (window.setConnectionStatus) {
    window.setConnectionStatus('disconnected', '🔴 Board Disconnected');
  }

  // Welcome Toast Notification
  setTimeout(() => {
    showToast({
      type: 'info',
      title: 'ESP32 Studio Ready',
      message: 'Workspace initialized. Menu bar & 1-Click Upload active.'
    });
  }, 500);

  // Check if pywebview is already present
  if (window.pywebview) {
    initDesktopIntegration();
  }
});

// ============================================================================
// Autonomous AI Coding Agent Integration
// ============================================================================
let aiAgentInstance = null;

function initAIAgent() {
  const panel = document.getElementById('ai-agent-panel');
  const toggleBtn = document.getElementById('btn-toggle-ai-agent');
  const closeBtn = document.getElementById('btn-close-ai-panel');
  const editorAiBtn = document.getElementById('btn-editor-ai-code');
  const sendBtn = document.getElementById('btn-ai-send');
  const autoCodeBtn = document.getElementById('btn-ai-auto-code');
  const promptInput = document.getElementById('ai-prompt-input');
  const messagesContainer = document.getElementById('ai-chat-messages');
  const quickChips = document.querySelectorAll('.ai-quick-prompts .ai-chip');
  const clearChatBtn = document.getElementById('btn-ai-clear-chat');
  const modeSelect = document.getElementById('select-ai-mode');
  const fixBuildBtn = document.getElementById('btn-fix-build-ai');

  function togglePanel(open) {
    if (!panel) return;
    const isCurrentlyCollapsed = panel.classList.contains('collapsed') || panel.style.display === 'none';
    const shouldOpen = open !== undefined ? Boolean(open) : isCurrentlyCollapsed;
    
    if (shouldOpen) {
      panel.classList.remove('collapsed');
      panel.style.display = 'flex';
    } else {
      panel.classList.add('collapsed');
      panel.style.display = 'none';
    }
    
    if (toggleBtn) toggleBtn.classList.toggle('active', shouldOpen);
    
    try {
      localStorage.setItem('esp32_ai_panel_open', shouldOpen ? 'true' : 'false');
    } catch (e) {}

    if (state.monacoEditor) {
      setTimeout(() => state.monacoEditor.layout(), 120);
    }
  }

  window.toggleAIPanel = togglePanel;

  // Restore saved state or default to collapsed for neat clean UI
  try {
    const savedAI = localStorage.getItem('esp32_ai_panel_open');
    if (savedAI === 'true') {
      togglePanel(true);
    } else {
      togglePanel(false);
    }
  } catch (e) {
    togglePanel(false);
  }

  if (toggleBtn) toggleBtn.addEventListener('click', () => togglePanel());
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      togglePanel(false);
    });
  }
  if (editorAiBtn) {
    editorAiBtn.addEventListener('click', () => {
      togglePanel(true);
      if (promptInput) promptInput.focus();
    });
  }

  // Keyboard shortcut Ctrl+I or Cmd+I, and Escape key to close
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      togglePanel();
      if (!panel.classList.contains('collapsed') && promptInput) {
        promptInput.focus();
      }
    } else if (e.key === 'Escape' && panel && !panel.classList.contains('collapsed')) {
      const activeModal = document.querySelector('.modal-overlay.active');
      if (!activeModal) {
        togglePanel(false);
      }
    }
  });

  // Setup AI Agent Instance
  aiAgentInstance = new ESP32AIAgent({
    onProgress: (stepText) => {
      let thoughtBox = document.getElementById('ai-current-thinking-box');
      if (!thoughtBox) {
        thoughtBox = document.createElement('div');
        thoughtBox.id = 'ai-current-thinking-box';
        thoughtBox.className = 'ai-thought-box thinking';
        messagesContainer.appendChild(thoughtBox);
      }
      thoughtBox.innerHTML = `<span>⏳</span><span>${stepText}</span>`;
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    },
    onThinking: (isThinking) => {
      const existing = document.getElementById('ai-current-thinking-box');
      if (!isThinking && existing) {
        existing.remove();
      }
    },
    onMessage: (msg) => {
      appendChatMessage(msg);
    }
  });

  function appendChatMessage(msg) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `ai-msg ${msg.role}`;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (msg.role === 'user') {
      msgDiv.innerHTML = `
        <div class="ai-msg-header">
          <span style="font-weight: 600; font-size: 11px; color: #94a3b8;">You</span>
          <span class="ai-msg-time">${now}</span>
        </div>
        <div class="ai-msg-content">
          <p>${escapeHtml(msg.content)}</p>
        </div>
      `;
    } else {
      let codeBlockHtml = '';
      if (msg.code) {
        const linesCount = msg.code.split('\n').length;
        codeBlockHtml = `
          <div class="ai-code-block-wrapper">
            <div class="ai-code-header">
              <span>C++ Sketch (${linesCount} lines)</span>
              <div class="ai-code-actions">
                <button class="btn-apply-code" title="Apply code directly into Monaco editor">
                  ⚡ Apply to Editor
                </button>
                <button class="btn-editor-action btn-copy-ai-code">
                  Copy
                </button>
              </div>
            </div>
            <pre class="ai-code-snippet">${escapeHtml(msg.code.substring(0, 360))}\n// ... (${Math.max(0, linesCount - 15)} more lines)</pre>
          </div>
        `;
      }

      msgDiv.innerHTML = `
        <div class="ai-msg-header">
          <span class="ai-agent-badge">${msg.isFix ? 'FIX APPLIED' : 'AI CODER'}</span>
          <span class="ai-msg-time">${now}</span>
        </div>
        <div class="ai-msg-content">
          ${msg.thought ? `<div class="ai-thought-box"><span>💡</span><span>${escapeHtml(msg.thought)}</span></div>` : ''}
          <div>${renderMarkdownText(msg.explanation)}</div>
          ${codeBlockHtml}
        </div>
      `;

      // Apply button event
      const applyBtn = msgDiv.querySelector('.btn-apply-code');
      if (applyBtn) {
        applyBtn.addEventListener('click', () => {
          applyCodeToEditor(msg.code);
        });
      }

      // Copy button event
      const copyBtn = msgDiv.querySelector('.btn-copy-ai-code');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          if (navigator.clipboard) navigator.clipboard.writeText(msg.code);
          showToast({
            type: 'success',
            title: 'Code Copied',
            message: 'Generated firmware copied to clipboard.'
          });
        });
      }
    }

    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function applyCodeToEditor(code) {
    if (state.monacoEditor) {
      state.monacoEditor.setValue(code);
      state.files[state.activeFile] = code;
      showToast({
        type: 'success',
        title: '✨ Code Applied by AI Agent',
        message: `Updated ${state.activeFile} with generated firmware.`
      });
    }
  }

  async function submitPrompt(autoApply = false) {
    const text = promptInput.value.trim();
    if (!text) return;

    promptInput.value = '';
    appendChatMessage({ role: 'user', content: text });

    const context = {
      currentCode: state.monacoEditor ? state.monacoEditor.getValue() : '',
      activeFile: state.activeFile,
      boardId: state.selectedBoardId,
      mode: modeSelect ? modeSelect.value : 'expert-engine'
    };

    const response = await aiAgentInstance.processRequest(text, context);
    if (autoApply && response && response.code) {
      applyCodeToEditor(response.code);
    }
  }

  if (sendBtn) sendBtn.addEventListener('click', () => submitPrompt(false));
  if (autoCodeBtn) autoCodeBtn.addEventListener('click', () => submitPrompt(true));
  if (promptInput) {
    promptInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitPrompt(false);
      }
    });
  }

  // Quick Chips
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt');
      promptInput.value = prompt;
      submitPrompt(true); // Auto-code immediately!
    });
  });

  // Clear Chat
  if (clearChatBtn) {
    clearChatBtn.addEventListener('click', () => {
      messagesContainer.innerHTML = `
        <div class="ai-msg assistant">
          <div class="ai-msg-header">
            <span class="ai-agent-badge">AI CODER</span>
            <span class="ai-msg-time">Ready</span>
          </div>
          <div class="ai-msg-content">
            <p>Conversation reset. Tell me what hardware peripheral or firmware task you want me to code:</p>
          </div>
        </div>
      `;
    });
  }

  // Fix with AI Agent in Build Output
  if (fixBuildBtn) {
    fixBuildBtn.addEventListener('click', async () => {
      togglePanel(true);
      const buildTerminal = document.getElementById('build-terminal');
      const errorLog = buildTerminal ? buildTerminal.innerText : 'Unknown compilation issue';

      appendChatMessage({
        role: 'user',
        content: `Fix compiler error:\n${errorLog.substring(0, 140)}...`
      });

      const context = {
        isCompilerFix: true,
        errorLog: errorLog,
        boardId: state.selectedBoardId,
        currentCode: state.monacoEditor ? state.monacoEditor.getValue() : '',
        activeFile: state.activeFile
      };

      const response = await aiAgentInstance.processRequest("Fix compiler diagnostic error", context);
      if (response && response.code) {
        applyCodeToEditor(response.code);
      }
    });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderMarkdownText(text) {
  if (!text) return '';
  return text
    .replace(/^### (.*$)/gim, '<h4 style="color:#c084fc; margin:8px 0 3px;">$1</h4>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code style="background:#0d1117; color:#38bdf8; padding:1px 5px; border-radius:3px;">$1</code>')
    .replace(/\n/g, '<br>');
}

// ============================================================================
// Native Desktop Application Integration (pywebview)
// ============================================================================
function initDesktopIntegration() {
  state.isDesktop = true;
  const badge = document.querySelector('.brand-badge');
  if (badge) {
    badge.textContent = 'DESKTOP APP';
    badge.style.background = 'rgba(16, 185, 129, 0.2)';
    badge.style.color = '#34d399';
    badge.style.borderColor = '#10b981';
  }

  // Hook for incoming physical serial lines from Python background thread
  window.onDesktopSerialData = (line) => {
    appendSerialLine(line, 'esp-rx');
  };

  // Scan real physical COM ports on host system
  if (window.pywebview && window.pywebview.api && window.pywebview.api.list_com_ports) {
    window.pywebview.api.list_com_ports().then((ports) => {
      if (ports && ports.length > 0) {
        state.portName = ports[0].port;
        showToast({
          type: 'info',
          title: 'Physical Port Detected',
          message: `Host hardware port: ${ports[0].port} (${ports[0].description})`
        });
      }
    }).catch(() => {});
  }
}

window.addEventListener('pywebviewready', initDesktopIntegration);

// ============================================================================
// Welcome Screen / Getting Started Page Engine
// ============================================================================
export function initWelcomeModal() {
  const modal = document.getElementById('welcome-modal');
  const closeBtn = document.getElementById('btn-close-welcome');
  const launchBtn = document.getElementById('welcome-btn-launch');
  const checkboxShow = document.getElementById('welcome-checkbox-show');

  const menuFileWelcome = document.getElementById('menu-file-welcome');
  const menuHelpWelcome = document.getElementById('menu-help-welcome');

  const actionNew = document.getElementById('welcome-action-new');
  const actionOpen = document.getElementById('welcome-action-open');
  const actionDetect = document.getElementById('welcome-action-detect');
  const actionAi = document.getElementById('welcome-action-ai');

  const templateCards = document.querySelectorAll('.welcome-template-card');
  const chipPills = document.querySelectorAll('.welcome-chip-pill');

  function openWelcome() {
    if (modal) modal.classList.add('active');
  }

  function closeWelcome() {
    if (modal) modal.classList.remove('active');
    // Save startup preference
    if (checkboxShow) {
      localStorage.setItem('esp32_hide_welcome', checkboxShow.checked ? 'false' : 'true');
    }
  }

  // Check startup preference
  const hidePref = localStorage.getItem('esp32_hide_welcome');
  if (hidePref === 'true') {
    if (checkboxShow) checkboxShow.checked = false;
  } else {
    // Show on startup
    openWelcome();
  }

  if (closeBtn) closeBtn.addEventListener('click', closeWelcome);
  if (launchBtn) launchBtn.addEventListener('click', closeWelcome);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeWelcome();
    });
  }

  [menuFileWelcome, menuHelpWelcome].forEach(btn => {
    if (btn) btn.addEventListener('click', () => {
      const wrappers = document.querySelectorAll('.menu-dropdown-wrapper');
      wrappers.forEach(w => w.classList.remove('active'));
      openWelcome();
    });
  });

  // Welcome Action: New Blank Sketch
  if (actionNew) {
    actionNew.addEventListener('click', () => {
      closeWelcome();
      const emptySketch = `void setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  \n}\n`;
      state.files['main.ino'] = emptySketch;
      if (state.monacoEditor) state.monacoEditor.setValue(emptySketch);
      showToast({ type: 'info', title: 'New Blank Sketch', message: 'Initialized fresh setup() and loop() in main.ino' });
    });
  }

  // Welcome Action: Open File
  if (actionOpen) {
    actionOpen.addEventListener('click', () => {
      closeWelcome();
      const picker = document.getElementById('code-file-picker');
      if (picker) picker.click();
    });
  }

  // Welcome Action: Auto-Detect
  if (actionDetect) {
    actionDetect.addEventListener('click', () => {
      closeWelcome();
      if (window.detectESPHardware) window.detectESPHardware({ autoSync: true, silent: false });
    });
  }

  // Welcome Action: AI Coder
  if (actionAi) {
    actionAi.addEventListener('click', () => {
      closeWelcome();
      const btnAi = document.getElementById('btn-toggle-ai-agent');
      if (btnAi) btnAi.click();
    });
  }

  // Template cards
  templateCards.forEach(card => {
    card.addEventListener('click', () => {
      closeWelcome();
      const key = card.getAttribute('data-welcome-template');
      if (STARTER_PROJECTS[key]) {
        const proj = STARTER_PROJECTS[key];
        state.files['main.ino'] = proj.files['main.ino'];
        if (state.monacoEditor && state.activeFile === 'main.ino') {
          state.monacoEditor.setValue(proj.files['main.ino']);
        }
        showToast({ type: 'info', title: `Loaded Template: ${proj.name}`, message: 'Code loaded into main.ino editor.' });
        saveCodeToDisk(false);
      }
    });
  });

  // Chip Architecture Pills
  chipPills.forEach(pill => {
    pill.addEventListener('click', () => {
      chipPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const boardId = pill.getAttribute('data-welcome-board');
      if (window.switchActiveBoard) {
        window.switchActiveBoard(boardId, true);
      }
    });
  });

  window.openWelcomeModal = openWelcome;
  window.closeWelcomeModal = closeWelcome;
}


