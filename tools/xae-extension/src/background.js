/* background.js - minimal Manifest V3 service worker for XAE Lossless Capture & Converter.
   Never touches the clipboard (clipboard writes happen only in the popup, inside a user gesture)
   and no persistent global state (service workers are stopped and restarted by Chrome). */
"use strict";
chrome.runtime.onInstalled.addListener(function () {
  // Nothing to set up: the owner name is stored by the popup in chrome.storage.local when saved.
});
