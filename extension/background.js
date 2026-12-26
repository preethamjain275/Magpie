const HOST = 'com.magpie.helper';
let port = null;
let retryDelay = 1000;
let reconnectTimer = null;

function connect() {
  if (port) return;
  try {
    port = chrome.runtime.connectNative(HOST);
  } catch (e) {
    scheduleReconnect();
    return;
  }
  port.onMessage.addListener(() => { retryDelay = 1000; });
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    port = null;
    scheduleReconnect();
  });
  try { port.postMessage({ type: 'ping' }); } catch (e) { /* host may be missing */ }
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    retryDelay = Math.min(retryDelay * 2, 30000);
    connect();
  }, retryDelay);
}

chrome.runtime.onInstalled.addListener(connect);
chrome.runtime.onStartup.addListener(connect);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'magpie-wake-helper') {
    connect();
    if (port) {
      try { port.postMessage({ type: 'ping' }); } catch (e) { /* ignore */ }
    }
    // Give the host a moment to start the HTTP helper.
    setTimeout(() => sendResponse({ ok: true }), 400);
    return true;
  }
  return false;
});

connect();
