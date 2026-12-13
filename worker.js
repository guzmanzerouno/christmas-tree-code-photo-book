// worker.js — renders the one-minute video on its own thread: the page never stalls and nobody watches a recording.
// Christmas Tree Code Photo Book · by Carlos Guzman · envynet.com · @guzmanzerouno (GitHub & Instagram)
// Free to use and adapt — keeping this author credit is a condition of the license (see LICENSE).

self.document = { createElement: () => new OffscreenCanvas(2, 2) };   // the engine only asks the page for a canvas to draw letters on
importScripts(...['arbolito.js', 'panel.js', 'video.js'].map(file => file + self.location.search));   // the same release as the page

let fonts = null, line = Promise.resolve();
function letters(css) {                         // the same typeface as the page, so the video looks like the screen
  return fonts || (fonts = (async () => {
    try {
      const sheet = await (await fetch(css)).text();
      const faces = (sheet.match(/@font-face\s*{[^}]*}/g) || []).filter(face => /U\+0000-00FF/i.test(face) || !/unicode-range/.test(face));
      await Promise.all(faces.map(face => {
        const weight = (/font-weight:\s*([^;]+);/.exec(face) || [0, '400'])[1].trim();
        const one = new FontFace('JetBrains Mono', `url(${/url\(([^)]+)\)/.exec(face)[1]})`, { weight });
        self.fonts.add(one);
        return one.load();
      }));
    } catch (e) { /* without the web font, the system monospace is used */ }
  })());
}

async function run(job) {
  const tag = { id: job.id, take: job.take };
  try {
    if (typeof VideoEncoder === 'undefined' || typeof OffscreenCanvas === 'undefined') throw new Error('this browser cannot encode video off screen');
    await letters(job.fontCss);
    const blob = await bake(job, done => postMessage(Object.assign({ progress: done }, tag)));
    postMessage(Object.assign({ blob }, tag));
  } catch (err) {
    postMessage(Object.assign({ error: String(err && err.message || err) }, tag));
  }
}
onmessage = event => { line = line.then(() => run(event.data)); };   // one at a time: there is a single engine in here
