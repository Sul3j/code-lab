// Piaskownica na kod ucznia: workery działają w ukrytej ramce o „pustym” pochodzeniu.
//
// Python (Pyodide) daje programowi dostęp do obiektów przeglądarki (import js). W zwykłym workerze
// program miałby uprawnienia tej strony, a więc i dostęp do konta zalogowanego ucznia.
// Ramka z sandbox="allow-scripts" ma pochodzenie „null”: nie widzi localStorage ani ciasteczek,
// a CSP pozwala jej łączyć się tylko z CDN Pyodide.
// NIGDY nie dodawaj tu allow-same-origin.
const CDN = 'https://cdn.jsdelivr.net';

// Skrypt ramki tylko przekazuje wiadomości między stroną a workerami. Jest tekstem, żeby bundler go nie zmieniał.
// Workery są klasyczne: przeglądarka nie uruchamia w takiej ramce workerów typu "module".
const RELAY = `
const workers = new Map();
const send = (m) => parent.postMessage(m, '*');
addEventListener('message', (e) => {
  if (e.source !== parent) return;
  const { op, key, source, data } = e.data;
  if (op === 'start') {
    const w = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
    workers.set(key, w);
    w.onmessage = (m) => send({ key, data: m.data });
    w.onerror = (err) => send({ key, error: String(err.message || 'błąd workera') });
  } else if (op === 'post') workers.get(key)?.postMessage(data);
  else if (op === 'stop') { workers.get(key)?.terminate(); workers.delete(key); }
});
send({ ready: true });
`;

const PAGE = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: ${CDN}; worker-src blob:; connect-src ${CDN}"><script>${RELAY}</script>`;

const workers = new Map(); // key → SandboxWorker
let frame = null;
let frameReady = null;
let nextKey = 1;

function openFrame() {
  if (frameReady) return frameReady;
  frameReady = new Promise((resolve) => {
    frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.title = 'Piaskownica programu';
    frame.hidden = true;
    window.addEventListener('message', (e) => {
      if (!frame || e.source !== frame.contentWindow || !e.data) return;
      if (e.data.ready) { resolve(); return; }
      const w = workers.get(e.data.key);
      if (!w) return;
      if (typeof e.data.error === 'string') w.onerror?.({ message: e.data.error });
      else if (e.data.data && typeof e.data.data === 'object') w.onmessage?.({ data: e.data.data });
    });
    frame.srcdoc = PAGE;
    document.body.append(frame);
  });
  return frameReady;
}

const sources = new Map();
function loadSource(url) {
  if (!sources.has(url)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    });
    p.catch(() => sources.delete(url)); // po błędzie sieci następna próba pobiera od nowa
    sources.set(url, p);
  }
  return sources.get(url);
}

/** Zamiennik klasy Worker (postMessage, onmessage, onerror, terminate) działający w piaskownicy. */
export class SandboxWorker {
  constructor(url) {
    this.key = nextKey++;
    this.onmessage = null;
    this.onerror = null;
    workers.set(this.key, this);
    this.started = Promise.all([loadSource(url), openFrame()]).then(
      ([source]) => this.send({ op: 'start', source }),
      () => { if (workers.has(this.key)) this.onerror?.({ message: 'nie udało się pobrać interpretera – sprawdź połączenie z internetem' }); },
    );
  }

  send(message) {
    if (workers.has(this.key)) frame?.contentWindow.postMessage({ ...message, key: this.key }, '*');
  }

  postMessage(data) { this.started.then(() => this.send({ op: 'post', data })); }

  terminate() {
    this.send({ op: 'stop' });
    workers.delete(this.key);
  }
}
