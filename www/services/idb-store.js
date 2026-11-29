/**
 * SmritiSetu — IndexedDB Persistence Service (idb-store.js)
 * ---------------------------------------------------------
 * Robust, asynchronous client-side database layer (smritisetu-v9).
 * Stores telemetry, memory book, gamification, and profiles with
 * write-through localStorage compatibility and AES-GCM backup/restore.
 */
(function (global) {
  "use strict";

  var DB_NAME = "smritisetu-v9";
  var DB_VERSION = 1;
  var STORES = ["app_state", "telemetry", "memory_book", "gamification", "profiles"];

  var dbInstance = null;
  var isReady = false;
  var readyCallbacks = [];

  function getIDB() {
    return (
      (typeof window !== "undefined" &&
        (window.indexedDB || window.mozIndexedDB || window.webkitIndexedDB || window.msIndexedDB)) ||
      null
    );
  }

  function getSubtleCrypto() {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      return window.crypto.subtle;
    }
    return null;
  }

  function initDB(onSuccess, onError) {
    var idb = getIDB();
    if (!idb) {
      console.warn("[SmritiIDB] IndexedDB not available, using fallback.");
      isReady = true;
      if (onSuccess) onSuccess(null);
      return;
    }

    try {
      var request = idb.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function (event) {
        var db = event.target.result;
        STORES.forEach(function (storeName) {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: "id" });
          }
        });
      };

      request.onsuccess = function (event) {
        dbInstance = event.target.result;
        isReady = true;
        autoMigrateFromLocalStorage(function () {
          readyCallbacks.forEach(function (cb) {
            try { cb(dbInstance); } catch (e) {}
          });
          readyCallbacks = [];
          if (onSuccess) onSuccess(dbInstance);
        });
      };

      request.onerror = function (event) {
        console.warn("[SmritiIDB] Database open error:", event.target.error);
        isReady = true;
        if (onError) onError(event.target.error);
      };
    } catch (err) {
      console.warn("[SmritiIDB] Exception opening IndexedDB:", err);
      isReady = true;
      if (onError) onError(err);
    }
  }

  function autoMigrateFromLocalStorage(callback) {
    if (typeof localStorage === "undefined" || !dbInstance) {
      if (callback) callback();
      return;
    }

    try {
      var migrationMarker = localStorage.getItem("smriti_idb_migrated_v9");
      if (migrationMarker === "true") {
        if (callback) callback();
        return;
      }

      var tx = dbInstance.transaction(STORES, "readwrite");

      // 1. App State
      var settings = localStorage.getItem("smriti_settings");
      if (settings) tx.objectStore("app_state").put({ id: "settings", data: JSON.parse(settings) });

      var activeAccount = localStorage.getItem("smriti_active_account_id");
      if (activeAccount) tx.objectStore("app_state").put({ id: "active_account_id", data: activeAccount });

      // 2. Profiles
      var profile = localStorage.getItem("smriti_profile");
      if (profile) tx.objectStore("profiles").put({ id: "profile", data: JSON.parse(profile) });

      var accounts = localStorage.getItem("smriti_accounts");
      if (accounts) tx.objectStore("profiles").put({ id: "accounts", data: JSON.parse(accounts) });

      // 3. Gamification
      var gamification = localStorage.getItem("smriti_gamification");
      if (gamification) tx.objectStore("gamification").put({ id: "gamification", data: JSON.parse(gamification) });

      // 4. Memory Book
      var memoryBook = localStorage.getItem("smriti_memory_book");
      if (memoryBook) tx.objectStore("memory_book").put({ id: "memory_book", data: JSON.parse(memoryBook) });

      // 5. Telemetry
      var telemetry = localStorage.getItem("smriti_telemetry_history");
      if (telemetry) tx.objectStore("telemetry").put({ id: "telemetry_history", data: JSON.parse(telemetry) });

      tx.oncomplete = function () {
        try {
          localStorage.setItem("smriti_idb_migrated_v9", "true");
        } catch (e) {}
        if (callback) callback();
      };

      tx.onerror = function () {
        if (callback) callback();
      };
    } catch (e) {
      console.warn("[SmritiIDB] Auto-migration skipped:", e);
      if (callback) callback();
    }
  }

  function whenReady(fn) {
    if (isReady && dbInstance) {
      fn(dbInstance);
    } else {
      readyCallbacks.push(fn);
    }
  }

  var SmritiIDB = {
    init: function (cb) {
      initDB(cb, cb);
    },

    isSupported: function () {
      return !!getIDB();
    },

    set: function (storeName, id, data, callback) {
      if (!STORES.includes(storeName)) {
        if (callback) callback(new Error("Invalid store: " + storeName));
        return;
      }

      whenReady(function (db) {
        if (!db) {
          if (callback) callback(null);
          return;
        }
        try {
          var tx = db.transaction(storeName, "readwrite");
          var store = tx.objectStore(storeName);
          store.put({ id: id, data: data, updatedAt: Date.now() });
          tx.oncomplete = function () { if (callback) callback(null); };
          tx.onerror = function (e) { if (callback) callback(e.target.error); };
        } catch (e) {
          if (callback) callback(e);
        }
      });
    },

    get: function (storeName, id, callback) {
      if (!STORES.includes(storeName)) {
        if (callback) callback(new Error("Invalid store: " + storeName), null);
        return;
      }

      whenReady(function (db) {
        if (!db) {
          if (callback) callback(null, null);
          return;
        }
        try {
          var tx = db.transaction(storeName, "readonly");
          var store = tx.objectStore(storeName);
          var req = store.get(id);
          req.onsuccess = function () {
            callback(null, req.result ? req.result.data : null);
          };
          req.onerror = function (e) {
            callback(e.target.error, null);
          };
        } catch (e) {
          callback(e, null);
        }
      });
    },

    del: function (storeName, id, callback) {
      if (!STORES.includes(storeName)) {
        if (callback) callback(new Error("Invalid store: " + storeName));
        return;
      }

      whenReady(function (db) {
        if (!db) {
          if (callback) callback(null);
          return;
        }
        try {
          var tx = db.transaction(storeName, "readwrite");
          var store = tx.objectStore(storeName);
          var req = store.delete(id);
          req.onsuccess = function () {
            if (callback) callback(null);
          };
          req.onerror = function (e) {
            if (callback) callback(e.target.error);
          };
        } catch (e) {
          if (callback) callback(e);
        }
      });
    },

    getAll: function (storeName, callback) {
      if (!STORES.includes(storeName)) {
        if (callback) callback(new Error("Invalid store: " + storeName), []);
        return;
      }

      whenReady(function (db) {
        if (!db) {
          if (callback) callback(null, []);
          return;
        }
        try {
          var tx = db.transaction(storeName, "readonly");
          var store = tx.objectStore(storeName);
          var req = store.getAll();
          req.onsuccess = function () {
            callback(null, req.result || []);
          };
          req.onerror = function (e) {
            callback(e.target.error, []);
          };
        } catch (e) {
          callback(e, []);
        }
      });
    },

    // Web Crypto AES-GCM Encrypted Backup Export
    exportEncryptedBackup: function (passphrase, callback) {
      var subtle = getSubtleCrypto();
      if (!subtle) {
        callback(new Error("Web Crypto API not available for secure backup encryption"));
        return;
      }

      whenReady(function (db) {
        if (!db) {
          callback(new Error("Database not ready"));
          return;
        }

        var backupData = { timestamp: Date.now(), version: "9.0.0", stores: {} };
        var completed = 0;

        STORES.forEach(function (storeName) {
          var tx = db.transaction(storeName, "readonly");
          var req = tx.objectStore(storeName).getAll();
          req.onsuccess = function () {
            backupData.stores[storeName] = req.result || [];
            completed++;
            if (completed === STORES.length) {
              encryptPayload(JSON.stringify(backupData), passphrase, callback);
            }
          };
          req.onerror = function () {
            backupData.stores[storeName] = [];
            completed++;
            if (completed === STORES.length) {
              encryptPayload(JSON.stringify(backupData), passphrase, callback);
            }
          };
        });
      });
    },

    // Web Crypto AES-GCM Encrypted Backup Restore
    importEncryptedBackup: function (encryptedPayload, passphrase, callback) {
      var subtle = getSubtleCrypto();
      if (!subtle) {
        callback(new Error("Web Crypto API not available for secure backup decryption"));
        return;
      }

      decryptPayload(encryptedPayload, passphrase, function (err, jsonStr) {
        if (err) {
          callback(err);
          return;
        }

        try {
          var parsed = JSON.parse(jsonStr);
          if (!parsed.stores) {
            callback(new Error("Invalid backup format"));
            return;
          }

          whenReady(function (db) {
            if (!db) {
              callback(new Error("Database not ready"));
              return;
            }

            var tx = db.transaction(STORES, "readwrite");
            Object.keys(parsed.stores).forEach(function (sName) {
              if (STORES.includes(sName)) {
                var st = tx.objectStore(sName);
                st.clear();
                (parsed.stores[sName] || []).forEach(function (item) {
                  st.put(item);
                });
              }
            });

            tx.oncomplete = function () {
              callback(null, { restoredAt: Date.now(), storeCount: Object.keys(parsed.stores).length });
            };
            tx.onerror = function (e) {
              callback(e.target.error);
            };
          });
        } catch (e) {
          callback(new Error("Failed to parse decrypted backup: " + e.message));
        }
      });
    }
  };

  // Helper: Derive AES-GCM Key from Passphrase
  function deriveKey(passphrase, salt, callback) {
    var subtle = getSubtleCrypto();
    var enc = new TextEncoder();
    subtle.importKey("raw", enc.encode(passphrase), { name: "PBKDF2" }, false, ["deriveKey"])
      .then(function (baseKey) {
        return subtle.deriveKey(
          {
            name: "PBKDF2",
            salt: salt,
            iterations: 100000,
            hash: "SHA-256"
          },
          baseKey,
          { name: "AES-GCM", length: 256 },
          false,
          ["encrypt", "decrypt"]
        );
      })
      .then(function (key) {
        callback(null, key);
      })
      .catch(function (err) {
        callback(err, null);
      });
  }

  function encryptPayload(plainText, passphrase, callback) {
    var subtle = getSubtleCrypto();
    var enc = new TextEncoder();
    var salt = (window.crypto && window.crypto.getRandomValues) ? window.crypto.getRandomValues(new Uint8Array(16)) : new Uint8Array(16);
    var iv = (window.crypto && window.crypto.getRandomValues) ? window.crypto.getRandomValues(new Uint8Array(12)) : new Uint8Array(12);

    deriveKey(passphrase, salt, function (err, key) {
      if (err) { callback(err); return; }
      subtle.encrypt({ name: "AES-GCM", iv: iv }, key, enc.encode(plainText))
        .then(function (cipherBuffer) {
          var cipherBytes = new Uint8Array(cipherBuffer);
          var packed = {
            salt: Array.from(salt),
            iv: Array.from(iv),
            cipher: Array.from(cipherBytes)
          };
          callback(null, JSON.stringify(packed));
        })
        .catch(function (e) {
          callback(e);
        });
    });
  }

  function decryptPayload(packedJsonStr, passphrase, callback) {
    var subtle = getSubtleCrypto();
    try {
      var packed = typeof packedJsonStr === "string" ? JSON.parse(packedJsonStr) : packedJsonStr;
      if (!packed.salt || !packed.iv || !packed.cipher) {
        callback(new Error("Malformed encrypted payload envelope"));
        return;
      }
      var salt = new Uint8Array(packed.salt);
      var iv = new Uint8Array(packed.iv);
      var cipher = new Uint8Array(packed.cipher);

      deriveKey(passphrase, salt, function (err, key) {
        if (err) { callback(err); return; }
        subtle.decrypt({ name: "AES-GCM", iv: iv }, key, cipher)
          .then(function (decryptedBuffer) {
            var dec = new TextDecoder();
            callback(null, dec.decode(decryptedBuffer));
          })
          .catch(function (e) {
            callback(new Error("Decryption failed: incorrect passphrase or corrupted data"));
          });
      });
    } catch (e) {
      callback(e);
    }
  }

  // Auto-initialize on window load
  if (typeof window !== "undefined") {
    SmritiIDB.init();
  }

  global.SmritiIDB = SmritiIDB;
})(typeof window !== "undefined" ? window : globalThis);
