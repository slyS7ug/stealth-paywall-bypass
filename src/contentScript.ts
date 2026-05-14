/**
 * StealthPaywallBypass: Optimized Heuristic Content Script
 */

const HEURISTIC_CONFIG = {
  highZIndex: 5000, // Increased for modern sites
  overlayKeywords: ['paywall', 'subscribe', 'gate', 'modal', 'overlay', 'banner', 'wall', 'upsell'],
  scrollLockClasses: ['overflow-hidden', 'noscroll', 'scroll-lock', 'tp-modal-open'],
};

/**
 * Efficiently restores scrollability to the page.
 */
function restoreScroll() {
  const elements = [document.body, document.documentElement];
  elements.forEach(el => {
    if (!el) return;
    el.style.setProperty('overflow', 'auto', 'important');
    el.style.setProperty('position', 'relative', 'important'); // Sometimes position: fixed locks scroll
    
    HEURISTIC_CONFIG.scrollLockClasses.forEach(cls => {
      if (el.classList.contains(cls)) {
        el.classList.remove(cls);
      }
    });
  });
}

/**
 * Identifies and neutralizes paywall elements using heuristics.
 */
function neutralizePaywall() {
  // Use a more targeted selector to find potential overlays
  // We look for high z-index elements or those with suspicious classes/ids
  const elements = document.querySelectorAll('div, section, aside, [role="dialog"]');
  let found = false;

  for (const el of elements) {
    const htmlEl = el as HTMLElement;
    const style = window.getComputedStyle(htmlEl);
    const zIndex = parseInt(style.zIndex);
    
    const isHighZ = !isNaN(zIndex) && zIndex >= HEURISTIC_CONFIG.highZIndex;
    const isFixed = style.position === 'fixed' || style.position === 'absolute';
    const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0.1;

    if ((isHighZ || isFixed) && isVisible) {
      const text = (htmlEl.id + htmlEl.className).toLowerCase();
      if (HEURISTIC_CONFIG.overlayKeywords.some(kw => text.includes(kw))) {
        htmlEl.style.setProperty('display', 'none', 'important');
        htmlEl.setAttribute('aria-hidden', 'true');
        found = true;
      }
    }
  }

  if (found) {
    restoreScroll();
  }

  // Domain-specific patches (WSJ/NYT often need specific unhiding)
  const host = window.location.hostname;
  if (host.includes('wsj.com')) {
    document.querySelectorAll('.wsj-snippet-body, .article-content, .article-body').forEach(el => {
      (el as HTMLElement).style.setProperty('display', 'block', 'important');
      (el as HTMLElement).style.setProperty('max-height', 'none', 'important');
      (el as HTMLElement).style.setProperty('opacity', '1', 'important');
    });
  } else if (host.includes('nytimes.com')) {
    document.querySelectorAll('#gateway-content, .css-mcm29f').forEach(el => {
      (el as HTMLElement).style.setProperty('display', 'none', 'important');
    });
  }
}

// Throttled execution to prevent performance hits during rapid DOM changes
let isPending = false;
function throttledNeutralize() {
  if (isPending) return;
  isPending = true;
  requestAnimationFrame(() => {
    neutralizePaywall();
    isPending = false;
  });
}

// Initialize observer
const observer = new MutationObserver((mutations) => {
  const hasAdditions = mutations.some(m => m.addedNodes.length > 0);
  if (hasAdditions) {
    throttledNeutralize();
  }
});

// Start neutralization process
if (document.body) {
  throttledNeutralize();
  observer.observe(document.body, { childList: true, subtree: true });
} else {
  // If body isn't ready, wait for it
  const bodyObserver = new MutationObserver(() => {
    if (document.body) {
      throttledNeutralize();
      observer.observe(document.body, { childList: true, subtree: true });
      bodyObserver.disconnect();
    }
  });
  bodyObserver.observe(document.documentElement, { childList: true });
}

// Listen for forced triggers (e.g. from popup)
chrome.runtime.onMessage.addListener((request) => {
  if (request.msg === 'force_neutralize') {
    neutralizePaywall();
    restoreScroll();
  }
});

console.log('[StealthBypass] Optimized heuristic engine active.');
