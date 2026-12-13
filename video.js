// video.js — one frame of the video (film), the off-screen render to H.264 (bake) and a tiny MP4 writer.
// It runs in the page and in the worker: nothing here touches page elements.
// Christmas Tree Code Photo Book · by Carlos Guzman · envynet.com · @guzmanzerouno (GitHub & Instagram)
// Free to use and adapt — keeping this author credit is a condition of the license (see LICENSE).

const LIMIT = 60;                               // a video lasts one minute
const INK = { '': '#c9d1d9', k: '#ff7b72', f: '#79c0ff', n: '#ffa657', s: '#a5d6ff', c: '#6e7681' };
const even = v => round(v / 2) * 2;

// ── film: one frame of the video — the scene, the HUD and the code panel, just as on screen but without the buttons
function film(g, scene, box, hud, sign, fps, t) {
  const { s, w, top, panel, head, fs } = box, W = g.canvas.width;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#04050a'; g.fillRect(0, 0, W, g.canvas.height);
  g.drawImage(scene, (W - scene.width) >> 1, (round(top * s) - scene.height) >> 1);
  g.setTransform(s, 0, 0, s, 0, 0);             // from here on, drawing happens in screen points
  g.textBaseline = 'middle';
  // clock and HUD
  g.font = `400 10px ${FONT}`; g.textAlign = 'right'; g.fillStyle = '#f2b45c';
  g.fillText(hud.clock, w - 12, 17);
  if (t % 1.1 < 0.55) { g.beginPath(); g.arc(w - 21 - g.measureText(hud.clock).width, 16.5, 2.5, 0, TAU); g.fill(); }
  g.textAlign = 'left';
  g.font = `500 9.5px ${FONT}`; g.fillStyle = '#6e7681'; g.fillText(sign, 12, top - 44.6);
  g.font = `400 9.5px ${FONT}`; g.fillStyle = '#5a626d';
  g.fillText(hud.a, 12, top - 28.4); g.fillText(hud.b, 12, top - 14.1);
  if (!panel) return;                           // the version without code ends here: the scene fills the frame
  // code panel
  g.fillStyle = '#0a0d13'; g.fillRect(0, top, w, panel);
  g.fillStyle = '#161b23'; g.fillRect(0, top, w, 1); g.fillRect(0, top + head - 1, w, 1);
  g.font = `400 ${fs}px ${FONT}`;
  g.fillStyle = '#aeb6bf'; g.fillText('arbolito.js', 12, top + head / 2);
  const running = `running · ${fps} fps`, step = g.measureText('0000000000').width / 10;
  g.textAlign = 'right'; g.fillStyle = '#f2b45c'; g.fillText(running, w - 12, top + head / 2);
  g.beginPath(); g.arc(w - 12 - g.measureText(running).width - 8, top + head / 2 - 0.5, 2.5, 0, TAU); g.fill();
  const y0 = top + head, tall = panel - head, off = code.top - code.pos * code.h;
  g.save(); g.beginPath(); g.rect(0, y0, w, tall); g.clip();
  for (let i = max(0, floor(-off / code.h)); i < code.toks.length && off + i * code.h < tall; i++) {
    const y = y0 + off + i * code.h, mid = y + code.h / 2;
    if (i === code.cur) { g.fillStyle = 'rgba(125, 135, 150, .14)'; g.fillRect(0, y, w, code.h); }
    g.textAlign = 'right'; g.fillStyle = i === code.cur ? '#8b949e' : '#3a414b'; g.fillText(i + 1, 2.4 * fs, mid);
    g.textAlign = 'left';
    let x = 3.4 * fs;
    for (const [cls, text] of code.toks[i]) { g.fillStyle = INK[cls]; g.fillText(text, x, mid); x += text.length * step; }
  }
  for (const [from, to] of [[0, 0.13], [1, 0.8]]) {             // it fades at the top and bottom, like on screen
    const veil = g.createLinearGradient(0, y0 + tall * from, 0, y0 + tall * to);
    veil.addColorStop(0, '#0a0d13'); veil.addColorStop(1, 'rgba(10, 13, 19, 0)');
    g.fillStyle = veil; g.fillRect(0, y0 + tall * min(from, to), w, tall * abs(to - from));
  }
  g.restore();
}

// ── mp4: the encoded frames wrapped into a file any phone can play (one H.264 track, the index first, then the frames)
function mp4(samples, width, height, fps, description) {
  const scale = fps * 1000, delta = 1000, n = samples.length, span = n * delta;
  const u16 = v => [v >> 8 & 255, v & 255], u32 = v => [v >>> 24, v >> 16 & 255, v >> 8 & 255, v & 255];
  const text = s => Array.from(s, c => c.charCodeAt(0)), zeros = k => new Array(k).fill(0);
  const box = (type, ...parts) => {             // every piece of an MP4 is a box: its size, its four-letter name, its content
    const out = new Uint8Array(8 + parts.reduce((sum, part) => sum + part.length, 0));
    out.set(u32(out.length)); out.set(text(type), 4);
    let at = 8;
    for (const part of parts) { out.set(part, at); at += part.length; }
    return out;
  };
  const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);
  const table = (type, values) => full(type, 0, u32(values.length), values.flatMap(u32));
  const matrix = [...u32(0x10000), ...zeros(12), ...u32(0x10000), ...zeros(12), ...u32(0x40000000)];
  const sizes = samples.map(one => one.data.length), keys = samples.flatMap((one, i) => one.key ? [i + 1] : []);
  // if the encoder reorders frames, each one says how long after being decoded it must be shown
  const late = samples.map((one, i) => round(one.pts * scale / 1e6) - i * delta), shift = max(0, ...late.map(v => -v));
  const runs = [];
  for (const wait of late) {
    const last = runs[runs.length - 1];
    if (last && last[1] === wait + shift) last[0]++; else runs.push([1, wait + shift]);
  }
  const reordered = runs.length > 1 || runs[0][1] !== 0;
  const moov = base => {
    let at = base;
    const offsets = sizes.map(size => (at += size) - size);
    return box('moov',
      full('mvhd', 0, zeros(8), u32(scale), u32(span), u32(0x10000), u16(0x100), zeros(10), matrix, zeros(24), u32(2)),
      box('trak',
        full('tkhd', 3, zeros(8), u32(1), zeros(4), u32(span), zeros(16), matrix, u32(width << 16), u32(height << 16)),
        ...(shift ? [box('edts', full('elst', 0, u32(1), u32(span), u32(shift), u16(1), u16(0)))] : []),
        box('mdia',
          full('mdhd', 0, zeros(8), u32(scale), u32(span), u16(0x55c4), u16(0)),
          full('hdlr', 0, zeros(4), text('vide'), zeros(12), text('VideoHandler\0')),
          box('minf',
            full('vmhd', 1, zeros(8)),
            box('dinf', full('dref', 0, u32(1), full('url ', 1))),
            box('stbl',
              full('stsd', 0, u32(1), box('avc1', zeros(6), u16(1), zeros(16), u16(width), u16(height), u32(0x480000), u32(0x480000),
                zeros(4), u16(1), zeros(32), u16(24), [255, 255], box('avcC', description))),
              full('stts', 0, u32(1), u32(n), u32(delta)),
              ...(reordered ? [full('ctts', 0, u32(runs.length), runs.flatMap(([count, wait]) => [...u32(count), ...u32(wait)]))] : []),
              table('stss', keys),
              full('stsc', 0, u32(1), u32(1), u32(1), u32(1)),
              full('stsz', 0, u32(0), u32(n), sizes.flatMap(u32)),
              table('stco', offsets))))));
  };
  const ftyp = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const total = sizes.reduce((sum, size) => sum + size, 0), index = moov(ftyp.length + moov(0).length + 8);
  return new Blob([ftyp, index, new Uint8Array([...u32(8 + total), ...text('mdat')]), ...samples.map(one => one.data)], { type: 'video/mp4' });
}

// ── bake: the whole minute rendered off screen, frame by frame, as fast as the device allows — nobody watches a recording
async function bake(job, report) {
  const fps = 30, total = job.seconds * fps, scene = new OffscreenCanvas(2, 2);
  scene.style = {};                             // resize() sets a display size; off screen there is none
  if (!setupGL(scene)) throw new Error('no WebGL off screen');
  const full = job.height + job.box.panel, box = job.code ? job.box : Object.assign({}, job.box, { top: full, panel: 0 });
  resize(scene, job.width, job.code ? job.height : full, job.dpr);   // without the code panel, the tree gets the whole screen
  const width = even(job.width * job.dpr), height = even(full * job.dpr);
  const level = Math.ceil(width / 16) * Math.ceil(height / 16) > 8192 ? '33' : '28';   // H.264 level 4.0 covers ~2 megapixels; beyond that, 5.1
  let config = null;
  for (const profile of ['6400', '4d00', '42e0']) {                                     // High, Main, Constrained Baseline
    const tryOne = { codec: `avc1.${profile}${level}`, width, height, bitrate: job.bitrate, framerate: fps, avc: { format: 'avc' } };
    try { if ((await VideoEncoder.isConfigSupported(tryOne)).supported) { config = tryOne; break; } } catch (e) { /* not this one */ }
  }
  if (!config) throw new Error('no H.264 encoder');
  job.photos.forEach((rgba, k) => loadPhoto(rgba && new Uint8ClampedArray(rgba), 256, k));
  build(job.message, job.signed);
  readCode(job.source); plan();
  Object.assign(code, { h: job.lineH, top: job.lineTop, pos: 0, cur: -1 });
  const out = new OffscreenCanvas(width, height), g = out.getContext('2d', { alpha: false }), samples = [];
  let description = null, failed = null;
  const encoder = new VideoEncoder({
    output(chunk, meta) {
      const data = new Uint8Array(chunk.byteLength), extra = meta && meta.decoderConfig && meta.decoderConfig.description;
      chunk.copyTo(data);
      samples.push({ data, key: chunk.type === 'key', pts: chunk.timestamp });
      if (extra) description = new Uint8Array(extra.buffer ? extra.buffer.slice(extra.byteOffset, extra.byteOffset + extra.byteLength) : extra);
    },
    error(err) { failed = err; },
  });
  encoder.configure(config);
  for (let i = 0; i < total && !failed; i++) {
    const t = i / fps;
    view.fade = clamp(0.4 + t / 0.9);
    frame(t, 1 / fps);
    code.cur = stepCode(t, 1 / fps);
    film(g, scene, box, hudText(t), job.sign, 60, t);
    const picture = new VideoFrame(out, { timestamp: round(i * 1e6 / fps), duration: round(1e6 / fps) });
    encoder.encode(picture, { keyFrame: i % (fps * 2) === 0 });
    picture.close();
    while (encoder.encodeQueueSize > 6 && !failed) await new Promise(done => setTimeout(done, 2));   // don't outrun the encoder
    if (i % 15 === 0) { report(i / total); await new Promise(done => setTimeout(done, 0)); }
  }
  if (!failed) await encoder.flush();
  encoder.close();
  if (failed || !description || !samples.length) throw failed || new Error('the encoder gave nothing back');
  return mp4(samples, width, height, fps, description);
}
