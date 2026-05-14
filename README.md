# Stealth Paywall Bypass

A high-performance, heuristic-based Chrome extension designed to neutralize paywalls and restore content usability across major news sites.

## Key Features

- **Heuristic Neutralization**: Dynamically identifies and removes overlay elements (modals, banners, gates) based on DOM patterns, z-index, and keywords.
- **Stealth Header Injection**: Uses `declarativeNetRequest` (MV3) to emulate crawler traffic (Googlebot/Bingbot) for bypassing server-side gates.
- **Scroll Restoration**: Automatically identifies and fixes scroll-locking mechanisms.
- **Isolate Content**: A "Clean View" feature that extracts the main article content and strips away distractions.
- **Low Overhead**: Optimized with throttled DOM observers and efficient header rules.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4
- **Bundler**: Vite
- **Platform**: Chrome Extension Manifest V3

## Installation

1. Clone the repository.
2. Run `npm install`.
3. Build the project: `npm run build`.
4. Open Chrome and navigate to `chrome://extensions/`.
5. Enable "Developer mode".
6. Click "Load unpacked" and select the `dist` folder.

## Development

- `npm run dev`: Start Vite development server (for UI work).
- `npm run build`: Generate production-ready files in the `dist` folder.

---
*Proprietary Stealth Bypass v1.0.0*
