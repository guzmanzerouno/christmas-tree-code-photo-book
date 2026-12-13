// app.js — the glue around arbolito.js: languages, photos, song, code panel, HUD and video.
// Christmas Tree Code Photo Book · by Carlos Guzman · envynet.com · @guzmanzerouno (GitHub & Instagram)
// Free to use and adapt — keeping this author credit is a condition of the license (see LICENSE).
const $ = id => document.getElementById(id);
const VERSION = document.currentScript ? new URL(document.currentScript.src).search : '';   // every file of one release carries the same stamp
const show = { on: false, waiting: false, t0: 0, last: 0, t: -1, fps: 60, frames: 0 };

// ───────── languages ─────────
const WORDS = {
  es: {
    lead: 'Un árbol de Navidad en 3D que se escribe solo, letra por letra.',
    photos: 'fotos', photo: 'foto', mirror: 'tu foto,<br>en letras', swap: 'cambiar', drop: 'quitar',
    hintEmpty: 'Opcional: sube hasta 3 fotos. Cada una se vuelve un adorno del árbol, dibujado con código.',
    hintFrame: 'Arrastra para encuadrar y acerca hasta que la cara llene el círculo: así se lee mejor.',
    hintBad: 'No pude abrir esa imagen; prueba con otra (JPG o PNG).',
    msgLabel: 'mensaje', subLabel: 'debajo', subHold: 'otra línea (opcional)', wish: 'FELIZ NAVIDAD 2026',
    tuneLoading: 'cargando canción…', tuneReady: 'lista · suena al encender', tuneOffline: 'sin conexión a SoundCloud',
    tuneBroken: 'no se pudo cargar; el árbol funciona igual', tunePlaying: 'sonando ♪', tunePaused: 'en pausa',
    tuneTap: 'tu navegador pide un toque: dale ▶ aquí abajo', tuneHush: 'El navegador dejó la canción en silencio: toca ♪ para oírla.',
    tuneDeaf: 'aquí no puede sonar: elige otra', tuneDeafNote: 'Esta canción viene protegida y aquí no puede sonar. Elige otra con ✎.',
    go: '▶  encender el arbolito', goTuning: 'afinando…', goTap: 'toca ▶ en la canción', skip: 'seguir sin música',
    fine: 'Tus fotos nunca salen de tu teléfono: todo se dibuja aquí mismo.',
    nogl: 'Este navegador no tiene WebGL activo,<br>y el arbolito lo necesita para dibujarse.',
    kMusic: 'música', kAgain: 'repetir', kEdit: 'cambiar fotos o mensaje', kFilm: 'descargar video', zoom: 'acercar la foto', lang: 'idioma',
    songPick: 'elegir canción', getIt: 'descarga', getItLabel: 'descargar el código en GitHub',
    filmGo: 'Grabando. Toca ■ para terminar; el video dura 1 minuto como máximo.', filmPaused: 'PAUSA',
    filmPause: 'pausar o seguir la grabación', filmStop: 'terminar y guardar el video', filmCut: 'No alcanzó a grabarse nada.',
    filmNo: 'Este navegador no puede grabar el video. Usa la grabación de pantalla del teléfono.',
    reelTitle: 'Tu video está listo', reelNote: 'Va sin sonido: ponle la canción al publicarlo.',
    bakeTitle: 'Preparando tu video…', bakeNote: 'Un minuto de tu árbol, sin sonido. Puedes seguir mirando mientras termina.',
    share: 'compartir', saveShare: 'guardar o compartir', save: 'guardar video', close: 'cerrar', withCode: 'con código', noCode: 'sin código',
  },
  en: {
    lead: 'A 3D Christmas tree that writes itself, letter by letter.',
    photos: 'photos', photo: 'photo', mirror: 'your photo,<br>in letters', swap: 'change', drop: 'remove',
    hintEmpty: 'Optional: add up to 3 photos. Each one becomes an ornament on the tree, drawn with code.',
    hintFrame: 'Drag to frame it, and zoom in until the face fills the circle: it reads better that way.',
    hintBad: 'I couldn\'t open that image; try another one (JPG or PNG).',
    msgLabel: 'message', subLabel: 'below', subHold: 'second line (optional)', wish: 'MERRY CHRISTMAS 2026',
    tuneLoading: 'loading song…', tuneReady: 'ready · plays when you start', tuneOffline: 'can\'t reach SoundCloud',
    tuneBroken: 'couldn\'t load; the tree works anyway', tunePlaying: 'playing ♪', tunePaused: 'paused',
    tuneTap: 'your browser needs one tap: press ▶ below', tuneHush: 'Your browser silenced the song: tap ♪ to hear it.',
    tuneDeaf: 'can\'t play here: pick another', tuneDeafNote: 'This song is copy-protected and can\'t play here. Pick another one with ✎.',
    go: '▶  light up the tree', goTuning: 'tuning up…', goTap: 'tap ▶ on the song', skip: 'continue without music',
    fine: 'Your photos never leave your phone: everything is drawn right here.',
    nogl: 'This browser doesn\'t have WebGL turned on,<br>and the tree needs it to draw itself.',
    kMusic: 'music', kAgain: 'replay', kEdit: 'change photos or message', kFilm: 'download video', zoom: 'zoom the photo', lang: 'language',
    songPick: 'choose the song', getIt: 'download', getItLabel: 'download the code on GitHub',
    filmGo: 'Recording. Tap ■ to finish; the video runs for 1 minute at most.', filmPaused: 'PAUSED',
    filmPause: 'pause or resume the recording', filmStop: 'stop and save the video', filmCut: 'Nothing was recorded.',
    filmNo: 'This browser can\'t record the video. Use your phone\'s screen recording instead.',
    reelTitle: 'Your video is ready', reelNote: 'It has no sound: add the song when you post it.',
    bakeTitle: 'Preparing your video…', bakeNote: 'One minute of your tree, without sound. Keep watching while it finishes.',
    share: 'share', saveShare: 'save or share', save: 'save video', close: 'close', withCode: 'with code', noCode: 'without code',
  },
  pt: {
    lead: 'Uma árvore de Natal em 3D que se escreve sozinha, letra por letra.',
    photos: 'fotos', photo: 'foto', mirror: 'sua foto,<br>em letras', swap: 'trocar', drop: 'remover',
    hintEmpty: 'Opcional: envie até 3 fotos. Cada uma vira um enfeite da árvore, desenhado com código.',
    hintFrame: 'Arraste para enquadrar e aproxime até o rosto preencher o círculo: assim se lê melhor.',
    hintBad: 'Não consegui abrir essa imagem; tente outra (JPG ou PNG).',
    msgLabel: 'mensagem', subLabel: 'abaixo', subHold: 'outra linha (opcional)', wish: 'FELIZ NATAL 2026',
    tuneLoading: 'carregando música…', tuneReady: 'pronta · toca ao acender', tuneOffline: 'sem conexão com o SoundCloud',
    tuneBroken: 'não carregou; a árvore funciona igual', tunePlaying: 'tocando ♪', tunePaused: 'em pausa',
    tuneTap: 'seu navegador pede um toque: aperte ▶ aqui embaixo', tuneHush: 'O navegador deixou a música em silêncio: toque ♪ para ouvir.',
    tuneDeaf: 'aqui não toca: escolha outra', tuneDeafNote: 'Esta música é protegida e aqui não consegue tocar. Escolha outra com ✎.',
    go: '▶  acender a árvore', goTuning: 'afinando…', goTap: 'toque ▶ na música', skip: 'continuar sem música',
    fine: 'Suas fotos nunca saem do seu telefone: tudo é desenhado aqui mesmo.',
    nogl: 'Este navegador não está com o WebGL ativo,<br>e a árvore precisa dele para se desenhar.',
    kMusic: 'música', kAgain: 'repetir', kEdit: 'trocar fotos ou mensagem', kFilm: 'baixar vídeo', zoom: 'aproximar a foto', lang: 'idioma',
    songPick: 'escolher a música', getIt: 'baixe', getItLabel: 'baixar o código no GitHub',
    filmGo: 'Gravando. Toque ■ para terminar; o vídeo dura no máximo 1 minuto.', filmPaused: 'PAUSA',
    filmPause: 'pausar ou continuar a gravação', filmStop: 'terminar e salvar o vídeo', filmCut: 'Nada chegou a ser gravado.',
    filmNo: 'Este navegador não consegue gravar o vídeo. Use a gravação de tela do telefone.',
    reelTitle: 'Seu vídeo está pronto', reelNote: 'Vai sem som: coloque a música ao publicar.',
    bakeTitle: 'Preparando seu vídeo…', bakeNote: 'Um minuto da sua árvore, sem som. Pode continuar assistindo enquanto termina.',
    share: 'compartilhar', saveShare: 'salvar ou compartilhar', save: 'salvar vídeo', close: 'fechar', withCode: 'com código', noCode: 'sem código',
  },
};
let lang = 'es';
const note = { tune: 'tuneLoading', go: 'go', hint: 'hintEmpty' };   // the notices that change on their own: we keep which one is showing, not its text
const say = key => WORDS[lang][key] || WORDS.es[key] || key;
const tune = key => { $('tune').textContent = say(note.tune = key); };
const cue = key => { $('go').textContent = say(note.go = key); };
const hint = key => { $('hint').textContent = say(note.hint = key); };

function speak(next) {                          // switches the whole page to another language
  const usual = Object.values(WORDS).map(words => words.wish), now = $('msg').value.trim().toUpperCase();
  lang = WORDS[next] ? next : 'en';
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-say]')) el.innerHTML = say(el.dataset.say);
  for (const el of document.querySelectorAll('[data-hold]')) el.placeholder = say(el.dataset.hold);
  for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label', say(el.dataset.label));
  for (const key of $('langs').children) key.classList.toggle('on', key.dataset.lang === lang);
  if (!now || usual.includes(now)) $('msg').value = say('wish');    // the default greeting changes with the language
  tune(note.tune); cue(note.go); hint(note.hint);
  $('empty-n').textContent = `${say('photo')} ${crop.k + 1}`;
  paintReel();
}
$('langs').addEventListener('click', e => {
  if (!e.target.dataset.lang) return;
  speak(e.target.dataset.lang);
  try { localStorage.setItem('arbolito.lang', lang); } catch (err) { /* private mode: nothing is saved */ }
});

// ───────── startup ─────────
async function boot() {
  const canvas = $('scene');
  let mine = '';
  try { mine = localStorage.getItem('arbolito.lang') || ''; } catch (e) { /* no storage */ }
  speak(mine || (navigator.language || 'en').slice(0, 2).toLowerCase());
  if (!setupGL(canvas)) return document.body.classList.add('nogl');
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { setupGL(canvas); layout(); });   // when coming back from the background
  build('', '');
  loadSong();
  loadCode();
  restore();
  try {
    await Promise.race([
      Promise.all([document.fonts.load('700 20px "JetBrains Mono"'), document.fonts.load('400 12px "JetBrains Mono"')]),
      new Promise(done => setTimeout(done, 2000)),
    ]);
    document.fonts.addEventListener('loadingdone', () => { if (!reel.on) layout(); });   // if the font arrives late, the atlas is redrawn
  } catch (e) { /* without the web font, the system monospace is used */ }
  layout();
  requestAnimationFrame(tick);
}

function layout(dpr) {
  const box = $('stage').getBoundingClientRect();
  if (box.width < 10 || box.height < 10) return;
  resize($('scene'), box.width, box.height, dpr);
  measureCode();
  drawPreview();
}
let relayout = 0;
addEventListener('resize', () => { clearTimeout(relayout); relayout = setTimeout(() => { if (!reel.on) layout(); }, 140); });

function tick(now) {
  requestAnimationFrame(tick);
  const dt = reel.held ? 0 : clamp((now - show.last) / 1000, 0.001, 0.25);   // with the recording paused, the tree holds still
  show.last = now;
  show.t = show.on ? ((reel.held || now) - show.t0) / 1000 : -1;
  view.fade = show.on ? clamp(0.4 + show.t / 0.9) : 0.6;
  frame(show.t, dt);
  if (dt) show.fps = mix(show.fps, 1 / dt, 0.06);
  paintHud();
  scrollCode(dt);
  if (reel.on) { film(reel.g, $('scene'), reel.box, hud, $('hud').firstElementChild.textContent, $('fps').textContent, show.t); if (filmed(show.t)) stopFilm(true); }
}

const hud = { clock: '', a: '', b: '' };
function paintHud() {
  Object.assign(hud, hudText(show.t));
  if (++show.frames % 2) return;
  $('clock-t').textContent = hud.clock; $('hud-a').textContent = hud.a; $('hud-b').textContent = hud.b;
  if (show.frames % 30 === 0) $('fps').textContent = round(show.fps);
}

// ───────── code panel: the real file, colored, with its "running" line (its model lives in panel.js) ─────────
async function loadCode() {
  let src = '';
  try { src = await (await fetch('arbolito.js' + VERSION)).text(); } catch (e) { return; }
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  readCode(src);
  $('lines').innerHTML = code.toks.map((toks, i) => `<div><i>${i + 1}</i><span>${
    toks.map(([cls, text]) => cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text)).join('')}</span></div>`).join('');
  code.rows = [...$('lines').children];
  measureCode();
  plan();
}
function measureCode() {
  if (!code.rows.length) return;
  code.h = code.rows[0].getBoundingClientRect().height || 16;
  code.top = $('scroll').clientHeight * 0.42 - code.h / 2;
}
function scrollCode(dt) {
  if (!code.rows.length) return;
  const cur = stepCode(show.t, dt);
  if (cur !== code.cur) {
    if (code.rows[code.cur]) code.rows[code.cur].classList.remove('on');
    if (code.rows[cur]) code.rows[cur].classList.add('on');
    code.cur = cur;
  }
  $('lines').style.transform = `translate3d(0,${(code.top - code.pos * code.h).toFixed(2)}px,0)`;
}

// ───────── gestures on the scene: dragging spins the tree, a tap brings the photo closer ─────────
const stage = $('stage'), drag = { id: null, x: 0, moved: 0, t0: 0, tm: 0, v: 0 };
stage.addEventListener('pointerdown', e => {
  if (!show.on || e.target.closest('#keys, #rec, #reel')) return;
  Object.assign(drag, { id: e.pointerId, x: e.clientX, moved: 0, t0: e.timeStamp, tm: e.timeStamp, v: 0 });
  cam.grab = true;
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, secs = max(0.004, (e.timeStamp - drag.tm) / 1000), turned = dx * 0.0085;
  drag.x = e.clientX; drag.tm = e.timeStamp; drag.moved += abs(dx);
  cam.th += turned;
  drag.v = mix(drag.v, turned / secs, 0.5);
});
const release = e => {
  if (e.pointerId !== drag.id) return;
  drag.id = null; cam.grab = false;
  if (drag.moved < 8 && e.timeStamp - drag.t0 < 400) return closeUp();
  cam.fling = e.timeStamp - drag.tm < 120 ? clamp(drag.v, -7, 7) : 0;
};
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', release);

function closeUp() {                            // move in on the portrait that faces the camera most, or go back
  const t = show.t;
  if (!medals.length || t < T.photo[1]) return;
  if (shot.on) { shot.until = t; return; }
  let best = 0, least = 9;
  medals.forEach((m, k) => {
    const d = abs(wrap(-PI / 2 - m.a - cam.th));
    if (d < least) { least = d; best = k; }
  });
  visit(best, t, 12);
}

// ───────── the photos: up to three, each with its own framing, and next to it how it will look in letters ─────────
const slots = [0, 1, 2].map(() => ({ img: null, zoom: 1, x: 0.5, y: 0.5 }));
const crop = { k: 0, touches: new Map(), span: 0, queued: false };            // k: the photo being framed
const ring = $('ring'), scratch = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });

function cropInto(g, n, slot) {                 // draws the square crop of a photo into an n×n canvas
  const img = slot.img, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = n / min(iw, ih) * slot.zoom;
  slot.x = clamp(slot.x, n / (2 * s * iw), 1 - n / (2 * s * iw));          // the photo always covers the circle
  slot.y = clamp(slot.y, n / (2 * s * ih), 1 - n / (2 * s * ih));
  g.clearRect(0, 0, n, n);
  g.drawImage(img, n / 2 - slot.x * iw * s, n / 2 - slot.y * ih * s, iw * s, ih * s);
}
function shrink(img) {                          // a copy of 1280 px at most: light to move around and kind to the phone's memory
  const k = min(1, 1280 / max(img.naturalWidth, img.naturalHeight)), copy = document.createElement('canvas');
  copy.width = max(1, round(img.naturalWidth * k)); copy.height = max(1, round(img.naturalHeight * k));
  copy.getContext('2d').drawImage(img, 0, 0, copy.width, copy.height);
  return copy;
}
function setImage(img, k = crop.k) {
  Object.assign(slots[k], { img, zoom: 1, x: 0.5, y: 0.5 });
  const mini = $('slots').children[k].firstElementChild;
  if (img) cropInto(mini.getContext('2d'), mini.width, slots[k]); else loadPhoto(null, 0, k);
  pick(k);
}
function pick(k) {                              // which of the three is being edited
  crop.k = k;
  [...$('slots').children].forEach((chip, i) => { chip.classList.toggle('on', i === k); chip.classList.toggle('has', !!slots[i].img); });
  for (const id of ['ring', 'mirror', 'tools']) $(id).classList.toggle('has', !!slots[k].img);
  $('zoom').value = slots[k].zoom;
  $('empty-n').textContent = `${say('photo')} ${k + 1}`;
  hint(slots.some(slot => slot.img) ? 'hintFrame' : 'hintEmpty');
  drawCrop();
}
function drawCrop() {
  const cv = $('crop'), g = cv.getContext('2d'), slot = slots[crop.k], mini = $('slots').children[crop.k].firstElementChild;
  g.clearRect(0, 0, cv.width, cv.height);
  if (slot.img) { cropInto(g, cv.width, slot); mini.getContext('2d').drawImage(cv, 0, 0, mini.width, mini.height); }
  if (crop.queued) return;
  crop.queued = true;
  requestAnimationFrame(() => { crop.queued = false; developPhoto(crop.k); drawPreview(); });
}
function developPhoto(k) {                      // crop → 256×256 → mosaics for the engine
  if (!slots[k].img) return loadPhoto(null, 0, k);
  const g = scratch.getContext('2d', { willReadFrequently: true });
  cropInto(g, 256, slots[k]);
  slots[k].rgba = g.getImageData(0, 0, 256, 256).data;          // the video worker gets this same crop
  loadPhoto(slots[k].rgba, 256, k);
}
function drawPreview() {                        // the same developing as the engine, but on a small canvas
  const cv = $('preview'), cols = 44, rows = 29, cw = 9, ch = 14, g = cv.getContext('2d');
  cv.width = cols * cw; cv.height = rows * ch;
  photo = photos[crop.k];
  if (!photo) return;
  g.font = `700 ${cw / 0.6}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const sub = new Float32Array(6);
  for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) {
    let r = 0, gr = 0, b = 0, hits = 0, flat = 0;
    for (let q = 0; q < 6; q++) {
      const u = (ix + SUB[q][0]) / cols * 2 - 1, v = (iy + SUB[q][1]) / rows * 2 - 1, d = hypot(u, v);
      sub[q] = 0;
      if (d >= 1) continue;
      hits++;
      if (d > 0.85) { sub[q] = 0.86; r += 0.8; gr += 0.61; b += 0.19; }
      else { flat++; sub[q] = develop(0.5 + u / 1.7, 0.5 + v / 1.7, 1); r += RGB[0]; gr += RGB[1]; b += RGB[2]; }
    }
    if (hits < 2) continue;
    const tint = k => `rgb(${r / hits * k | 0},${gr / hits * k | 0},${b / hits * k | 0})`;
    if (flat > 3) { g.fillStyle = tint(255 * PAPER); g.fillRect(ix * cw, iy * ch, cw, ch); }   // the photo is printed over its own color
    g.fillStyle = tint(255);
    g.fillText(String.fromCharCode(shapeOf(sub, 0)), (ix + 0.5) * cw, iy * ch + ch * 0.86);
  }
}

$('file').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { setImage(shrink(img)); URL.revokeObjectURL(url); };
  img.onerror = () => { hint('hintBad'); URL.revokeObjectURL(url); };
  img.src = url;
  e.target.value = '';
});
$('slots').addEventListener('click', e => {
  const chip = e.target.closest('button');
  if (!chip) return;
  pick([...$('slots').children].indexOf(chip));
  if (!slots[crop.k].img) $('file').click();                    // an empty slot opens the gallery right away
});
ring.addEventListener('click', () => { if (!slots[crop.k].img) $('file').click(); });
ring.addEventListener('pointerdown', e => {
  crop.touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (slots[crop.k].img) ring.setPointerCapture(e.pointerId);
});
ring.addEventListener('pointermove', e => {
  const was = crop.touches.get(e.pointerId), slot = slots[crop.k];
  if (!was || !slot.img) return;
  const iw = slot.img.naturalWidth || slot.img.width, ih = slot.img.naturalHeight || slot.img.height;
  const scale = ring.clientWidth / min(iw, ih) * slot.zoom;     // screen pixels per photo pixel
  if (crop.touches.size === 1) { slot.x -= (e.clientX - was[0]) / (scale * iw); slot.y -= (e.clientY - was[1]) / (scale * ih); }
  crop.touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (crop.touches.size === 2) {
    const [a, b] = [...crop.touches.values()], span = hypot(a[0] - b[0], a[1] - b[1]);
    if (crop.span) slot.zoom = clamp(slot.zoom * span / crop.span, 1, 4);
    crop.span = span;
    $('zoom').value = slot.zoom;
  }
  drawCrop();
});
const lift = e => { crop.touches.delete(e.pointerId); crop.span = 0; };
ring.addEventListener('pointerup', lift);
ring.addEventListener('pointercancel', lift);
ring.addEventListener('wheel', e => {
  const slot = slots[crop.k];
  if (!slot.img) return;
  e.preventDefault();
  slot.zoom = clamp(slot.zoom * exp(-e.deltaY * 0.002), 1, 4);
  $('zoom').value = slot.zoom;
  drawCrop();
}, { passive: false });
$('zoom').addEventListener('input', e => { slots[crop.k].zoom = +e.target.value; drawCrop(); });
$('swap').addEventListener('click', () => $('file').click());
$('drop').addEventListener('click', () => setImage(null));

function restore() {                            // the last thing you used on this phone
  try {
    const saved = JSON.parse(localStorage.getItem('arbolito') || 'null');
    if (!saved) return;
    if (saved.msg && !Object.values(WORDS).some(words => words.wish === saved.msg)) $('msg').value = saved.msg;   // the default greeting follows the language
    if (saved.sub) $('sub').value = saved.sub;
    (saved.photos || [saved.photo]).forEach((data, k) => {
      if (!data || k > 2) return;
      const img = new Image();
      img.onload = () => { setImage(img, k); pick(slots.findIndex(slot => slot.img)); };
      img.src = data;
    });
  } catch (e) { /* no storage: start from scratch */ }
}

// ───────── the song: SoundCloud's official player ─────────
const SONGS = [                                 // each one by its SoundCloud track number
  { id: 1676346657, name: 'Last Christmas', by: 'Wham!' },                     // 1-hour version, uploaded by Suit14
  { id: 252876256, name: 'Jingle Bell Rock', by: 'Bobby Helms' },
  { id: 718242412, name: 'It\'s Beginning to Look a Lot like Christmas', by: 'Michael Bublé' },
  { id: 259081430, name: 'Rockin\' Around the Christmas Tree', by: 'Brenda Lee' },
];
const TRACKS = 'https://api.soundcloud.com/tracks/';
const LOOK = { auto_play: false, hide_related: true, show_comments: false, show_user: false, show_reposts: false, show_teaser: false,
               sharing: false, buying: false, download: false, show_artwork: false, color: '#f2b45c' };
const song = { k: 0, widget: null, ready: false, playing: false, broken: false, deaf: false, quiet: false, played: false, watch: 0, ending: 0 };
function loadSong() {
  let saved = 0;
  try { saved = +localStorage.getItem('arbolito.song'); } catch (e) { /* no storage */ }
  $('pick').innerHTML = SONGS.map(one => `<option value="${one.id}">${one.name} · ${one.by}</option>`).join('');
  $('pick').addEventListener('change', e => pickSong(SONGS.findIndex(one => one.id === +e.target.value)));
  pickSong(max(0, SONGS.findIndex(one => one.id === saved)));
  const tag = document.createElement('script');
  tag.src = 'https://w.soundcloud.com/player/api.js';
  tag.onerror = () => { song.broken = true; tune('tuneOffline'); };
  tag.onload = () => {
    const frame = $('sc'), E = SC.Widget.Events;
    frame.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(TRACKS + SONGS[song.k].id) + '&' +
      Object.entries(LOOK).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
    const w = song.widget = SC.Widget(frame);
    w.bind(E.READY, arrive);
    w.bind(E.PLAY, () => playing(true));
    w.bind(E.PAUSE, () => playing(false));
    w.bind(E.FINISH, () => {                    // when it ends, it starts over
      w.seekTo(0); w.play();
      clearTimeout(song.watch); song.watch = setTimeout(listen, 2500);
    });
    w.bind(E.ERROR, () => {
      song.broken = true;
      $('go').disabled = false;
      tune('tuneBroken');
      if (show.waiting) begin();
    });
  };
  document.head.appendChild(tag);
}
function pickSong(k) {                          // switches songs inside the same player
  const one = SONGS[song.k = k];
  $('pick').value = one.id;
  $('sc').title = `${one.name} · SoundCloud`;
  $('song').firstElementChild.textContent = `♪ ${one.by} · ${one.name}\u00a0\u00a0\u00a0\u00a0♪ ${one.by} · ${one.name}`;
  try { localStorage.setItem('arbolito.song', one.id); } catch (e) { /* private mode: nothing is saved */ }
  if (!song.widget) return;                     // the player doesn't exist yet: it will be born with this song already
  Object.assign(song, { ready: false, broken: false, deaf: false, quiet: false });
  playing(false);
  tune('tuneLoading');
  $('go').disabled = true;                      // one moment: don't let the tree light up with the song half loaded
  setTimeout(() => { if (SONGS[song.k] === one) $('go').disabled = false; }, 8000);
  song.widget.load(TRACKS + one.id, Object.assign({ callback: arrive }, LOOK));
}
function arrive() {                             // the song is in the player now
  Object.assign(song, { ready: true, played: false });
  $('go').disabled = false;
  tune('tuneReady');
  rehearse();
  inspect();
}
// Official uploads come locked (DRM): they only play where the browser knows how to unlock them, and on a secure page.
function inspect() {
  const one = SONGS[song.k];
  song.widget.getCurrentSound(async info => {
    const forms = info && info.media && info.media.transcodings || [];
    if (!forms.length || forms.some(form => !/encrypted/.test(form.format.protocol))) return;
    const can = await unlockable();
    if (can || SONGS[song.k] !== one) return;
    song.deaf = true;
    tune('tuneDeaf');
  });
}
async function unlockable() {                   // can this browser unlock protected songs?
  if (!window.isSecureContext || !navigator.requestMediaKeySystemAccess) return !!window.WebKitMediaKeys;
  const audio = [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }];
  for (const [system, init] of [['com.widevine.alpha', 'cenc'], ['com.apple.fps', 'sinf'], ['com.apple.fps', 'cenc'], ['com.microsoft.playready', 'cenc']]) {
    try { await navigator.requestMediaKeySystemAccess(system, [{ initDataTypes: [init], audioCapabilities: audio }]); return true; } catch (e) { /* not this one */ }
  }
  return !!window.WebKitMediaKeys;
}
// Safari only lets sound through when it starts inside a tap, and the first time the song takes a while to load: by the
// time it arrives the tap is over and it stays mute. So the song is rehearsed in silence when the page opens: it stays loaded.
function rehearse() {
  song.quiet = true;                            // while the rehearsal lasts, its play and pause events don't count
  song.widget.setVolume(0); song.widget.play();
  clearTimeout(song.ending);
  song.ending = setTimeout(settle, 3500);
}
function settle() {                             // end of the rehearsal: pause, back to the start and volume up
  if (song.quiet !== true) return;
  song.quiet = 'closing';
  song.widget.pause(); song.widget.seekTo(0); song.widget.setVolume(100);
  setTimeout(() => { if (song.quiet === 'closing') song.quiet = false; }, 600);
}
function sound() {                              // really make sound; it only works when called inside a tap
  const w = song.widget;
  song.quiet = false;
  document.body.classList.remove('hush');
  w.setVolume(90); w.setVolume(100);            // moving the volume inside the tap is what Safari takes as permission
  w.play();
}
function strike() {                             // the song starts from the beginning with the volume up
  if (!song.ready || song.broken) return false;
  const rewind = song.played || song.quiet === true;
  sound();
  if (rewind) song.widget.seekTo(0);
  song.played = true;
  clearTimeout(song.watch);
  song.watch = setTimeout(listen, 2400);
  return true;
}
function listen() {                             // is it really advancing? If the browser silenced it, we say how to turn it on
  if (!show.on || song.broken) return;
  song.widget.getPosition(before => setTimeout(() => song.widget.getPosition(after => {
    if (song.playing && after - before > 150) { song.deaf = false; return; }
    if (song.deaf) return toast('tuneDeafNote');
    document.body.classList.add('hush');
    toast('tuneHush');
  }), 700));
}
function playing(on) {
  if (song.quiet) { if (on) settle(); return; }
  song.playing = on;
  document.body.classList.toggle('music', on);
  $('k-music').classList.toggle('off', !on);
  tune(on ? 'tunePlaying' : song.deaf ? 'tuneDeaf' : 'tunePaused');
  if (on && show.waiting) begin();
}

// ───────── lighting up ─────────
function prepare() {
  const text = ($('msg').value.trim() || say('wish')).toUpperCase().slice(0, 22), signed = $('sub').value.trim().slice(0, 32);
  const kept = slots.map((slot, k) => {
    developPhoto(k);
    return slot.img ? scratch.toDataURL('image/jpeg', 0.86) : null;
  });
  build(text, signed);
  plan();
  show.kept = kept;
  try { localStorage.setItem('arbolito', JSON.stringify({ msg: text, sub: signed, photos: kept })); } catch (e) { /* private mode: nothing is saved */ }
}
function begin() {
  show.waiting = false; show.on = true;
  show.t0 = performance.now();
  document.body.classList.remove('stuck');
  document.body.classList.add('live');
  $('go').disabled = false; cue('go');
  setTimeout(prebake, 1200);                    // the video starts cooking by itself, in the background
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* optional */ }
}
function again() {                              // the tree builds itself again from scratch
  build(MESSAGE, SIGNED);
  plan();
  show.t0 = performance.now();
}
$('go').addEventListener('click', () => {
  const withSong = strike();                                      // inside the tap, so the phone lets it play
  $('msg').blur(); $('sub').blur();
  prepare();
  if (!withSong || song.playing || song.deaf) return begin();     // no song to wait for: the tree starts right away
  show.waiting = true;
  $('go').disabled = true; cue('goTuning');
  setTimeout(() => {
    if (!show.waiting) return;
    document.body.classList.add('stuck');
    cue('goTap'); tune('tuneTap');
  }, 1800);
});
$('skip').addEventListener('click', begin);

$('k-music').addEventListener('click', () => {
  if (!song.ready || song.broken) return;
  if (song.playing && !document.body.classList.contains('hush')) song.widget.pause(); else sound();
});
$('k-again').addEventListener('click', () => { strike(); again(); });
$('k-edit').addEventListener('click', () => {
  show.on = false;
  $('reel').classList.remove('on');
  document.body.classList.remove('live');
});

// ───────── video: a worker renders the minute in the background as soon as the tree lights up; ⤓ just hands it over ─────────
// Two takes of the same minute: one with the code panel, as on screen, and one with the tree alone filling the phone screen.
const reel = { mode: 'bake', sig: '', id: 0, pick: 0, worker: null, takes: [{ code: true, state: 'idle' }, { code: false, state: 'idle' }],
               on: false, keep: false, held: 0, sang: false, g: null, tape: null, chunks: [], box: null, label: '' };
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&display=swap';
const PHONE = matchMedia('(pointer: coarse)').matches;          // on a phone, sharing is the way into the photo gallery

function toast(key) {
  $('toast').textContent = say(key);
  $('toast').classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('toast').classList.remove('on'), 4200);
}
function frameBox(s) {                          // where everything sits on screen, in screen points: the video copies it
  const scene = $('stage').getBoundingClientRect(), panel = $('code').getBoundingClientRect();
  return { s, w: scene.width, top: scene.height, panel: panel.height, head: $('code').firstElementChild.getBoundingClientRect().height,
           fs: parseFloat(getComputedStyle($('code')).fontSize) };
}
function forget(take) {                         // drops a take's file
  if (take.url) URL.revokeObjectURL(take.url);
  Object.assign(take, { state: 'idle', progress: 0, url: '', file: null });
}
function prebake() {                            // by the time someone taps ⤓, the videos are already waiting
  if (reel.mode !== 'bake' || !show.on) return;
  if (!code.lines.length) return setTimeout(prebake, 600);       // the code panel isn't loaded yet
  const box = frameBox(2), sig = JSON.stringify([MESSAGE, SIGNED, box, show.kept]);
  if (sig === reel.sig && reel.takes.every(take => take.state !== 'failed')) return;   // same tree as before: those videos still stand
  if (reel.worker) reel.worker.terminate();
  reel.takes.forEach(forget);
  Object.assign(reel, { sig, id: reel.id + 1 });
  try { reel.worker = new Worker('worker.js' + VERSION); } catch (e) { reel.mode = 'tape'; return; }
  reel.worker.onmessage = event => heard(event.data);
  reel.worker.onerror = () => heard({ id: reel.id, take: 0, error: 'worker' });
  reel.takes.forEach((take, k) => {             // the worker takes them one after the other
    const shots = slots.map(slot => slot.img && slot.rgba ? slot.rgba.buffer.slice(0) : null);
    take.state = 'baking';
    reel.worker.postMessage({
      id: reel.id, take: k, code: take.code, width: box.w, height: box.top, dpr: 2, box, lineH: code.h, lineTop: code.top, photos: shots,
      message: MESSAGE, signed: SIGNED, sign: $('hud').firstElementChild.textContent, seconds: LIMIT,
      bitrate: clamp(box.w * (box.top + box.panel) * 9.6, 2e6, 6e6), source: code.lines.join('\n'), fontCss: FONT_CSS,
    }, shots.filter(Boolean));
  });
  paintReel();
}
function heard(msg) {                           // news from the worker: progress, a finished file, or that it can't
  if (msg.id !== reel.id) return;
  const take = reel.takes[msg.take];
  if (msg.progress !== undefined) take.progress = msg.progress;
  else if (msg.blob) offer(msg.blob, 'video/mp4', take);
  else {                                        // this browser can't do it off screen: fall back to recording what's on screen
    reel.worker.terminate(); reel.worker = null;
    reel.takes.forEach(one => { one.state = 'failed'; });
    Object.assign(reel, { mode: 'tape', pick: 0 });
    if ($('reel').classList.contains('on')) { $('reel').classList.remove('on'); startTape(); }
  }
  if (reel.worker && reel.takes.every(one => one.file)) { reel.worker.terminate(); reel.worker = null; }
  paintReel();
}
function offer(blob, kind, take) {              // a file, ready to save or share
  const name = `christmas-tree-2026${take.code ? '-code' : ''}.${kind.includes('mp4') ? 'mp4' : 'webm'}`;
  if (take.url) URL.revokeObjectURL(take.url);
  Object.assign(take, { state: 'ready', progress: 1, url: URL.createObjectURL(blob), file: new File([blob], name, { type: kind }) });
}
function paintReel() {                          // the little sheet: which take, and either "preparing… 63%" or "ready"
  const take = reel.takes[reel.pick], ready = !!take.file, done = round((take.progress || 0) * 100);
  const canShare = ready && !!(navigator.canShare && navigator.canShare({ files: [take.file] }));
  $('k-film').classList.toggle('ready', reel.takes.some(one => one.file));
  $('reel').classList.toggle('busy', !ready);
  $('reel-kinds').hidden = reel.mode !== 'bake';
  [...$('reel-kinds').children].forEach((key, k) => key.classList.toggle('on', k === reel.pick));
  $('reel-title').textContent = ready ? say('reelTitle') : `${say('bakeTitle')} ${done}%`;
  $('reel-note').textContent = say(ready ? 'reelNote' : 'bakeNote');
  $('reel-bar').firstElementChild.style.width = `${done}%`;
  $('reel-share').hidden = !canShare;
  $('reel-share').textContent = say(PHONE ? 'saveShare' : 'share');
  $('reel-save').hidden = canShare && PHONE;     // a phone's "download" lands in Files; sharing is what reaches the gallery
  if (ready) Object.assign($('reel-save'), { href: take.url, download: take.file.name });
}
function wantFilm() {                           // ⤓: hand over the video, or show how far along it is
  if (!show.on || reel.on) return;
  if (reel.mode === 'bake' && reel.takes.every(take => take.state === 'idle' || take.state === 'failed')) prebake();
  if (reel.mode === 'tape' && !reel.takes[0].file) return startTape();
  paintReel();
  $('reel').classList.add('on');
}

// the old way, only for browsers that can't encode off screen: record what's on screen while the tree builds itself again
function startTape() {
  if (reel.on || !show.on) return;
  const kinds = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const cv = $('reel-canvas'), kind = window.MediaRecorder && cv.captureStream && kinds.find(k => MediaRecorder.isTypeSupported(k));
  if (!kind) return toast('filmNo');
  $('reel').classList.remove('on');
  layout(2);                                    // 2 pixels per point: crisp letters and a light frame for the encoder
  reel.box = frameBox(view.dpr);
  cv.width = even(reel.box.w * view.dpr); cv.height = even((reel.box.top + reel.box.panel) * view.dpr);
  reel.g = cv.getContext('2d', { alpha: false });
  try {
    reel.tape = new MediaRecorder(cv.captureStream(30), { mimeType: kind, videoBitsPerSecond: clamp(cv.width * cv.height * 4, 3e6, 8e6) });
  } catch (e) { layout(); return toast('filmNo'); }
  reel.chunks = [];
  reel.tape.ondataavailable = e => { if (e.data && e.data.size) reel.chunks.push(e.data); };
  reel.tape.onstop = cut;
  strike(); again();                            // the video tells the whole story: song and tree start over
  Object.assign(reel, { on: true, keep: true, held: 0 });
  $('rec').classList.remove('paused');
  document.body.classList.add('filming');
  toast('filmGo');
  frame(0, 1 / 60); Object.assign(hud, hudText(0));
  film(reel.g, $('scene'), reel.box, hud, $('hud').firstElementChild.textContent, $('fps').textContent, 0);   // a first frame, so the tape doesn't start on black
  reel.tape.start(1000);
}
function filmed(t) {                            // keeps the counter and says when the minute is up
  const secs = min(LIMIT, floor(t)), label = `${reel.held ? say('filmPaused') : 'REC'} ${floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} / 1:00`;
  if (label !== reel.label) $('rec-t').textContent = reel.label = label;
  return t >= LIMIT;
}
function pauseFilm() {                          // pause or resume: the tape, the tree and the song stop together
  if (!reel.on) return;
  try {
    if (reel.held) {
      show.t0 += performance.now() - reel.held;
      reel.held = 0;
      reel.tape.resume();
      if (reel.sang) song.widget.play();
    } else {
      reel.tape.pause();
      reel.held = performance.now();
      reel.sang = song.playing;
      if (reel.sang) song.widget.pause();
    }
  } catch (e) { /* if the browser can't pause the tape, it keeps recording */ }
  $('rec').classList.toggle('paused', !!reel.held);
}
function stopFilm(keep) {
  if (!reel.on) return;
  if (reel.held) pauseFilm();                   // if it was paused, the tree and the song pick up where they left off
  Object.assign(reel, { on: false, keep });
  document.body.classList.remove('filming');
  try { reel.tape.stop(); } catch (e) { cut(); }
}
function cut() {                                // the tape is done: the file is put together and offered for saving
  layout();
  if (!reel.keep || !reel.chunks.length) return toast('filmCut');
  const kind = (reel.tape.mimeType || reel.chunks[0].type || 'video/webm').split(';')[0];
  offer(new Blob(reel.chunks, { type: kind }), kind, reel.takes[0]);
  reel.chunks = [];
  paintReel();
  $('reel').classList.add('on');
}
$('k-film').addEventListener('click', wantFilm);
$('rec-pause').addEventListener('click', pauseFilm);
$('rec-stop').addEventListener('click', () => stopFilm(true));
$('reel-close').addEventListener('click', () => $('reel').classList.remove('on'));
$('reel-kinds').addEventListener('click', e => {
  const k = [...$('reel-kinds').children].indexOf(e.target.closest('button'));
  if (k < 0) return;
  reel.pick = k;
  paintReel();
});
$('reel-share').addEventListener('click', () => {
  navigator.share({ files: [reel.takes[reel.pick].file], title: document.title }).catch(() => { /* the share sheet was closed */ });
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopFilm(true); });   // no screen means no frames: what was recorded is saved

// ───────── no page zoom: it behaves like an app, so pinching never resizes the page (the photo cropper has its own pinch) ─────────
for (const name of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(name, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });      // trackpad pinch on a computer

boot();
