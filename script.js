(function () {
  // === 1. SETUP & UTILS ===
  let vscode;
  try {
    vscode = acquireVsCodeApi();
  } catch (e) {
    console.warn('Markdown Pro Styler: VS Code API not available');
  }

  const STORAGE_KEY = 'vscode-md-pro-styler-settings';
  let creationTimeout;

  const FONTS = [
    'Ubuntu Mono', 'Inter', 'Ebrima', 'Trebuchet MS', 'Monokai', 'JetBrains Mono',
    'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'Georgia', 'Times New Roman',
    'Verdana', 'Open Sans', 'Consolas', 'Fira Code', 'Courier New', 'SF Mono', 'Monaco'
  ];

const FISH_CONTENT_HTML = `
    <h1>Header 1</h1>
    <h2>Header 2</h2>
    <h3>Header 3</h3>
    <h4>Header 4</h4>
    <h5>Header 5</h5>
    <h6>Header 6</h6>
    <p>Default text</p>
    <p><strong>Bold text</strong></p>
    <p><em>Italic text</em></p>
    <p><s>Strikethrough text</s></p>
    <hr>
    <h2><code>example 1: to-do list</code></h2>
    <h3>Tuesday, 11:30</h3>
    <h1>To Do for E-Commerce Core API (v2.4)</h1>
    <h3></h3>
    <h4>🔴 ASAP / Blockers (URGENT !!):</h4>
    <ul class="contains-task-list">
      <li class="task-list-item"><input type="checkbox" disabled> <strong>Fix 500s on /checkout</strong>
        <ul class="contains-task-list">
          <li class="task-list-item"><input type="checkbox" disabled> check <strong><em>Sentry</em></strong>, seeing NPEs (NullPointerExceptions) in address validation again</li>
          <li class="task-list-item"><input type="checkbox" disabled> quick patch</li>
          <li class="task-list-item"><input type="checkbox" checked disabled> Ping Frontend team, tell em to stop sending null in zip_code</li>
        </ul>
      </li>
      <li class="task-list-item"><input type="checkbox" checked disabled> <strong>Bounce Celery workers on Prod</strong>
        <ul class="contains-task-list">
          <li class="task-list-item"><input type="checkbox" checked disabled> mem leak again. Heavy PDFs are generating and not getting cleaned up<br>
          <code>*Note*</code>: Need to run a profiler on this eventually, but just restart them for now</li>
        </ul>
      </li>
    </ul>
    <hr>
    <h4>🟡 Features (Current Sprint):</h4>
    <ul class="contains-task-list">
      <li class="task-list-item"><input type="checkbox" disabled> <strong>New Payment Integration (stripe update)</strong>
        <ul class="contains-task-list">
          <li class="task-list-item"><input type="checkbox" checked disabled> Read API docs (looks standard, webhooks are straightforward)</li>
          <li class="task-list-item"><input type="checkbox" disabled> Write Pydantic models for incoming webhooks</li>
          <li class="task-list-item"><input type="checkbox" checked disabled> Handle idempotency (ensure we don't charge twice if the hook fires double).
            <ul class="contains-task-list">
              <li class="task-list-item"><input type="checkbox" disabled> <strong>TESTS</strong>: 🙏🏻🙏🏻
                <ul class="contains-task-list">
                  <li class="task-list-item"><input type="checkbox" disabled> Unit tests for parsing logic</li>
                  <li class="task-list-item"><input type="checkbox" disabled> <s>Mock Stripe so we aren't hitting external APIs in CI</s></li>
                </ul>
              </li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
    <hr>
    <h4>🟡 Cart Service Refactoring:</h4>
    <ul class="contains-task-list">
      <li class="task-list-item"><input type="checkbox" disabled> Deprecate the old CartManager class (that 2,000-line "God Object")</li>
      <li class="task-list-item"><input type="checkbox" disabled> Decouple the logic:
        <ul class="contains-task-list">
          <li class="task-list-item"><input type="checkbox" checked disabled> Discount calculation (extract to a separate service/module).</li>
          <li class="task-list-item"><input type="checkbox" disabled> Stock validation (make this an <strong><em>async call</em></strong>).</li>
        </ul>
      </li>
    </ul>
    <hr>
    <h4>🟢 <s>Backlog</s>:</h4>
    <ul class="contains-task-list">
      <li class="task-list-item"><input type="checkbox" checked disabled> Bump to Python 3.12<br>
      <code>*Note*</code>: Audit dependencies to see what breaks first. Probably that ancient ClickHouse driver</li>
      <li class="task-list-item"><input type="checkbox" checked disabled> Fix N+1 queries in Admin Panel:
        <ul class="contains-task-list">
          <li class="task-list-item"><input type="checkbox" checked disabled> Managers are complaining the order list takes 5 seconds to load</li>
          <li class="task-list-item"><input type="checkbox" checked disabled> Add <em>select_related/prefetch_related</em> to the serializers</li>
        </ul>
      </li>
      <li class="task-list-item"><input type="checkbox" checked disabled> Docker Images
        <ul class="contains-task-list">
          <li class="task-list-item"><input type="checkbox" checked disabled> Optimize size</li>
          <li class="task-list-item"><input type="checkbox" checked disabled> Prune unused libs from requirements.txt</li>
        </ul>
      </li>
    </ul>
    <hr>
    <h2><code>example 2: asyncio docs</code></h2>
    <h1>Asyncio - Asynchronous I/O</h1>
    <p>Asyncio is a library to write <strong>concurrent</strong> code using the <strong><em>async/await</em></strong> syntax.</p>
    <p>asyncio is used as a foundation for multiple Python asynchronous frameworks that provide high-performance network and web-servers, database connection libraries, distributed task queues, etc.</p>
    <p>asyncio is often a perfect fit for IO-bound and high-level structured network code.</p>
    <pre><code class="language-python">import asyncio

async def main():
    print('Hello ...')
    await asyncio.sleep(1)
    print('... World!')

asyncio.run(main())
</code></pre>
    <h2>See also:</h2>
    <blockquote>
      <p>"<a href="#"><strong>A Conceptual Overview of asyncio</strong></a><br>
      Explanation of the fundamentals of asyncio."</p>
    </blockquote>
    <h3><strong>Asyncio provides a set of high-level APIs to:</strong></h3>
    <ul>
      <li>run Python coroutines concurrently and have full control over their execution;</li>
      <li>perform network IO and IPC;</li>
      <li>control subprocesses;</li>
      <li>distribute tasks via queues;</li>
      <li>synchronize concurrent code;</li>
    </ul>
    <hr>
    <p>Additionally, there are <strong>low-level</strong> APIs for <em>library and framework developers to:</em></p>
    <ol>
      <li>create and manage <a href="#">event loops</a>, which provide asynchronous APIs for <a href="#">networking</a>, running <a href="#">subprocesses</a>, handling <a href="#">OS signals</a>, etc;
        <ul>
          <li><code>asyncio.get_running_loop()</code></li>
          <li><code>asyncio.get_event_loop()</code></li>
          <li><code>asyncio.set_event_loop(loop)</code></li>
          <li><code>asyncio.new_event_loop()</code></li>
        </ul>
      </li>
      <li>implement efficient protocols using transports;</li>
      <li>bridge callback-based libraries and code with async/await syntax.</li>
    </ol>
  `;

  // Defaults
  const DEFAULTS = {
    fontSize: 15,
    padding: 30,
    textFont: 'Arial',
    textColor: '', 
    monoFont: 'Monaco',
    codeBg: '', 
    quoteColor: '', 
    colors: { h1: '', h2: '', h3: '', h4: '', h5: '', h6: '' },
    bgColor: '',
    theme: 'default',
    fishMode: false
  };

  // === NEW THEMES ADDING HERE ===

  const THEMES = {
    default: { ...DEFAULTS },
    contrast: {
      bgColor: '#0f0f0f',
      textColor: '#ffffff',
      textFont: 'Arial',
      monoFont: 'Monaco',
      codeBg: '#1a1a1a',
      quoteColor: '#858585',
      colors: { h1: '#ff0055', h2: '#00ccff', h3: '#77ff00', h4: '#ffaa00', h5: '#aa00ff', h6: '#ffffff' },
    },
    paper: {
      bgColor: '#fdf6e3',
      textColor: '#657b83',
      textFont: 'Georgia',
      monoFont: 'Courier New',
      codeBg: '#4f4f4f',
      quoteColor: '#93a1a1',
      colors: { h1: '#cb4b16', h2: '#268bd2', h3: '#859900', h4: '#b58900', h5: '#d33682', h6: '#6c71c4' },
    },
    // Prebuilt THEMES
    rosewood: {
      fontSize: 15,
      padding: 10,
      textFont: 'Consolas',
      textColor: '#CFC4C4', 
      monoFont: 'SF Mono',
      codeBg: '#2d2222', 
      quoteColor: '#CFC4C4',
      bgColor: '#372A2A',
      colors: { 
        h1: '#FFB8B8', 
        h2: '#FF8585', 
        h3: '#FE7C7C', 
        h4: '#F96262', 
        h5: '#FF4747', 
        h6: '#FD1C1C'  
      },
    },
    dolch: {
      fontSize: 15,
      padding: 7,
      textFont: 'Ubuntu Mono',
      textColor: '#e4e1d8', 
      monoFont: 'JetBrains Mono',
      codeBg: '#1c1c1c',   
      quoteColor: '#545454',
      bgColor: '#2e2e2e',   
      colors: { 
        h1: '#fcba93', 
        h2: '#e3dcb5', 
        h3: '#e3dcb5', 
        h4: '#e3dcb5', 
        h5: '#e3dcb5', 
        h6: '#e3dcb5'  
      },
    },
    sunset_on_mars: {
      fontSize: 15,
      padding: 10,
      textFont: 'Inter',
      textColor: '#9e4333', 
      monoFont: 'Consolas',
      codeBg: '#1a0606',   
      quoteColor: '#ba7b5a',
      bgColor: '#1e0806',   
      colors: { 
        h1: '#d68751', 
        h2: '#822626', 
        h3: '#a83b00', 
        h4: '#a0630e', 
        h5: '#b36c3d', 
        h6: '#b32d00'  
      },
    },
    terminal: {
      fontSize: 10,
      padding: 0,
      textFont: 'JetBrains Mono',
      textColor: '#00ff04', 
      monoFont: 'JetBrains Mono',
      codeBg: '#0d0d0d',   
      quoteColor: '#545454',
      bgColor: '#050404',   
      colors: { 
        h1: '#257a00', 
        h2: '#257a00', 
        h3: '#257a00', 
        h4: '#257a00', 
        h5: '#257a00', 
        h6: '#257a00'  
      },
    }
  };

  let state = { ...DEFAULTS };

  // === 2. STATE MANAGEMENT ===
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        state = { ...DEFAULTS, ...JSON.parse(saved) };
      } else if (vscode) {
        const vsState = vscode.getState();
        if (vsState) state = { ...DEFAULTS, ...vsState };
      }
    } catch (e) {
      console.log('Settings load error', e);
    }
  }

  function saveState() {
    if (vscode) vscode.setState(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    applySettings();
  }

  // === 3. UI ===
  const ICONS = {
    gear: `<svg viewBox="0 0 24 24"><path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M22.7,19l-9.1-9.1c0.9-2.3,0.4-5-1.5-6.9c-2-2-5-2.4-7.4-1.3L9,6L6,9L1.6,4.7C0.4,7.1,0.9,10.1,2.9,12.1c1.9,1.9,4.6,2.4,6.9,1.5l9.1,9.1c0.4,0.4,1,0.4,1.4,0l2.3-2.3C23.1,20,23.1,19.4,22.7,19z"/></svg>`
  };

  function createUI() {
    if (document.getElementById('md-custom-root')) return;

    const root = document.createElement('div');
    root.id = 'md-custom-root';
    
    const btn = document.createElement('div');
    btn.id = 'md-custom-gear-btn';
    btn.innerHTML = ICONS.gear;
    btn.onclick = (e) => {
      e.stopPropagation();
      panel.classList.toggle('visible');
    };

    const panel = document.createElement('div');
    panel.id = 'md-custom-panel';
    panel.onclick = (e) => e.stopPropagation();

    const renderOpts = (list, selected) => 
      list.map(f => `<option value="${f}" ${selected === f ? 'selected' : ''}>${f}</option>`).join('');

    // Reordered UI Structure
    panel.innerHTML = `
      <div class="md-custom-section-title">View Settings</div>
      <div class="md-custom-row" title="Font Size">
        <span>Size</span>
        <input type="range" class="md-custom-range" id="inp-font-size" min="10" max="32" value="${state.fontSize}">
      </div>
      <div class="md-custom-row" title="Container Padding">
        <span>Padding</span>
        <input type="range" class="md-custom-range" id="inp-padding" min="0" max="100" value="${state.padding}">
      </div>

      <div class="md-custom-section-title">Base Text & Background</div>
      
      <!-- Text Font & Color -->
      <div style="font-size:10px; opacity:0.7; margin-bottom:4px">Main Text</div>
      <div class="md-custom-font-row">
        <select class="md-custom-font-select" id="sel-font-text">
          ${renderOpts(FONTS, state.textFont)}
        </select>
        <div class="md-custom-color-btn" title="Text Color" style="background:${state.textColor || 'var(--vscode-editor-foreground)'}">
           <input type="color" id="inp-text-color" value="${state.textColor || '#888888'}">
        </div>
      </div>
      
      <!-- Background Color (Moved Up) -->
      <div class="md-custom-row" style="margin-top:8px">
        <span style="font-size:11px">Page Background</span>
        <div class="md-custom-color-btn" title="Background Color" style="background:${state.bgColor || '#ffffff'}">
           <input type="color" id="inp-bg" value="${state.bgColor || '#ffffff'}">
        </div>
      </div>

      <div class="md-custom-section-title">Code & Quotes</div>
      
      <!-- Mono Font & Code BG -->
      <div style="font-size:10px; opacity:0.7; margin-bottom:4px">Monospace (Code)</div>
      <div class="md-custom-font-row">
        <select class="md-custom-font-select" id="sel-font-mono">
          ${renderOpts(FONTS, state.monoFont)}
        </select>
        <div class="md-custom-color-btn" title="Code Background" style="background:${state.codeBg || 'var(--vscode-textBlockQuote-background)'}">
           <input type="color" id="inp-code-bg" value="${state.codeBg || '#eeeeee'}">
        </div>
      </div>
      
      <!-- Quote Color -->
      <div class="md-custom-row" style="margin-top:8px">
        <span style="font-size:11px">Blockquote Color</span>
        <div class="md-custom-color-btn" title="Quote Text Color" style="background:${state.quoteColor || 'var(--vscode-textBlockQuote-border)'}">
           <input type="color" id="inp-quote-color" value="${state.quoteColor || '#888888'}">
        </div>
      </div>

      <div class="md-custom-section-title">Headers Colors</div>
      <div class="md-custom-color-grid">
        ${[1,2,3,4,5,6].map(i => `
          <div class="md-custom-color-box" style="background:${state.colors['h'+i] || 'var(--vscode-editor-foreground)'}">
            H${i}
            <input type="color" id="inp-h${i}" value="${state.colors['h'+i] || '#888888'}">
          </div>
        `).join('')}
      </div>

      <div class="md-custom-section-title">Presets</div>
      <div class="md-custom-row">
        <!-- ВАЖНО: Добавьте новую опцию в список select ниже -->
        <select id="sel-theme" class="md-custom-select">
          <option value="default" ${state.theme === 'default' ? 'selected' : ''}>Default Theme</option>
          <option value="paper" ${state.theme === 'paper' ? 'selected' : ''}>Paper/Solarized</option>
          <option value="dolch" ${state.theme === 'dolch' ? 'selected' : ''}>Dolch</option>
          <option value="rosewood" ${state.theme === 'rosewood' ? 'selected' : ''}>Rosewood</option>
          <option value="terminal" ${state.theme === 'terminal' ? 'selected' : ''}>Terminal</option>
          <option value="sunset_on_mars" ${state.theme === 'sunset_on_mars' ? 'selected' : ''}>Sunset on Mars</option>
        </select>
      </div>

      <label class="md-custom-checkbox-row" style="margin-top:10px">
        <input type="checkbox" id="inp-fish" ${state.fishMode ? 'checked' : ''}>
        <span>${ICONS.wrench}  Show test text</span>
      </label>

      <button class="md-custom-reset" id="btn-reset">Reset Defaults</button>
    `;

    root.appendChild(btn);
    root.appendChild(panel);
    document.body.appendChild(root);

    document.addEventListener('click', (e) => {
      if (panel.parentNode && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
        panel.classList.remove('visible');
      }
    });

    bindEvents(root);
  }

  function bindEvents(root) {
    const on = (selector, event, handler) => {
      const el = root.querySelector(selector);
      if (el) el[`on${event}`] = handler;
    };

    on('#inp-font-size', 'input', (e) => { state.fontSize = e.target.value; saveState(); });
    on('#inp-padding', 'input', (e) => { state.padding = e.target.value; saveState(); });

    // Typography Events
    on('#sel-font-text', 'change', (e) => { state.textFont = e.target.value; saveState(); });
    on('#sel-font-mono', 'change', (e) => { state.monoFont = e.target.value; saveState(); });
    
    // Color inputs update background of their container immediately for feedback
    const bindColor = (id, prop) => {
       on(id, 'input', (e) => {
           state[prop] = e.target.value;
           e.target.parentElement.style.background = e.target.value;
           saveState();
       });
    };

    bindColor('#inp-text-color', 'textColor');
    bindColor('#inp-bg', 'bgColor');
    bindColor('#inp-code-bg', 'codeBg');
    bindColor('#inp-quote-color', 'quoteColor');

    [1,2,3,4,5,6].forEach(i => {
      on(`#inp-h${i}`, 'input', (e) => {
        state.colors[`h${i}`] = e.target.value;
        e.target.parentElement.style.background = e.target.value;
        saveState();
      });
    });

    on('#inp-bg', 'input', (e) => {
      state.bgColor = e.target.value;
      state.theme = 'custom';
      root.querySelector('#sel-theme').value = 'default';
      // Also update the button bg immediately
      e.target.parentElement.style.background = e.target.value;
      saveState();
    });

    on('#sel-theme', 'change', (e) => {
      const themeKey = e.target.value;
      if (THEMES[themeKey]) {
        state = { ...state, ...THEMES[themeKey], theme: themeKey };
        state.fishMode = root.querySelector('#inp-fish').checked; 
        
        const oldPanel = document.getElementById('md-custom-panel');
        if(oldPanel) oldPanel.remove();
        document.getElementById('md-custom-root').remove();
        createUI();
        
        const newPanel = document.getElementById('md-custom-panel');
        if(newPanel) newPanel.classList.add('visible');
        
        saveState();
      }
    });

    on('#inp-fish', 'change', (e) => { state.fishMode = e.target.checked; saveState(); });
    
    on('#btn-reset', 'click', () => {
      state = { ...DEFAULTS };
      const oldRoot = document.getElementById('md-custom-root');
      if (oldRoot) oldRoot.remove();
      createUI();
      saveState();
    });
  }

  function applySettings() {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--md-c-font-size', `${state.fontSize}px`);
    rootStyle.setProperty('--md-c-padding', `${state.padding}px`);
    
    const textFamily = `${state.textFont}, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
    rootStyle.setProperty('--md-c-text-font', textFamily);

    const monoFamily = `${state.monoFont}, 'Courier New', monospace`;
    rootStyle.setProperty('--md-c-mono-font', monoFamily);

    // Colors
    rootStyle.setProperty('--md-c-text-color', state.textColor || 'inherit');
    rootStyle.setProperty('--md-c-bg-color', state.bgColor || 'transparent');
    rootStyle.setProperty('--md-c-code-bg', state.codeBg || 'var(--vscode-textBlockQuote-background)');
    rootStyle.setProperty('--md-c-quote-color', state.quoteColor || 'inherit');

    [1,2,3,4,5,6].forEach(i => {
      rootStyle.setProperty(`--md-c-h${i}-color`, state.colors[`h${i}`] || 'inherit');
    });

    handleFishMode();
  }

  function handleFishMode() {
    if (state.fishMode) {
      document.body.classList.add('md-custom-fish-mode');
      
      const bodies = document.querySelectorAll('.markdown-body');
      bodies.forEach(body => {
        if (!body.querySelector('.md-custom-fish-content')) {
           const div = document.createElement('div');
           div.className = 'md-custom-fish-content';
           div.innerHTML = FISH_CONTENT_HTML;
           body.appendChild(div);
        }
      });
    } else {
      document.body.classList.remove('md-custom-fish-mode');
      const fishContent = document.querySelectorAll('.md-custom-fish-content');
      fishContent.forEach(el => el.remove());
    }
  }

  // === 4. SAFE INIT ===
  function scheduleInit() {
    if (creationTimeout) clearTimeout(creationTimeout);
    creationTimeout = setTimeout(() => {
      if (!document.getElementById('md-custom-root')) {
        loadState();
        createUI();
        applySettings();
      }
    }, 100);
  }

  function initObserver() {
    const observer = new MutationObserver(() => {
      if (!document.getElementById('md-custom-root')) {
        scheduleInit();
      }
      if (state.fishMode) {
         handleFishMode();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      loadState();
      scheduleInit();
      initObserver();
    });
  } else {
    loadState();
    scheduleInit();
    initObserver();
  }

})();