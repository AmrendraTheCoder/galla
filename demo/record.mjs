// Records the Galla demo video: drives headless Chrome over the DevTools protocol,
// voices every line with macOS `say`, and assembles frames + audio with ffmpeg.
//
//   node demo/record.mjs <project-dir> <work-dir> [--probe]
//
// Voice input is simulated: each spoken line is synthesised, then sent through the
// same code path the microphone uses (bazaar.say / galla.handle). The video says so on screen.
import { spawn, execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const [ROOT, WORK] = process.argv.slice(2).map(p => path.resolve(p));
const PROBE = process.argv.includes('--probe');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1280, H = 720, SR = 44100, PORT = 8765, CDP = 9333;
const OUT = path.join(ROOT, 'demo', 'Galla-demo.mp4');
const BASE = `http://127.0.0.1:${PORT}`;
const J = JSON.stringify;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

for (const d of ['frames', 'audio']) fs.rmSync(path.join(WORK, d), { recursive: true, force: true });
for (const d of ['frames', 'audio', 'profile']) fs.mkdirSync(path.join(WORK, d), { recursive: true });

// ---------------------------------------------------------------- voices
// [macOS voice, pitch factor, words per minute]
const VOICES = {
  narr: ['Aman', 1, 182],
  keeper: ['Lekha', 0.84], galla: ['Lekha', 1],                     // ledger: shopkeeper and the app
  customer: ['Lekha', 1], bazaar: ['Lekha', 1.06],                   // bazaar: shopper and the street guide
  kirana: ['Lekha', 0.8], sabzi: ['Lekha', 1.13], chai: ['Lekha', 0.9],
};
const LABEL = { bazaar: 'Bazaar', kirana: 'Gupta ji · kirana', sabzi: 'Sunita didi · sabzi', chai: 'Raju · chai' };
let audioN = 0;
async function makeAudio(text, role, attempt = 1) {
  const pcm = await synth(text, role);
  // `say` occasionally returns an empty file the first time a voice loads: try again.
  if (secs(pcm) < 0.3 && attempt < 4) { await sleep(500); return makeAudio(text, role, attempt + 1); }
  if (secs(pcm) < 0.3) throw new Error(`no audio for "${text}" (${role})`);
  return pcm;
}
async function synth(text, role) {
  const [voice, pitch, rate] = VOICES[role];
  const base = path.join(WORK, 'audio', `a${String(audioN++).padStart(3, '0')}`);
  const args = ['-v', voice, '-o', base + '.aiff'];
  if (rate) args.push('-r', String(rate));
  args.push(text);
  await run('say', args);
  const shift = pitch === 1 ? '' : `asetrate=${Math.round(SR * pitch)},aresample=${SR},atempo=${(1 / pitch).toFixed(4)},`;
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', base + '.aiff', '-af',
    `aresample=${SR},${shift}loudnorm=I=-16:TP=-1.5:LRA=11,aresample=${SR}`, '-ac', '1', '-ar', String(SR), '-f', 's16le', base + '.raw']);
  return fs.readFileSync(base + '.raw');
}
const secs = pcm => pcm.length / (2 * SR);

// ---------------------------------------------------------------- the story
const OPEN = [
  { slide: 1, narr: ["This is Galla: a voice-first khata, or credit ledger, for India's kirana shops.",
                     'Built for India Runs on Voice, in the small business track.'] },
  { slide: 2, narr: ['A kirana owner gives udhaar, or credit, many times a day, and writes it in a paper notebook, or just remembers it.',
                     "In rush hours, entries get skipped. At night the cash in the drawer doesn't match, and at month-end nobody is sure who owes what.",
                     'Typing into an app during a sale is a chore, so most shopkeepers go back to the notebook.'] },
  { slide: 4, narr: ["Galla turns the day's bookkeeping into a cricket match. The shopkeeper just speaks, and wins the day when the cash drawer matches the books."] },
];
const LEDGER = [
  { narr: "Here's the shopkeeper's screen. The phone sits on the counter and listens. Every entry is spoken, and every answer is spoken back." },
  { user: 'गल्ले में शुरुआत 1000', say: 'गल्ले में शुरुआत एक हज़ार', en: 'The drawer starts with ₹1,000', reply_en: 'Okay, the drawer starts at ₹1,000.' },
  { user: 'रमेश को 200 का उधार', en: '₹200 on credit to Ramesh', reply_en: "₹200 on Ramesh's account. Total due ₹200. Two runs!" },
  { user: '500 की बिक्री', en: '₹500 cash sale', reply_en: '₹500 cash sale. One run.' },
  { user: 'रमेश ने 100 दिए', en: 'Ramesh paid ₹100', reply_en: 'Four! Ramesh paid ₹100. ₹100 still due.' },
  { user: 'रमेश का कितना बाकी', en: 'How much does Ramesh owe?', reply_en: 'Ramesh owes ₹100.' },
  { narr: 'At closing time, the shopkeeper says: galla band.' },
  { user: 'गल्ला बंद', en: 'Close the drawer', reply_en: 'Last over! The drawer should have ₹1,600. Count it and tell me.' },
  { narr: 'Galla expects sixteen hundred in the drawer. Our shopkeeper counts only fifteen hundred.' },
  { user: '1500', say: 'पंद्रह सौ', en: 'I counted ₹1,500', reply_en: "₹100 short. Let's take a review! An unrecorded expense, or a sale that was really credit?" },
  { user: '100 का खर्चा, दूध वाले को दिया', en: '₹100 expense, paid to the milkman', reply_en: 'Review successful, not out! The drawer matches. One-day winning streak.' },
  { narr: 'Not out. The winning streak and the Bahi score build a record of clean books that a lender can trust.' },
  { scroll: true, narr: 'And the khata shows who owes what, with a polite WhatsApp reminder one tap away.' },
];
const BAZAAR = [
  { narr: 'Now the other side of the counter. Galla Bazaar is a 3D mohalla street, where everything happens by voice.' },
  { start: true, narr: 'The shopper has a hundred and fifty rupees, and a shopping list from Maa.', greet_en: 'Hello! Maa gave you a list and ₹150. Say: go to the kirana.' },
  { user: 'किराना चलो', en: 'Go to the kirana store', reply_en: 'Heading to Gupta Kirana Store.', walk: 'kirana', greet_en: 'Welcome to Gupta Kirana! What can I get you?' },
  { user: 'दो पारले जी और एक किलो चीनी देना', en: 'Two Parle-G and a kilo of sugar, please', reply_en: 'Parle-G ₹20, sugar ₹45. Total ₹65. Anything else?' },
  { user: 'पैसे ले लो', en: "Here's the money", reply_en: 'Got ₹65. Thank you, come again!' },
  { narr: "In a noisy shop, speech gets misheard. When Galla isn't sure, it never guesses with money. It repeats what it heard, and asks." },
  { user: 'एक साबुन', conf: 0.4, en: 'One soap   (recognised with low confidence)', reply_en: 'I heard: one soap. Is that right? Say yes or no.' },
  { user: 'नहीं', en: 'No', reply_en: 'Okay, dropped it. Please say it again.' },
  { user: 'एक किलो आटा भी', en: 'A kilo of atta too', reply_en: 'Atta ₹40. Total ₹40. Anything else?' },
  { user: 'उधार लिख दो', en: 'Put it on my credit', reply_en: 'Done. ₹40 written in your khata.' },
  { narr: 'At the sabzi stall, you can even bargain.' },
  { user: 'सुनीता दीदी के पास चलो', en: "Go to Sunita didi's stall", reply_en: 'Heading to Sunita Sabzi Bhandar.', walk: 'sabzi', greet_en: 'Fresh vegetables! What shall I weigh?' },
  { user: 'आधा किलो टमाटर, एक किलो प्याज और एक गड्डी धनिया', en: 'Half a kilo of tomatoes, a kilo of onions and a bunch of coriander', reply_en: 'Tomatoes ₹20, onions ₹30, coriander ₹10. Total ₹60.', thumb: true },
  { user: 'थोड़ा कम करो दीदी', en: 'A little discount, didi?', reply_en: "You're a regular. 10% off: now ₹54." },
  { user: 'पैसे ले लो', en: "Here's the money", reply_en: 'Got ₹54. Thank you!' },
  { user: 'राजू चाय वाले के पास चलो', en: "Go to Raju's chai stall", reply_en: 'Heading to Raju Chai Wala.', walk: 'chai', greet_en: 'Welcome! Hot ginger chai is ready.' },
  { user: 'एक कटिंग चाय देना', en: 'One cutting chai', reply_en: 'One cup of chai, ₹10.' },
  { user: 'पैसे ले लो', en: "Here's the money", reply_en: 'Got ₹10. Thank you!', finish: true },
  { narr: 'List complete, three stars. Walking, ordering, bargaining, credit and paying, all without touching the screen.' },
];
const CLOSE = [
  { slide: 6, narr: "Voice isn't a feature here. It's the only input that works when your hands are full, and your eyes are on the customer." },
  { slide: 8, narr: "We'll prove it with a hundred-shop, sixty-day pilot: daily voice logging, how often the cash matches, and overdue credit. These are targets, not results yet." },
  { slide: 10, narr: "The biggest risk is mishearing a money amount in a noisy shop. That's why Galla always speaks amounts back, and confirms when it's unsure." },
  { end: true, narr: 'Galla. Bolo, aur hisaab jeeto: speak, and win your accounts. Try it live in Chrome.' },
];

// ---------------------------------------------------------------- browser plumbing
let ws, msgId = 0;
const pending = new Map();
function send(method, params = {}) {
  return new Promise((res, rej) => { const i = ++msgId; pending.set(i, { res, rej }); ws.send(J({ id: i, method, params })); });
}
async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.text} ${r.exceptionDetails.exception?.description || ''}\n  in: ${expr.slice(0, 160)}`);
  return r.result.value;
}
async function goto(url) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 120; i++) { await sleep(100); try { if (await ev('document.readyState') === 'complete') break; } catch {} }
  await sleep(700);
}
const CSS = `
#demo-cap{position:fixed;z-index:99999;background:rgba(15,26,20,.9);color:#fff;padding:10px 18px;border-radius:12px;
  font:600 21px/1.35 system-ui,-apple-system,"Kohinoor Devanagari","Noto Sans Devanagari",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28)}
#demo-cap[hidden]{display:none}
#demo-cap small{display:block;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#a7dbb8;margin-bottom:3px}
#demo-cap .sub{font-size:16px;font-weight:500;opacity:.85;margin-top:3px}
#demo-cap.top{left:50%;top:14px;transform:translateX(-50%);max-width:720px;text-align:center}
#demo-cap.bottom{left:50%;bottom:24px;transform:translateX(-50%);width:max-content;max-width:1020px;text-align:center}
#demo-cap.left{left:28px;top:50%;transform:translateY(-50%);width:350px}
#demo-tag{position:fixed;z-index:99999;font:500 12px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.5);padding:4px 9px;border-radius:6px}
#demo-tag.br{right:12px;bottom:10px} #demo-tag.tr{right:12px;top:10px} #demo-tag.tl2{left:12px;top:84px}`;
async function inject(capPos, tagPos, extraCss = '') {
  await ev(`(()=>{const s=document.createElement('style');s.textContent=${J(CSS + extraCss)};document.head.append(s);
    const c=document.createElement('div');c.id='demo-cap';c.className=${J(capPos)};c.hidden=true;document.body.append(c);
    const t=document.createElement('div');t.id='demo-tag';t.className=${J(tagPos)};
    t.textContent='Demo recording · voice input simulated with text-to-speech';document.body.append(t);})()`);
}
async function cap(label, text, sub) {
  await ev(`(()=>{const c=document.getElementById('demo-cap');if(!c)return;const text=${J(text || '')};
    if(!text){c.hidden=true;return;} c.hidden=false;c.replaceChildren();
    const label=${J(label || '')}, sub=${J(sub || '')};
    if(label){const s=document.createElement('small');s.textContent=label;c.append(s);}
    c.append(document.createTextNode(text));
    if(sub){const d=document.createElement('div');d.className='sub';d.textContent=sub;c.append(d);} })()`);
  timeline.push({ t: now(), label, text, sub });
}
const mic = on => ev(`document.getElementById('mic').classList.${on ? 'add' : 'remove'}('on')`);

// ---------------------------------------------------------------- recording
let T0 = performance.now();
const now = () => (performance.now() - T0) / 1000;
const frames = [], clips = [], timeline = [], chapters = [];
let thumbFrame = null;
async function grab() {
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  const f = path.join(WORK, 'frames', `f${String(frames.length).padStart(5, '0')}.jpg`);
  fs.writeFileSync(f, Buffer.from(r.data, 'base64'));
  frames.push({ f, t: now() });
}
async function hold(s, live = true) {
  const end = now() + s;
  if (!live) { await grab(); while (now() < end) await sleep(40); return; }
  do { await grab(); } while (now() < end);
}
async function grabUntil(p) { let done = false; p.then(() => { done = true; }, () => { done = true; }); while (!done) await grab(); return p; }
async function waitFor(expr, timeoutS = 15) { const end = now() + timeoutS; while (now() < end) { await grab(); if (await ev(expr)) return true; } return false; }
async function play(pcm, live = true, pad = 0.3) { clips.push({ pcm, t: now() }); await hold(secs(pcm) + pad, live); }

const pre = new Map();
const key = (role, text) => role + '|' + text;
async function prepare() {
  const lines = [];
  for (const s of [...OPEN, ...CLOSE]) for (const n of [].concat(s.narr)) lines.push(['narr', n]);
  for (const s of LEDGER) { if (s.narr) lines.push(['narr', s.narr]); if (s.user) lines.push(['keeper', s.say || s.user]); }
  for (const s of BAZAAR) { if (s.narr) lines.push(['narr', s.narr]); if (s.user) lines.push(['customer', s.user]); }
  for (const [role, text] of lines) if (!pre.has(key(role, text))) pre.set(key(role, text), await makeAudio(text, role));
  log(`prepared ${pre.size} voice lines`);
}
async function narrate(text, live = true, label = '') { await cap(label, text); await play(pre.get(key('narr', text)), live, 0.35); }
async function reply(role, text, en) { await cap(LABEL[role] || (role === 'galla' ? 'Galla replies' : ''), en || text); await play(await grabUntil(makeAudio(text, role)), true, 0.4); }

async function slides(list) {
  for (const s of list) {
    if (s.end) { await goto('file://' + path.join(ROOT, 'demo', 'endcard.html')); await inject('bottom', 'tr'); }
    else { await ev(`window.scrollTo(0, ${(s.slide - 1) * H})`); await sleep(150); }
    for (const n of [].concat(s.narr)) await narrate(n, false);
    if (s.end) await hold(1.5, false);
  }
}
async function ledger() {
  await goto(BASE + '/ledger.html');
  await inject('left', 'br', 'main{zoom:.9}');
  chapters.push({ t: now(), title: 'Galla Ledger: the shopkeeper speaks every entry' });
  for (const s of LEDGER) {
    if (s.scroll) { await ev(`document.getElementById('khata').scrollIntoView({block:'center'})`); }
    if (s.narr) { await narrate(s.narr); continue; }
    await cap('🎙 Shopkeeper says', s.user, s.en);
    await mic(true); await play(pre.get(key('keeper', s.say || s.user)), true, 0.2); await mic(false);
    await ev(`void galla.handle(${J(s.user)}); 1`);
    await sleep(120);
    await reply('galla', await ev(`document.getElementById('say').textContent`), s.reply_en);
  }
}
async function bazaar() {
  await goto(BASE + '/index.html');
  await inject('top', 'tl2', '#hint{display:none}');
  chapters.push({ t: now(), title: 'Galla Bazaar: shopping in a 3D street by voice' });
  for (const s of BAZAAR) {
    if (s.start) { await ev(`document.getElementById('start').click()`); await sleep(150); }
    if (s.narr) { await narrate(s.narr); }
    if (s.start) { await reply('bazaar', await ev(`document.getElementById('line').textContent`), s.greet_en); continue; }
    if (!s.user) continue;
    if (s.conf && !chapters.some(c => c.title.startsWith('When speech'))) chapters.push({ t: now() - 6, title: 'When speech is misheard' });
    await cap('🎙 Customer says', s.user, s.en);
    await mic(true); await play(pre.get(key('customer', s.user)), true, 0.2); await mic(false);
    const r = await ev(`(()=>{const r=bazaar.say(${J(s.user)}, ${s.conf ?? 0.95}); return r && {who:r.who, text:r.text};})()`);
    if (!r) throw new Error('bazaar ignored: ' + s.user);
    await reply(r.who || 'bazaar', r.text, s.reply_en);
    if (s.thumb) thumbFrame = frames.at(-1).f;
    if (s.walk) {
      if (!await waitFor(`bazaar.state().active === ${J(s.walk)}`)) throw new Error('never reached ' + s.walk);
      await sleep(150);
      await reply(s.walk, await ev(`document.getElementById('line').textContent`), s.greet_en);
    }
    if (s.finish) { await waitFor(`!document.getElementById('result').hidden`, 8); await hold(0.6); }
  }
}

// ---------------------------------------------------------------- run
const server = spawn('python3', ['-I', '-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], { stdio: 'ignore' });
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${path.join(WORK, 'profile')}`,
  '--no-first-run', '--no-default-browser-check', `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => { try { chrome.kill(); } catch {} try { server.kill(); } catch {} };
process.on('exit', cleanup);

try {
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(150);
    try { target = (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
  }
  if (!target) throw new Error('Chrome did not start');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });

  if (PROBE) {
    await goto(BASE + '/index.html'); await inject('top', 'tl2', '#hint{display:none}');
    await ev(`document.getElementById('start').click()`); await sleep(1500);
    await cap('🎙 Customer says', 'किराना चलो', 'Go to the kirana store');
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
    fs.writeFileSync(path.join(WORK, 'probe.jpg'), Buffer.from(shot.data, 'base64'));
    const pcm = await makeAudio('दो पारले जी और एक किलो चीनी देना', 'customer');
    const n = await makeAudio('This is Galla, a voice-first khata.', 'narr');
    log('probe ok', { webgl: await ev(`!!document.createElement('canvas').getContext('webgl2')`), hindi_s: secs(pcm).toFixed(2), narr_s: secs(n).toFixed(2) });
    process.exit(0);
  }

  await prepare();
  await goto('file://' + path.join(ROOT, 'pitch', 'deck.html'));
  await inject('bottom', 'tr');
  T0 = performance.now();
  chapters.push({ t: 0, title: 'The problem: udhaar in kirana shops' });
  await slides(OPEN); log('opening done', now().toFixed(1));
  await ledger(); log('ledger done', now().toFixed(1));
  await bazaar(); log('bazaar done', now().toFixed(1));
  await goto('file://' + path.join(ROOT, 'pitch', 'deck.html')); await inject('bottom', 'tr');
  chapters.push({ t: now(), title: 'Why voice, impact and the main risk' });
  await slides(CLOSE); log('closing done', now().toFixed(1));
  const total = now();

  // thumbnail
  if (thumbFrame) {
    const html = path.join(WORK, 'thumb.html');
    fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>
      html,body{margin:0;width:1280px;height:720px;overflow:hidden;font-family:system-ui,-apple-system,"Kohinoor Devanagari",sans-serif}
      .bg{position:absolute;inset:0;background:url('file://${thumbFrame}') center/cover}
      .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(12,40,24,.96) 0%,rgba(12,40,24,.88) 42%,rgba(12,40,24,0) 72%)}
      .t{position:absolute;left:70px;top:120px;color:#fff;width:620px}
      .k{font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:#a7dbb8;font-weight:800}
      h1{font-size:150px;line-height:.95;margin:14px 0 18px;letter-spacing:-.03em}
      .s{font-size:44px;font-weight:700;line-height:1.15}
      .pill{display:inline-block;margin-top:30px;background:#f0b429;color:#1d2a22;font-weight:800;font-size:26px;padding:10px 20px;border-radius:999px}
    </style><div class="bg"></div><div class="shade"></div><div class="t"><div class="k">India Runs on Voice</div>
    <h1>Galla</h1><div class="s">Bolo, aur hisaab jeeto</div><div class="pill">🎙 Kirana khata by voice</div></div>`);
    await goto('file://' + html);
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
    fs.writeFileSync(path.join(ROOT, 'demo', 'thumbnail.jpg'), Buffer.from(shot.data, 'base64'));
  }
  cleanup();

  // ---------------------------------------------------------------- assemble
  const lines = ['ffconcat version 1.0'];
  frames.forEach((fr, i) => { lines.push(`file '${fr.f}'`, `duration ${Math.max(0.001, (i + 1 < frames.length ? frames[i + 1].t : total) - fr.t).toFixed(4)}`); });
  lines.push(`file '${frames.at(-1).f}'`);
  fs.writeFileSync(path.join(WORK, 'frames.txt'), lines.join('\n'));
  const mix = new Int16Array(Math.ceil((total + 0.5) * SR));
  for (const c of clips) {
    const src = new Int16Array(c.pcm.buffer, c.pcm.byteOffset, c.pcm.length >> 1), at = Math.round(c.t * SR);
    for (let i = 0; i < src.length && at + i < mix.length; i++) mix[at + i] = Math.max(-32768, Math.min(32767, mix[at + i] + src[i]));
  }
  fs.writeFileSync(path.join(WORK, 'audio.raw'), Buffer.from(mix.buffer));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(WORK, 'frames.txt'),
    '-f', 's16le', '-ar', String(SR), '-ac', '1', '-i', path.join(WORK, 'audio.raw'),
    '-vf', `fps=30,scale=${W}:${H},format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
    '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-t', total.toFixed(2), '-movflags', '+faststart', OUT], { maxBuffer: 1 << 24 });
  fs.writeFileSync(path.join(WORK, 'timeline.json'), J({ total, chapters, timeline }, null, 2));
  log('wrote', OUT, `${total.toFixed(1)}s, ${frames.length} frames, ${clips.length} voice clips`);
  process.exit(0);
} catch (e) {
  console.error('FAILED:', e.stack || e);
  cleanup();
  process.exit(1);
}
