chrome.runtime.onInstalled.addListener(() => {
  console.log('AskSite extension installed');
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    console.log('Tab updated:', tab.url);
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkApiKey') {
    chrome.storage.sync.get(['apiKey'], (result) => {
      sendResponse({ hasApiKey: !!result.apiKey });
    });
    return true;
  }
});