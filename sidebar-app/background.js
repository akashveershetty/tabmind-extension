// TabMind Background Service Worker

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Initialize side panel behavior
chrome.runtime.onInstalled.addListener(() => {
  console.log('TabMind extension installed!');
});

// Optional: Listen for tab updates to potentially auto-categorize
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Future: Auto-categorize tabs when they load
    console.log('Tab updated:', tab.title);
  }
});




