/**
 * StealthPaywallBypass: Background Service Worker
 */

const STEALTH_AGENTS = {
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
};

/**
 * Configures declarativeNetRequest rules for header modification.
 */
async function initializeStealthRules() {
  const rules: chrome.declarativeNetRequest.Rule[] = [
    {
      id: 1,
      priority: 1,
      action: {
        type: chrome.declarativeNetRequest.RuleActionType.MODIFY_HEADERS,
        requestHeaders: [
          { header: "User-Agent", operation: chrome.declarativeNetRequest.HeaderOperation.SET, value: STEALTH_AGENTS.googlebot },
          { header: "X-Forwarded-For", operation: chrome.declarativeNetRequest.HeaderOperation.SET, value: "66.249.66.1" }
        ]
      },
      condition: {
        urlFilter: "||nytimes.com",
        resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME, chrome.declarativeNetRequest.ResourceType.XMLHTTPREQUEST]
      }
    },
    {
      id: 2,
      priority: 1,
      action: {
        type: chrome.declarativeNetRequest.RuleActionType.MODIFY_HEADERS,
        requestHeaders: [
          { header: "User-Agent", operation: chrome.declarativeNetRequest.HeaderOperation.SET, value: STEALTH_AGENTS.googlebot },
          { header: "Referer", operation: chrome.declarativeNetRequest.HeaderOperation.SET, value: "https://www.google.com/" }
        ]
      },
      condition: {
        urlFilter: "||wsj.com",
        resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME, chrome.declarativeNetRequest.ResourceType.XMLHTTPREQUEST]
      }
    },
    {
      id: 3,
      priority: 1,
      action: {
        type: chrome.declarativeNetRequest.RuleActionType.MODIFY_HEADERS,
        requestHeaders: [
          { header: "User-Agent", operation: chrome.declarativeNetRequest.HeaderOperation.SET, value: STEALTH_AGENTS.googlebot }
        ]
      },
      condition: {
        urlFilter: "||bloomberg.com",
        resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
      }
    }
  ];

  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const existingIds = existingRules.map(r => r.id);

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existingIds,
    addRules: rules
  });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('[StealthBypass] Extension initialized.');
  initializeStealthRules();
});

// Periodic rule refresh or on browser startup
chrome.runtime.onStartup.addListener(initializeStealthRules);

// Notify content scripts when navigation completes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url?.startsWith('http')) {
    chrome.tabs.sendMessage(tabId, { msg: 'force_neutralize' }).catch(() => {
      // Quietly fail for internal/unsupported pages
    });
  }
});
