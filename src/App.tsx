import { useState, useEffect } from 'react'

function App() {
  const [enabled, setEnabled] = useState(true)
  const [stealthLevel, setStealthLevel] = useState('High')

  useEffect(() => {
    // Load settings from storage
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['enabled', 'stealthLevel'], (result: { [key: string]: any }) => {
        if (result.enabled !== undefined) setEnabled(result.enabled)
        if (result.stealthLevel !== undefined) setStealthLevel(result.stealthLevel)
      })
    }
  }, [])

  const toggleBypass = () => {
    const newState = !enabled
    setEnabled(newState)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ enabled: newState })
    }
  }

  return (
    <div className="w-80 p-4 bg-slate-900 text-white min-h-[400px] flex flex-col shadow-2xl">
      <header className="flex items-center justify-between mb-6 border-b border-slate-700 pb-3">
        <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          StealthBypass
        </h1>
        <div className={`h-3 w-3 rounded-full ${enabled ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`} />
      </header>

      <main className="flex-1 space-y-6">
        <section className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Bypass Active</span>
            <button
              onClick={toggleBypass}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                enabled ? 'bg-cyan-600' : 'bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Stealth Configuration</h2>
          <div className="grid grid-cols-3 gap-2">
            {['Low', 'Med', 'High'].map((level) => (
              <button
                key={level}
                onClick={() => {
                  setStealthLevel(level)
                  if (typeof chrome !== 'undefined' && chrome.storage) {
                    chrome.storage.local.set({ stealthLevel: level })
                  }
                }}
                className={`py-2 text-xs rounded-lg border transition-all ${
                  stealthLevel === level
                    ? 'bg-cyan-600 border-cyan-400 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </section>

        <section className="text-xs text-slate-500 italic p-3 bg-slate-800/50 rounded-lg">
          <p>Heuristic engine is monitoring DOM patterns for dynamic neutralization.</p>
        </section>

        <button
          onClick={() => {
            if (typeof chrome !== 'undefined' && chrome.tabs) {
              chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]?.id) {
                  chrome.scripting.executeScript({
                    target: { tabId: tabs[0].id },
                    func: () => {
                      // This function runs in the tab context
                      const article = document.querySelector('article') || document.querySelector('main');
                      if (article) {
                        document.body.innerHTML = '';
                        document.body.appendChild(article);
                        document.body.style.background = '#fff';
                        document.body.style.color = '#000';
                        document.body.style.padding = '2rem';
                        document.body.style.maxWidth = '800px';
                        document.body.style.margin = '0 auto';
                        article.style.display = 'block';
                      } else {
                        alert('No clear article content found to isolate.');
                      }
                    }
                  });
                }
              });
            } else {
              alert('Chrome Extension APIs not available.');
            }
          }}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-bold text-sm hover:from-blue-500 hover:to-cyan-500 transition-all shadow-lg active:scale-95"
        >
          Isolate Content (Clean View)
        </button>
      </main>

      <footer className="mt-6 pt-3 border-t border-slate-700 text-center text-[10px] text-slate-500">
        Proprietary Stealth Bypass v1.0.0
      </footer>
    </div>
  )
}

export default App
