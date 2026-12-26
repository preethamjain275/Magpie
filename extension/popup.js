const API = 'http://127.0.0.1:8765';
const $ = id => document.getElementById(id);
let checkedUrl = '';
let timerInterval = null;

const SUN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';

async function wakeHelper() {
  try {
    await chrome.runtime.sendMessage({ type: 'magpie-wake-helper' });
  } catch (e) { /* background may already have the host connected */ }
}

async function call(path, body) {
  let res;
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      res = await fetch(API + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'X-ClipSave': '1', 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body)
      });
      lastError = null;
      break;
    } catch (e) {
      lastError = e;
      await wakeHelper();
      await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  if (lastError) {
    throw new Error('Magpie helper is not set up yet. Run helper/install.bat once (Windows) or helper/install.sh (macOS/Linux), restart Chrome, then try again. Manual fallback: helper/start.bat.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function setMsg(text, isError = false) {
  $('msg').textContent = text || '';
  $('msg').classList.toggle('is-error', isError);
}

function formatQualityLabel(q) {
  if (q === 'best') return 'Best';
  if (q === 'audio') return 'Audio';
  if (q === 'mp3') return 'MP3';
  return /^\d+$/.test(String(q)) ? `${q}p` : String(q);
}

function formatElapsed(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function formatTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch (e) {
    return '';
  }
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $('theme').innerHTML = t === 'dark' ? `${SUN_ICON}Light` : `${MOON_ICON}Dark`;
}

function syncClearBtn() {
  $('clearUrl').classList.toggle('hidden', !$('url').value.trim());
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateProgress({ percent = 0, status = 'Starting…', quality = '', state = 'active', rightText = '' }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const card = $('progressCard');
  card.hidden = false;
  card.classList.toggle('is-active', state === 'active');
  card.classList.toggle('is-done', state === 'done');
  card.classList.toggle('is-error', state === 'error');

  $('statusText').textContent = status;
  $('pctBadge').textContent = `${clamped}% / 100%`;
  $('barFill').style.width = `${clamped}%`;
  $('barWrap').setAttribute('aria-valuenow', String(clamped));

  if (quality) {
    $('metaLeft').textContent = formatQualityLabel(quality);
    $('metaLeft').className = state === 'done' ? 'chip success' : 'chip';
  }
  if (rightText) {
    $('metaRight').textContent = rightText;
  }
}

async function showHistory() {
  const { history = [] } = await chrome.storage.local.get('history');
  $('historyCount').textContent = String(history.length);
  $('historyEmpty').classList.toggle('hidden', history.length > 0);
  $('historyToolbar').classList.toggle('hidden', history.length === 0);

  $('history').replaceChildren(...history.map(h => {
    const li = document.createElement('li');
    li.className = h.url ? 'history-item clickable' : 'history-item';

    const title = document.createElement('div');
    title.className = 'history-title';
    title.textContent = h.title || 'Untitled';
    title.title = h.title || '';

    const meta = document.createElement('div');
    meta.className = 'history-meta';

    const qChip = document.createElement('span');
    qChip.className = 'chip';
    qChip.textContent = formatQualityLabel(h.quality);

    const time = document.createElement('span');
    time.textContent = formatTime(h.at);

    meta.append(qChip, time);
    li.append(title, meta);

    if (h.url) {
      li.title = 'Click to load this link again';
      li.onclick = () => {
        $('url').value = h.url;
        syncClearBtn();
        $('check').click();
      };
    }
    return li;
  }));
}

chrome.storage.local.get('theme').then(s => setTheme(s.theme || 'light'));
showHistory();
syncClearBtn();

$('theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  chrome.storage.local.set({ theme: t });
};

$('paste').onclick = async () => {
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) { setMsg('Clipboard is empty.'); return; }
    $('url').value = text;
    syncClearBtn();
    setMsg('');
    $('url').focus();
  } catch (e) {
    $('url').focus();
    setMsg('Press Ctrl+V to paste the link.');
  }
};

$('clearUrl').onclick = () => {
  $('url').value = '';
  syncClearBtn();
  $('result').hidden = true;
  setMsg('');
  $('url').focus();
};

$('clearHistory').onclick = async () => {
  await chrome.storage.local.set({ history: [] });
  showHistory();
};

$('tab').onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  $('url').value = tab.url || '';
  syncClearBtn();
  $('check').click();
};

$('url').oninput = () => {
  $('result').hidden = true;
  setMsg('');
  syncClearBtn();
};

$('url').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('check').click();
  }
});

$('check').onclick = async () => {
  const url = $('url').value.trim();
  if (!url) { setMsg('Paste a link first.', true); return; }
  $('check').disabled = true;
  $('result').hidden = true;
  setMsg('Reading the link…');
  try {
    const info = await call('/info', { url });
    checkedUrl = url;
    $('title').textContent = info.title;
    $('desc').textContent = info.description || '';
    $('desc').hidden = !info.description;
    $('thumbBox').hidden = !info.thumbnail;
    if (info.thumbnail) $('thumb').src = info.thumbnail;
    const options = [['best', 'Video, best quality'],
      ...info.qualities.map(q => [String(q), `Video, ${q}p`]),
      ['audio', 'Audio, best original'], ['mp3', 'Audio, MP3']];
    $('quality').replaceChildren(...options.map(([v, t]) => new Option(t, v)));
    $('result').hidden = false;
    setMsg('');
  } catch (e) {
    setMsg(e.message, true);
  }
  $('check').disabled = false;
};

$('save').onclick = async () => {
  const quality = $('quality').value;
  const title = $('title').textContent;
  const start = Date.now();
  stopTimer();

  $('save').disabled = true;
  $('check').disabled = true;
  $('quality').disabled = true;
  setMsg('');

  updateProgress({
    percent: 0,
    status: 'Starting…',
    quality,
    state: 'active',
    rightText: '0:00'
  });

  timerInterval = setInterval(() => {
    $('metaRight').textContent = formatElapsed(Date.now() - start);
  }, 1000);

  try {
    const { id } = await call('/download', { url: checkedUrl, quality });
    let job;
    do {
      await new Promise(r => setTimeout(r, 700));
      job = await call('/status?id=' + id);
      const state = job.error ? 'error' : (job.done ? 'done' : 'active');
      updateProgress({
        percent: job.done && !job.error ? 100 : (job.percent || 0),
        status: job.message || (job.done ? 'Saved to your Downloads folder.' : 'Downloading…'),
        quality,
        state,
        rightText: job.done && !job.error
          ? `Done in ${formatElapsed(Date.now() - start)}`
          : formatElapsed(Date.now() - start)
      });
    } while (!job.done);

    if (!job.error) {
      const { history = [] } = await chrome.storage.local.get('history');
      history.unshift({ title, quality, url: checkedUrl, at: Date.now() });
      await chrome.storage.local.set({ history: history.slice(0, 20) });
      showHistory();
    }
  } catch (e) {
    updateProgress({
      percent: 0,
      status: e.message || 'Download failed.',
      quality,
      state: 'error',
      rightText: 'Failed'
    });
  } finally {
    stopTimer();
    $('save').disabled = false;
    $('check').disabled = false;
    $('quality').disabled = false;
  }
};
