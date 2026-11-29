import assert from "node:assert";
import { SmritiPranayamaSanctuary } from "../www/components/pranayama-sanctuary.js";

// Mock browser globals
globalThis.window = globalThis;
globalThis.document = {
  getElementById: (id) => null,
  querySelector: (sel) => null,
  querySelectorAll: (sel) => [],
  createElement: (tag) => ({
    id: "",
    className: "",
    style: {},
    innerHTML: "",
    setAttribute: () => {},
    querySelector: () => ({ addEventListener: () => {} }),
    querySelectorAll: () => [],
    addEventListener: () => {}
  }),
  body: {
    appendChild: () => {}
  }
};

try {
  Object.defineProperty(globalThis.navigator, "vibrate", {
    value: (pattern) => true,
    configurable: true
  });
} catch (e) {}

const sanctuary = new SmritiPranayamaSanctuary();
assert.strictEqual(sanctuary.isOpen, false, "Sanctuary should initially be closed");
assert.strictEqual(sanctuary.phase, "idle", "Sanctuary initial phase should be idle");

// Test open
sanctuary.open();
assert.strictEqual(sanctuary.isOpen, true, "Sanctuary should be open after open()");
assert.strictEqual(sanctuary.phase, "inhale", "First phase should be inhale");

// Test close
sanctuary.close();
assert.strictEqual(sanctuary.isOpen, false, "Sanctuary should be closed after close()");
assert.strictEqual(sanctuary.phase, "idle", "Phase should reset to idle");

console.log("✔ Lotus Pranayama Sanctuary tests passed successfully!");
