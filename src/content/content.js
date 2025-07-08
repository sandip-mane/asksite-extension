console.log('AskSite content script loaded');

const extractPageContent = () => {
  const elementsToRemove = document.querySelectorAll('script, style, nav, footer, header, aside, .nav, .footer, .header, .sidebar');
  elementsToRemove.forEach(el => el.remove());

  const mainContent = document.querySelector('main, .main, .content, article, .article') || document.body;
  return {
    title: document.title,
    url: window.location.href,
    content: mainContent.textContent.replace(/\s+/g, ' ').trim()
  };
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractContent') {
    const content = extractPageContent();
    sendResponse(content);
  }
});