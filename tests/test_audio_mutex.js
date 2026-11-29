import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Mock browser globals
globalThis.window = globalThis;
globalThis.document = {
  getElementById: (id) => null,
  createElement: (tag) => ({
    style: {},
    classList: { add: () => {}, remove: () => {} },
    appendChild: () => {},
    addEventListener: () => {},
    setAttribute: () => {},
    querySelector: () => ({ addEventListener: () => {} })
  }),
  body: { appendChild: () => {} }
};
globalThis.speechSynthesis = {
  cancel: () => { globalThis.speechSynthesis.canceled = true; },
  canceled: false
};

// Load audio-mutex.js
const code = fs.readFileSync(path.join(__dirname, "../www/services/audio-mutex.js"), "utf8");
new Function(code)();

assert(globalThis.SmritiAudioMutex, "SmritiAudioMutex should be defined on global");

// Test 1: acquire token increments
const token1 = globalThis.SmritiAudioMutex.acquire("tts-1");
assert.strictEqual(typeof token1, "number");
assert.strictEqual(globalThis.speechSynthesis.canceled, true, "SpeechSynthesis should be canceled on acquire");

// Test 2: newer token supersedes older
const token2 = globalThis.SmritiAudioMutex.acquire("tts-2");
assert(token2 > token1, "New token must be greater than previous token");
assert.strictEqual(globalThis.SmritiAudioMutex.isActive(token1), false, "Token 1 should be inactive");
assert.strictEqual(globalThis.SmritiAudioMutex.isActive(token2), true, "Token 2 should be active");

// Test 3: silenceAll cancels everything and marks inactive
globalThis.SmritiAudioMutex.silenceAll();
assert.strictEqual(globalThis.SmritiAudioMutex.isActive(token2), false, "Token 2 should be inactive after silenceAll");

console.log("✔ SmritiAudioMutex tests passed successfully!");
