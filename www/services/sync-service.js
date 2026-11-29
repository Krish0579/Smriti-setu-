/**
 * SmritiSetu — Offline Queue & Sync Service (sync-service.js)
 * -------------------------------------------------------------
 * Ensures 100% uninterrupted offline operation for rural clinics
 * and remote homes in the North Eastern Region.
 *
 * Automatically queues telemetry and logs locally. Flushes
 * seamlessly to the local clinic or cloud backend when connectivity
 * is detected, without disrupting the elder user.
 */
(function (global) {
  "use strict";

  var isSyncing = false;
  var lastSyncTime = null;

  function isOnline() {
    return typeof navigator !== "undefined" && typeof navigator.onLine === "boolean" ? navigator.onLine : true;
  }

  function notifyStatusChange() {
    if (typeof window !== "undefined") {
      var event = new CustomEvent("smriti_sync_change", {
        detail: SmritiSync.getStatus()
      });
      window.dispatchEvent(event);
    }
  }

  var SmritiSync = {
    isOnline: isOnline,

    getStatus: function () {
      var queue = global.SmritiStorage ? global.SmritiStorage.getSyncQueue() : [];
      return {
        online: isOnline(),
        queueLength: queue.length,
        isSyncing: isSyncing,
        lastSyncTime: lastSyncTime || (localStorage.getItem("smriti_last_sync_time") || "Just now (Offline local)"),
        storageEstimatedKB: Math.round((JSON.stringify(localStorage || {}).length * 2) / 1024)
      };
    },

    flushQueue: function (onSuccess, onError) {
      if (!isOnline()) {
        if (onError) onError(new Error("Device is offline. Changes kept safely on device."));
        notifyStatusChange();
        return;
      }

      var queue = global.SmritiStorage ? global.SmritiStorage.getSyncQueue() : [];
      if (queue.length === 0) {
        if (onSuccess) onSuccess({ syncedCount: 0 });
        notifyStatusChange();
        return;
      }

      isSyncing = true;
      notifyStatusChange();

      var payload = {
        records: queue.map(function (item) { return item.payload; }),
        synced_at: new Date().toISOString()
      };

      fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (result) {
          isSyncing = false;
          lastSyncTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          try {
            localStorage.setItem("smriti_last_sync_time", lastSyncTime);
          } catch (e) {}

          var ids = queue.map(function (item) { return item.id; });
          if (global.SmritiStorage) {
            global.SmritiStorage.removeFromSyncQueue(ids);
          }

          notifyStatusChange();
          if (onSuccess) onSuccess(result);
        })
        .catch(function (err) {
          isSyncing = false;
          console.log("[SmritiSync] Sync deferred, server unreachable. Remaining offline.", err);
          notifyStatusChange();
          if (onError) onError(err);
        });
    },

    initAutoSync: function () {
      if (typeof window === "undefined") return;

      window.addEventListener("online", function () {
        console.log("[SmritiSync] Device came online. Attempting flush...");
        SmritiSync.flushQueue();
      });

      window.addEventListener("offline", function () {
        console.log("[SmritiSync] Device went offline.");
        notifyStatusChange();
      });

      // Periodic check every 60s
      setInterval(function () {
        if (isOnline()) {
          SmritiSync.flushQueue();
        }
      }, 60000);
    }
  };

  SmritiSync.initAutoSync();
  global.SmritiSync = SmritiSync;
})(typeof window !== "undefined" ? window : globalThis);