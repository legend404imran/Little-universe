/* ===== CONTENT: add new memories / gifts here ===== */
const MEMORIES = [
  {icon:'📍', title:'The Pickup Confusion', text:'At first, the pickup location wasn’t getting confirmed. After some confusion, we finally managed to meet.'},
  {icon:'🧭', title:'The Journey to Gopalan Arcade', text:'While going towards Gopalan Arcade, Imran forgot the way. Eventually, we somehow reached there.'},
  {icon:'🎁', title:'Gift Exchange', text:'We exchanged our gifts. Scroll down to see them both ♡'},
  {icon:'🛵', title:'The Way Back', text:'While returning from Gopalan Arcade, Imran forgot the way again.'},
  {icon:'🪖', title:'The Flying Helmet', text:'On the way, Nazmeen’s helmet flew off. We stopped and retrieved it.'},
  {icon:'💜', title:'Finally, We Made It', text:'After all the unexpected moments, Imran managed to drop Nazmeen safely.', pill:'around 5:40 PM'}
];
const GIFTS = [
  {title:'Nazmeen’s Gift for Imran', items:[['🍫','One KitKat'],['🤍','One handkerchief (rumal)']], hand:'Handmade: an “I” and a heart, drawn by Nazmeen ♡'},
  {title:'Imran’s Gift for Nazmeen', items:[['🧸','One teddy bear'],['🍫','One Silk chocolate']]}
];

/* ===== helpers ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {get:k => { try { return localStorage.getItem('olu-' + k) } catch { return null } }, set:(k, v) => { try { localStorage.setItem('olu-' + k, v) } catch {} }};
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400) };
const burst = (x, y) => { for (let i = 0; i < 10; i++) { const h = document.createElement('span'); h.className = 'fh'; h.textContent = '♥';
  h.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.random() - .5) * 170}px;--dy:${-60 - Math.random() * 130}px;font-size:${12 + Math.random() * 16}px`; document.body.append(h); setTimeout(() => h.remove(), 1400) } };

/* ===== render timeline + gifts ===== */
$('#timeline').innerHTML = MEMORIES.map((m, i) => `<li class="tl rv"><span class="dot">${i + 1}</span>
  <button class="card glass" aria-expanded="false"><span class="ic">${m.icon}</span><span class="tt">${m.title}</span><span class="ch">＋</span>
  <span class="bd"><span>${m.text}${m.pill ? `<br><span class="pill">${m.pill}</span>` : ''}</span></span></button></li>`).join('');
$$('.card').forEach(c => c.onclick = e => { const o = c.getAttribute('aria-expanded') === 'true'; c.setAttribute('aria-expanded', !o); if (!o) burst(e.clientX, e.clientY) });
$('.card').click();
$('#giftGrid').innerHTML = GIFTS.map(g => `<article class="gift rv"><div class="bow">🎀</div><h3>${g.title}</h3>
  <ul>${g.items.map(([e, t]) => `<li><b>${e}</b><span>${t}</span></li>`).join('')}</ul>${g.hand ? `<p class="hand">${g.hand}</p>` : ''}</article>`).join('');

/* ===== scroll reveal + active nav ===== */
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), {threshold:.15});
$$('.rv').forEach(el => io.observe(el));
const links = $$('#nav a');
const so = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && links.forEach(a => a.classList.toggle('act', a.hash === '#' + e.target.id))), {rootMargin:'-40% 0px -50% 0px'});
$$('main section').forEach(s => so.observe(s));

/* ===== welcome / replay ===== */
const W = $('#welcome');
$('#enter').onclick = e => { burst(e.clientX, e.clientY); W.classList.add('hide'); document.body.classList.add('in'); scrollTo({top:0, behavior:'instant'}) };
const replay = () => { scrollTo({top:0, behavior:'instant'}); document.body.classList.remove('in'); W.classList.remove('hide', 'play'); void W.offsetWidth; W.classList.add('play') };
$('#bReplay').onclick = $('#replay2').onclick = replay;
$('#hanky').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); toast('Little gifts, big memories ♡') };

/* ===== sky particles ===== */
const cv = $('#sky'), cx = cv.getContext('2d'); let w, h;
let sparkle = store.get('sparkle') ? store.get('sparkle') === 'on' : !matchMedia('(prefers-reduced-motion:reduce)').matches;
const size = () => { w = cv.width = innerWidth; h = cv.height = innerHeight }; addEventListener('resize', size); size();
const mk = () => ({x:Math.random() * w, y:Math.random() * h, r:Math.random() * 1.6 + .4, v:Math.random() * .25 + .06, t:Math.random() * 6, heart:Math.random() < .12});
const P = Array.from({length:70}, mk);
(function loop() { cx.clearRect(0, 0, w, h);
  if (sparkle) for (const p of P) { p.y -= p.v; p.t += .03; if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w }
    cx.globalAlpha = Math.max(.12, .4 + .45 * Math.sin(p.t));
    if (p.heart) { cx.fillStyle = '#ff9fd6'; cx.font = (p.r * 9 + 6) + 'px serif'; cx.fillText('♥', p.x, p.y) }
    else { cx.fillStyle = '#e6dcff'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill() } }
  requestAnimationFrame(loop) })();
const bS = $('#bSparkle'); bS.classList.toggle('on', sparkle);
bS.onclick = () => { sparkle = !sparkle; store.set('sparkle', sparkle ? 'on' : 'off'); bS.classList.toggle('on', sparkle); toast(sparkle ? 'Sparkles on ✨' : 'Sparkles off') };

/* ===== IndexedDB (photos + song) ===== */
const dbp = new Promise((res, rej) => { const r = indexedDB.open('our-little-universe', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('photos', {keyPath:'id', autoIncrement:true}); r.result.createObjectStore('audio') };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) });
const tx = (s, m, f) => dbp.then(d => new Promise((res, rej) => { const t = d.transaction(s, m), q = f(t.objectStore(s)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error) }));
const fail = () => toast('Browser storage isn’t available here, so nothing could be saved.');

/* photos */
let urls = [];
async function showPhotos() {
  urls.forEach(URL.revokeObjectURL); urls = [];
  let all = []; try { all = await tx('photos', 'readonly', s => s.getAll()) } catch { fail() }
  $('#empty').hidden = all.length > 0;
  const g = $('#grid'); g.innerHTML = '';
  all.forEach((p, i) => { const u = URL.createObjectURL(p.blob); urls.push(u);
    const d = document.createElement('figure'); d.className = 'pol'; d.style.setProperty('--r', (i % 2 ? 2 : -2) + 'deg');
    d.innerHTML = `<img src="${u}" alt="Our memory photo ${i + 1}"><button class="x" aria-label="Remove photo">✕</button>`;
    $('img', d).onclick = () => { $('#lb img').src = u; $('#lb').hidden = false };
    $('.x', d).onclick = async () => { if (confirm('Remove this photo from this device?')) { await tx('photos', 'readwrite', s => s.delete(p.id)); showPhotos() } };
    g.append(d) });
}
$('#addPhotos').onclick = () => $('#photoIn').click();
$('#photoIn').onchange = async e => { const fs = [...e.target.files].filter(f => f.type.startsWith('image/')); e.target.value = '';
  try { for (const f of fs) await tx('photos', 'readwrite', s => s.add({blob:f, name:f.name, t:Date.now()})); if (fs.length) toast(fs.length + ' photo(s) saved ♡') } catch { fail() }
  showPhotos() };
$('#lb').onclick = () => $('#lb').hidden = true;
addEventListener('keydown', e => e.key === 'Escape' && ($('#lb').hidden = true));
showPhotos();

/* music (never autoplays) */
const au = new Audio(); au.loop = true; let hasSong = false, songUrl;
const syncMusic = () => { $('#playSong').textContent = au.paused ? 'Play' : 'Pause'; $('#bMusic').classList.toggle('on', !au.paused) };
au.onplay = au.onpause = syncMusic;
function setSong(blob, name) { if (songUrl) URL.revokeObjectURL(songUrl); songUrl = blob ? URL.createObjectURL(blob) : ''; hasSong = !!blob; au.src = songUrl;
  $('#songName').textContent = blob ? 'Song: ' + (name || 'your audio') : 'No song added yet. Music never autoplays.'; syncMusic() }
const toggle = () => { if (!hasSong) return $('#audioIn').click(); au.paused ? au.play().catch(() => toast('Couldn’t play this file. Try another audio file.')) : au.pause() };
$('#bMusic').onclick = $('#playSong').onclick = toggle;
$('#pickSong').onclick = () => $('#audioIn').click();
$('#audioIn').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { await tx('audio', 'readwrite', s => s.put({blob:f, name:f.name}, 'song')) } catch { fail() }
  setSong(f, f.name); au.play().catch(() => {}) };
$('#rmSong').onclick = async () => { au.pause(); try { await tx('audio', 'readwrite', s => s.delete('song')) } catch {} setSong(null); toast('Song removed') };
tx('audio', 'readonly', s => s.get('song')).then(r => r && setSong(r.blob, r.name)).catch(() => {});
