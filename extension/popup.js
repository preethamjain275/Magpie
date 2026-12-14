const API = 'http://127.0.0.1:8765';
const $ = id => document.getElementById(id);
let checkedUrl = '';

async function call(path, body) {
  let res;
  try {
    res = await fetch(API + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'X-ClipSave': '1', 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body)
    });
  } catch {
    throw new Error('Helper is not running. Start it with start.bat or start.sh.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $('theme').textContent = t === 'dark' ? 'Light' : 'Dark';
}

async function showHistory() {
  const { history = [] } = await chrome.storage.local.get('history');
  $('history').replaceChildren(...history.map(h => {
    const li = document.createElement('li');
    li.textContent = `${h.title} (${h.quality})`;
    return li;
  }));
}

chrome.storage.local.get('theme').then(s => setTheme(s.theme || 'light'));
showHistory();

$('theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  chrome.storage.local.set({ theme: t });
};

$('tab').onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  $('url').value = tab.url || '';
  $('check').click();
};

$('url').oninput = () => { $('result').hidden = true; };

$('check').onclick = async () => {
  const url = $('url').value.trim();
  if (!url) { $('msg').textContent = 'Paste a link first.'; return; }
  $('check').disabled = true;
  $('result').hidden = true;
  $('msg').textContent = 'Reading the link…';
  try {
    const info = await call('/info', { url });
    checkedUrl = url;
    $('title').textContent = info.title;
    $('desc').textContent = info.description;
    $('thumb').hidden = !info.thumbnail;
    if (info.thumbnail) $('thumb').src = info.thumbnail;
    const options = [['best', 'Video, best quality'],
      ...info.qualities.map(q => [String(q), `Video, ${q}p`]),
      ['audio', 'Audio, best original'], ['mp3', 'Audio, MP3']];
    $('quality').replaceChildren(...options.map(([v, t]) => new Option(t, v)));
    $('result').hidden = false;
    $('msg').textContent = '';
  } catch (e) {
    $('msg').textContent = e.message;
  }
  $('check').disabled = false;
};

$('save').onclick = async () => {
  const quality = $('quality').value;
  const title = $('title').textContent;
  $('save').disabled = true;
  $('bar').hidden = false;
  try {
    const { id } = await call('/download', { url: checkedUrl, quality });
    let job;
    do {
      await new Promise(r => setTimeout(r, 700));
      job = await call('/status?id=' + id);
      $('bar').value = job.percent;
      $('msg').textContent = job.message;
    } while (!job.done);
    if (!job.error) {
      const { history = [] } = await chrome.storage.local.get('history');
      history.unshift({ title, quality });
      await chrome.storage.local.set({ history: history.slice(0, 20) });
      showHistory();
    }
  } catch (e) {
    $('msg').textContent = e.message;
  }
  $('save').disabled = false;
  $('bar').hidden = true;
};
