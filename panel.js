// panel.js — the model behind the code panel and the HUD: which line of arbolito.js is "running" at each moment.
// No page elements in here, so the page and the video worker can both use it.
// Christmas Tree Code Photo Book · by Carlos Guzman · envynet.com · @guzmanzerouno (GitHub & Instagram)
// Free to use and adapt — keeping this author credit is a condition of the license (see LICENSE).

const code = { lines: [], toks: [], rows: [], at: {}, plan: [], tour: [], tourLen: 1, pos: 0, cur: -1, h: 16, top: 0 };

function tokens(line) {                         // one line → pieces [class, text] to color it
  const re = /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\b0x[\da-fA-F]+\b|\b\d[\d.]*(?:e[+-]?\d+)?\b)|\b(const|let|var|function|return|if|else|for|while|of|in|new|continue|break|true|false|null|undefined)\b|([A-Za-z_$][\w$]*)(?=\()|[A-Za-z_$][\w$]*/g;
  const out = [];
  let last = 0, m;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(['', line.slice(last, m.index)]);
    out.push([m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'k' : m[5] ? 'f' : '', m[0]]);
    last = re.lastIndex;
  }
  if (last < line.length) out.push(['', line.slice(last)]);
  return out;
}

function readCode(src) {                        // the file → its lines, their colored pieces and where each piece lives
  code.lines = src.trimEnd().split('\n');
  code.toks = code.lines.map(tokens);
  code.at = {};
  code.lines.forEach((l, i) => {                // where each piece starts and where it ends
    const m = /^(?:function|const|let) (\w+)/.exec(l);
    if (!m || code.at[m[1]]) return;
    let end = i;
    if (/[{[(,`]$/.test(l)) while (end < code.lines.length - 1 && !/^[}\])]/.test(code.lines[end])) end++;
    code.at[m[1]] = [(code.lines[i - 1] || '').startsWith('// ──') ? i - 1 : i, end];
  });
}

function plan() {                               // which lines "run" during each stretch of the script
  const A = code.at, segs = [];
  const seg = (t0, t1, name) => A[name] && segs.push([t0, t1, A[name][0], A[name][1]]);
  seg(0, 0.9, 'T');
  seg(0.9, 5.3, 'needles'); seg(5.3, 6.2, 'trunk'); seg(6.2, 7.4, 'garland'); seg(7.4, 8.7, 'baubles');
  seg(8.7, 10.2, 'lights'); seg(10.2, 11.8, 'gifts'); seg(11.8, T.photo ? T.photo[0] : T.msg, 'star');
  if (T.photo) { seg(T.photo[0], T.photo[0] + 1.1, 'portraits'); seg(T.photo[0] + 1.1, T.msg, 'medal'); }
  seg(T.msg, T.msg + 3.3, 'message');
  code.plan = segs;
  // after that, a slow looping tour of the engine
  const tour = ['frame', 'aim', 'director', 'project', 'floorPlane', 'core', 'splat', 'shade', 'twinkle', 'snowfall', 'medal', 'develop',
                'loadPhoto', 'star', 'message', 'resolve', 'halo', 'makeAtlas', 'FRAG', 'needles', 'garland', 'baubles', 'lights', 'gifts'];
  code.tour = tour.filter(name => A[name]).map(name => A[name]);
  code.tourLen = code.tour.reduce((sum, [a, b]) => sum + b - a + 1, 0) || 1;
}

function lineAt(t) {
  if (t < 0) return (code.at.T || [0])[0] + 1;
  for (const [t0, t1, a, b] of code.plan) if (t < t1) return mix(a, b, clamp((t - t0) / (t1 - t0)));
  const fresh = medals.find(m => t > m.print - 1.05 && t < m.print + 2.6);     // every new photo goes through its code again
  if (fresh && code.at.medal) return mix(code.at.medal[0], code.at.medal[1], clamp((t - fresh.print + 1.05) / 3.65));
  let k = (t - T.msg - 3.3) * 2.4 % code.tourLen;              // 2.4 lines per second
  for (const [a, b] of code.tour) {
    if (k < b - a + 1) return a + min(k, b - a);
    k -= b - a + 1;
  }
  return 0;
}

function stepCode(t, dt) {                      // the panel glides toward the running line; returns the line it highlights
  code.pos += (lineAt(t) - code.pos) * (1 - exp(-dt * 9));
  return round(code.pos);
}

function hudText(t) {                           // the three little readouts drawn over the scene
  const deg = ((cam.th * 180 / PI) % 360 + 360) % 360;
  return {
    clock: `t ${max(0, t).toFixed(2).padStart(5, '0')}s`,
    a: `rotation ${deg.toFixed(2).padStart(6, '0')}°     lights ${String(stats.lights).padStart(4)}`,
    b: `letters ${stats.letters.toLocaleString('en-US')}`,
  };
}
