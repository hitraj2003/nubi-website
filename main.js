const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, story = $('.story'), box = $('.notch'), body = $('.notch .body'), ruler = $('.measure .body'), tells = $$('.tell'), spots = $('.spots'), win = $('.win');
const calm = matchMedia('(prefers-reduced-motion:reduce)'), TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, part = (v, a, b) => clamp((v - a) / (b - a));
const soft = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, silk = t => t * t * t * (t * (t * 6 - 15) + 10);
const say = t => { $('[role=status]').textContent = t; };
const icon = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#${n}"/></svg>`;

/* ---------- the four example agents, and what you did ---------- */
const AGENTS = { shop: ['claude', 'work', 'Writing basket.test.ts'], docs: ['codex', 'ask', 'npm run build-docs'], orders: ['claude', 'work', 'Reading the old order files'], login: ['claude', 'bad', 'Editing build.ts'] };
const WORDS = { ask: 'Needs you', work: 'Working', bad: 'May be stuck' }, LAMP = { ask: '#ff9640', work: '#4cd964', bad: '#ff6961' };
const did = { pick: '', docs: '', looked: false, terminal: false };
const out_ = new Set(), pc = { wifi: true, bt: true, night: false, awake: false, volume: 42, bright: 100 };
let tab = 'sessions', tool = 'day', form = 'Bullets', sum = '128×4.5', hour = 1, playing = false, second = 21, shut = false, tuck = false;
const press = v => `aria-pressed="${!!v}"`;
let agent = 'orders', scene = -1, open = false, full = false;
/* what waits for an answer. By morning the terminal has asked instead, so nobody is left waiting */
const state = k => k === 'orders' ? (did.pick || scene === LAST ? 'work' : 'ask') : k === 'docs' ? (did.docs || scene === LAST ? 'work' : 'ask') : AGENTS[k][1];

/* ---------- the notch ---------- */
const TABS = [['controls', 'Controls'], ['music', 'Music'], ['tools', 'Tools'], ['sessions', 'Sessions'], ['usage', 'Usage']], PLACE = { sessions: 1, usage: 2, music: 3, controls: 4 };
function pane(show = tab) {
  const waiting = Object.keys(AGENTS).filter(k => state(k) === 'ask').length;
  return `<div class="in"><div class="tabs" role="group" aria-label="Tabs">${TABS.map(([t, w]) => `<button type="button" data-tab="${t}" ${press(t === show)}${t === show ? '' : ` aria-label="${w}"`}>${icon(t)}${t === show ? w : ''}${t === 'sessions' && waiting ? `<em>${waiting}</em>` : ''}</button>`).join('')}</div>${PANES[show]()}</div>`;
}
function sessions() {
  const st = state(agent), [mark, , now] = AGENTS[agent];
  return `<div class="chips" role="group" aria-label="Agents">${Object.keys(AGENTS).map(k => `<button type="button" data-agent="${k}" data-lamp="${state(k)}" aria-pressed="${k === agent}"><i></i>${k}<span class="hide">, ${WORDS[state(k)]}</span></button>`).join('')}</div>
<div class="pane"><div class="who">${icon(mark, mark)}${agent}<span class="is" data-lamp="${st}"><i></i>${WORDS[st]}</span></div>${st === 'ask' && agent === 'docs'
    ? `<p class="now">Now it wants to run a command</p><p class="cmd">${now}</p><div class="row"><button type="button" class="yes" data-may="Allowed">Allow</button><button type="button" data-may="Denied">Deny</button></div>`
    : st === 'ask' ? `<p class="big">Which database should the new service use?</p><div class="picks">${[['Postgres', 'Already runs in production'], ['SQLite', 'One file, no server'], ['JSON files', 'Keep what is there']].map(([b, s]) => `<button type="button" data-pick="${b}"><b>${b}</b><span>${s}</span></button>`).join('')}</div>`
    : st === 'bad' ? `<p class="log">Ran npm run build, <b>failed 3 times</b></p><p class="now">${now}</p><div class="row"><button type="button" data-term>${did.terminal && innerWidth <= 1180 ? 'On your PC, this opens the terminal' : 'Open terminal'}</button></div>`
      : (agent === 'orders' && did.pick ? `<p class="log">You picked ${did.pick}</p>` : agent === 'docs' && did.docs ? `<p class="log">You ${did.docs === 'Allowed' ? 'allowed' : 'said no to'} <code>${now}</code></p>` : '') + `<p class="now">${agent !== 'docs' ? now : did.docs === 'Allowed' ? 'Running it' : 'Thinking'}</p>`}</div>`;
}
const PANES = {
  sessions,
  usage() {
    const f = forecast(), X = x => (x * 60).toFixed(1), Y = v => (100 - .84 * v).toFixed(1);
    const graph = (label, used, fore, x, y) => `<svg class="graph" viewBox="0 0 300 104" role="img" aria-label="${label}"><path class="lim" d="M0 16H300"/><path class="base" d="M0 100H300"/><path class="fore" d="${fore}"/><path class="used" d="${used}"/><circle cx="${x}" cy="${y}" r="5"/></svg>`;
    return `<div class="pane two"><div class="${f.late ? 'late' : ''}"><div class="who">${icon('claude', 'claude')}Claude</div><p class="big">${f.late ? 'Runs out around ' + at(f.out) : 'Enough for this session'}</p><p class="soft">Resets at 02:21</p>${graph(`${Math.round(f.used)}% used, with a forecast`, `M0 100${hour > 2 ? `L${X(2)} ${Y(24)}` : ''}L${X(hour)} ${Y(f.used)}`, `M${X(hour)} ${Y(f.used)}L${X(f.end)} ${Y(f.used + f.rate * (f.end - hour))}`, X(hour), Y(f.used))}<p class="ends"><span>21:21</span><b>${Math.round(f.used)}% used</b><span>02:21</span></p></div>
<div class="other"><div class="who">${icon('codex', 'codex')}Codex</div><p class="big">Enough for this session</p><p class="soft">Resets at 02:21</p>${graph('7% used, with a forecast', `M0 100L${X(hour)} 94`, `M${X(hour)} 94L300 ${(100 - 6 * 5 / hour).toFixed(1)}`, X(hour), 94)}<p class="ends"><span>21:21</span><b>7% used</b><span>02:21</span></p></div></div>`;
  },
  tools: () => `<div class="chips" role="group" aria-label="Tools"><button type="button" data-tool="day" ${press(tool === 'day')}>Daily summary</button><button type="button" data-tool="calc" ${press(tool === 'calc')}>Calculator</button></div><div class="pane">` + (tool === 'day'
    ? `<div class="chips" role="group" aria-label="Format">${['Bullets', 'Standup', 'Chat message'].map(f => `<button type="button" data-form="${f}" ${press(f === form)}>${f}</button>`).join('')}</div><div class="write"><div class="ticks" role="group" aria-label="What goes in">${work().map(([k, t]) => `<button type="button" role="checkbox" aria-checked="${!out_.has(k)}" data-tick="${k}"><i></i>${t}</button>`).join('')}</div><div><p class="typed">${summary()}</p><div class="row"><button type="button" class="yes" data-copy>Copy</button></div></div></div>`
    : `<div class="calc"><div><p class="sum">${sum || '0'}</p><p class="ans">= ${calc()}</p></div><div class="keys">${[...'789÷456×123−C0.+'].map(k => `<button type="button" data-k="${k}"${'÷×−+'.includes(k) ? ' class="op"' : ''}>${k}</button>`).join('')}</div></div>`) + '</div>',
  controls() {
    const tile = (k, i, name, sub) => `<button type="button" data-flip="${k}" ${press(pc[k])}>${icon(i)}<b>${name}</b><span>${sub || (pc[k] ? 'On' : 'Off')}</span></button>`;
    const slide = (k, name, min) => `<label><b>${name}</b><output>${pc[k]}%</output><input type="range" min="${min}" max="100" value="${pc[k]}" data-level="${k}" style="--v:${(pc[k] - min) / (100 - min) * 100}%"></label>`;
    return `<div class="tiles">${tile('wifi', 'wifi', 'Wi-Fi')}${tile('bt', 'bt', 'Bluetooth')}${tile('night', 'night', 'Night light')}${tile('awake', 'awake', 'Awake')}${slide('volume', 'Volume', 0)}${slide('bright', 'Brightness', 30)}</div>`;
  },
  music() {
    const l = Math.min(LINES.length - 1, Math.floor(second / 12));
    return `<div class="pane song"><div class="cover"><svg viewBox="0 0 120 112" aria-hidden="true"><use href="#ghost"/><g fill="#fff"><ellipse cx="49" cy="64" rx="5.500" ry="1.200"/><ellipse cx="71" cy="64" rx="5.500" ry="1.200"/></g></svg></div><div><p class="big">Nobody Needs Me</p><p class="soft">The Example Band</p><div class="bar"><i style="width:${(second / .6).toFixed(1)}%"></i></div><div class="deck"><button type="button" class="back" data-song="0" aria-label="Back to the start">${icon('skip')}</button><button type="button" data-play aria-label="${playing ? 'Pause' : 'Play'}">${icon(playing ? 'pause' : 'play')}</button><button type="button" data-song="${(l + 1) % LINES.length * 12}" aria-label="Next line">${icon('skip')}</button></div></div><div class="words">${LINES.map((t, i) => `<p class="${i === l ? 'now' : ''}">${t}</p>`).join('')}</div></div>`;
  }
};
const LINES = ['The fan is low, the light is too', 'Four windows, nothing due', 'One turns orange, I say yes', 'It goes back green, and so do I', 'Nobody needs me for a while'];
const at = h => { const m = Math.round(1281 + h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function forecast() { const rate = hour < 2 ? 12 : 30, used = hour < 2 ? 12 * hour : 24 + 30 * (hour - 2), out = hour + (100 - used) / rate; return { rate, used, out, late: out < 5, end: Math.min(5, out) }; }
const work = () => [['service', did.pick ? `Chose ${did.pick} for the new service` : 'Planned the new orders service'], ['tests', 'Added tests for the basket'], ['build', did.terminal ? 'Found out why the login build fails' : 'Looked into the failing login build']];
function summary() {
  const d = work().filter(([k]) => !out_.has(k)).map(x => x[1]), low = d.map(t => t[0].toLowerCase() + t.slice(1)), next = out_.has('build') ? 'finish the new service' : 'fix the login build';
  if (!d.length) return 'Tick something first.';
  const list = low.length > 1 ? low.slice(0, -1).join(', ') + ' and ' + low.at(-1) : low[0];
  return form === 'Bullets' ? d.map(t => '- ' + t).join('\n') : form === 'Standup' ? `Done: ${low.join(', ')}.\nNext: ${next}.\nBlocked by: nothing.` : `Quick update: today I ${list}. Next I ${next}.`;
}
function calc() { // numbers and four signs, worked out without eval
  const p = sum.match(/\d*\.?\d+|[÷×−+]/g) || ['0'], sign = x => /[÷×−+]/.test(x);
  while (p.length > 1 && sign(p.at(-1))) p.pop(); if (sign(p[0])) p.unshift('0');
  for (const set of ['÷×', '−+']) for (let i = 1; i < p.length;) { if (!set.includes(p[i])) { i += 2; continue; } const a = +p[i - 1], b = +p[i + 1]; p.splice(i - 1, 3, String(p[i] === '÷' ? a / b : p[i] === '×' ? a * b : p[i] === '−' ? a - b : a + b)); }
  return Number.isFinite(+p[0]) ? +(+p[0]).toPrecision(8) : 'not a number';
}

const STRIP = `<div class="in closed"><button type="button" data-notch aria-label="Open the notch">${icon('claude', 'claude')}12%<i></i>${icon('codex', 'codex')}7%</button></div>`;
let target = { w: 644, h: 280 }, grow;
function measure(t) { ruler.innerHTML = pane(t); const r = ruler.getBoundingClientRect(); target = { w: r.width, h: r.height }; }
function draw(move = true) {
  const wide = full && !shut;
  const from = body.getBoundingClientRect(), el = document.activeElement, had = body.contains(el), key = had && [...el.attributes].find(a => a.name.startsWith('data-') && a.name !== 'data-lamp');
  grow?.cancel(); body.classList.toggle('open', wide); body.innerHTML = wide ? pane() : STRIP; measure(); const to = body.getBoundingClientRect();
  if (had) ($(`[${key?.name}="${key?.value}"]`, body) || $('.pane button,[data-tab][aria-pressed=true],[data-notch]', body))?.focus({ preventScroll: true });
  if (move && full && !calm.matches && Math.abs(from.height - to.height) + Math.abs(from.width - to.width) > 1) grow = body.animate([{ width: from.width + 'px', height: from.height + 'px' }, { width: to.width + 'px', height: to.height + 'px' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  $$('.spots button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.agent === agent && scene === 1); $('span', b).textContent = ', ' + WORDS[state(b.dataset.agent)]; });
  win.hidden = !(did.terminal && scene === 1 && agent === 'login'); wake();
}

/* ---------- the world. Two times of day, mixed by the scroll ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const PAL = [
  { sky: ['#2f3a5c', '#8d5569', '#e8836a', '#ffbd96'], hills: ['#d9806c', '#b05a5f', '#7d3c53', '#4a2443'], front: ['#1c1026', '#0d0a14'] },
  { sky: ['#0a1228', '#173050', '#336481', '#86b9b9'], hills: ['#5c93a1', '#3f7288', '#29536e', '#173451'], front: ['#0b1324', '#080a14'] },
  { sky: ['#070b1c', '#12213f', '#24456a', '#4a7890'], hills: ['#3e6a80', '#2b5068', '#1c3a54', '#10253c'], front: ['#0a1120', '#070912'] },
  { sky: ['#101b3c', '#2c4a74', '#b8737c', '#f4ad8e'], hills: ['#a0768a', '#6a628a', '#444d78', '#28365f'], front: ['#11182f', '#0a0e1e'] },
  { sky: ['#1b2c47', '#466179', '#a08c8c', '#eeb497'], hills: ['#a1958f', '#728089', '#4c6472', '#2c4558'], front: ['#0e1b2a', '#09111c'] },
  { sky: ['#215470', '#77b0bd', '#f0cdb2', '#ffd2a6'], hills: ['#a5c9a4', '#639f80', '#387862', '#1f5a4c'], front: ['#123a31', '#0f3029'] }
], EMBER = { sky: ['#1a0d1c', '#4a1f2c', '#93402f', '#d97a45'], hills: ['#a2533c', '#74372f', '#4c2329', '#2f1620'], front: ['#170c16', '#0d0810'] };
const tone = (a, b, p) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], p)))})`; };
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = x => { const i = Math.floor(x); return mix(rnd(i), rnd(i + 1), soft(x - i)); };
const peak = (x, s) => { let v = 0, a = .5; for (let o = 0; o < 5; o++) { v += a * (1 - Math.abs(2 * noise(x * 2 ** o + s * 57 + o * 19) - 1)); a *= .5; } return v; };
const cv = ['back', 'actors', 'front'].map(c => $('.' + c)), [bg, ac, fg] = cv.map(c => c.getContext('2d'));
let W = 0, H = 0, hills = [], frontPath, woods, cleared, floor = [0, 0], humps = [], G = {}, stars = [];
/* the stage is 100svh. On a phone innerHeight grows when the address bar slides away, so it is never used for size */
const probe = document.createElement('i'); probe.style.cssText = 'position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(probe);
const tallest = () => probe.offsetHeight || innerHeight;
const EXTRA = 160, slope = x => Math.sin(x / W * 5 + .6) * 9 + noise(x / 60) * 5 + noise(x / 9) * 2;
function tree(path, x, y, s, i) { // a pine, cut from paper
  path.moveTo(x, y - s);
  for (const side of [1, -1]) { const pts = []; for (let k = 1; k <= 5; k++) { const w = s * .055 * k * (1 + .35 * rnd(i * 9 + k + side)); pts.push([x + side * w, y - s + s * .185 * k], [x + side * w * .5, y - s + s * .165 * k]); } if (side < 0) pts.reverse(); pts.forEach(p => path.lineTo(...p)); if (side > 0) { path.lineTo(x + s * .03, y + 8); path.lineTo(x - s * .03, y + 8); } }
  path.closePath();
}
const bed = () => [W * (W < 940 ? .56 : .69), clamp(Math.min(W * .13, (floor[5] - 60) * .42), 74, 210)]; // where everyone sleeps in the morning
function build() {
  W = innerWidth; H = tallest(); const dpr = Math.min(devicePixelRatio || 1, Math.sqrt(2.4e6 / (W * H)) || 1);
  cv.forEach((c, i) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); [bg, ac, fg][i].setTransform(c.width / W, 0, 0, c.height / H, 0, 0); });
  const top = tells[0].parentNode.getBoundingClientRect().bottom - $('.pin').getBoundingClientRect().top;
  floor = tells.map(t => top - t.offsetHeight - clamp(H * .055, 26, 54));
  measure();
  const f = floor[0], scale = clamp(W / 1200, .45, 1.3);
  /* the big ghost fills the sky between the closed notch and the hill */
  const gh = clamp(f - 96, 150, 620), w = Math.min(gh * .74, W * .52); G = { x: W / 2, y: f + 40, w, h: Math.min(gh, w * 1.5) };
  hills = [[.50, .52, 2.3, .34], [.70, .34, 3.4, .2], [.88, .2, 4.4, .06]].map(([base, amp, fr, dip], n) => {
    const y = x => f * (base + amp * .5) - clamp((peak(x / 1000 * fr / Math.max(scale, .6) * .6, n + 2) - .3) * 1.7, 0, 1.1) * f * amp + f * dip * Math.exp(-(((x - W / 2) / (G.w * .95)) ** 2)), path = new Path2D(); path.moveTo(-EXTRA, H + 300);
    for (let x = -EXTRA; x <= W + EXTRA; x += 5) path.lineTo(x, y(x)); path.lineTo(W + EXTRA, H + 300); path.closePath();
    if (n) for (let x = -EXTRA, i = n * 400; x < W + EXTRA; i++) { x += mix(10, 46, rnd(i)) * scale * (n > 1 ? 1.5 : 1); if (noise(x / 170 + n * 40) > .42) tree(path, x, y(x) + 5, mix(16, 40, rnd(i + .5)) * scale * (n > 1 ? 2 : 1), i); }
    return path;
  });
  /* four hills for four agents */
  const slot = Math.min(W, 1500) / 4, left = (W - slot * 4) / 2, gw = clamp(slot * .27, 40, 92), names = Object.keys(AGENTS), room = floor[1] - (target.h + 24);
  humps = names.map((k, i) => { const x = left + slot * (i + .5) - (k === 'login' ? gw * .45 : 0); return { k, x, w: gw, h: gw * 1.12, y: floor[1] - clamp(room * [.2, .32, .22, .3][i], 48, 170) }; });
  spots.innerHTML = humps.map(g => { const hi = g.h * 1.75; return `<button type="button" data-agent="${g.k}" aria-pressed="false" style="left:${g.x}px;top:${g.y - hi + 6}px;width:${Math.min(slot - 6, g.w * 1.9)}px;height:${hi + 34}px"><b>${g.k}</b><span class="hide"></span></button>`; }).join('');
  woods = new Path2D(); cleared = new Path2D(); const [bx, bw] = bed(); frontPath = new Path2D(); frontPath.moveTo(-EXTRA, H + 400);
  for (let x = -EXTRA; x <= W + EXTRA; x += 6) frontPath.lineTo(x, slope(x));
  frontPath.lineTo(W + EXTRA, H + 400); frontPath.closePath();
  for (let i = 0; i < 26; i++) { const e = rnd(i + 70) ** 1.6 * .2, x = i % 2 ? W * e - 10 : W * (1 - e) + 10; tree(Math.abs(x - 40 - bx) < bw * 1.9 ? cleared : woods, x, 12, mix(50, 150, rnd(i + 7)) * scale * (1 - e * 2.6), i + 900); }
  stars = Array.from({ length: 90 }, (_, i) => [rnd(i) * W, rnd(i + 200) ** 1.4 * H * .5, .6 + rnd(i + 400) * 1.1]);
  seat(); dirty = true; wake();
}
let P = 0, dirty = true, painted = -1;
let heat = 0, shade = -1;
const near = i => clamp(1 - Math.abs(P - i));
function world() {
  const dim = near(4) * (1 - pc.bright / 100) / .7 * .94, glow = near(4) * pc.night * .3, sign = dim * 7 + glow + heat * 31 + hour * 3;
  if (!dirty && Math.abs(P - painted) < .0004 && sign === shade) return; dirty = false; painted = P; shade = sign;
  const n0 = Math.min(4, Math.floor(P)), q = soft(P - n0), hot = heat * near(2), p = soft(clamp(P)), f = mix(floor[n0], floor[n0 + 1], q);
  const c = (k, i) => { const x = rgb(PAL[n0][k][i]), y = rgb(PAL[n0 + 1][k][i]), z = rgb(EMBER[k][i]); return `rgb(${x.map((v, m) => Math.round(mix(mix(v, y[m], q), z[m], hot)))})`; };
  const down = P < 1 ? p : 1 - soft(clamp(P - 4)), sky = bg.createLinearGradient(0, 0, 0, floor[0] * .92);
  [0, .38, .72, 1].forEach((s, i) => sky.addColorStop(s, c('sky', i))); bg.fillStyle = sky; bg.fillRect(0, 0, W, H);
  const starry = part(P, .3, 1) * (1 - part(P, 3.2, 4.4)); if (starry) { bg.fillStyle = '#eef6f2'; bg.globalAlpha = starry * .85; stars.forEach(([x, y, r]) => { bg.beginPath(); bg.arc(x, y, r, 0, TAU); bg.fill(); }); bg.globalAlpha = 1; }
  /* the sun wears the arc from the logo. It sets, and comes back in the morning */
  const R = G.w * .5, sx = W / 2, sy = G.y - G.h + R + down * H * .7;
  bg.fillStyle = '#ffd9bd'; bg.beginPath(); bg.arc(sx, sy, R * 1.12, 0, TAU); bg.fill();
  bg.strokeStyle = '#c8432f'; bg.lineWidth = R * .2; bg.lineCap = 'round'; bg.beginPath(); bg.arc(sx, sy, R * 1.42, Math.PI, TAU); bg.stroke();
  /* the moon moves with the clock */
  const late = near(2) * (hour - 1) / 2.6, my = mix(H * .7, H * (W < 940 ? .32 : .2), out(p)) + late * H * .12, mx = W * (W < 700 ? .86 : .13 + late * .08), mr = clamp(W * .03, 16, 42), ma = part(p, .1, .5) * (1 - part(P, 3.6, 4.6)); if (ma) { bg.globalAlpha = ma; bg.fillStyle = '#e8f3ea'; bg.beginPath(); bg.arc(mx, my, mr, 0, TAU); bg.fill(); bg.globalAlpha = 1; }
  const sheet = (ctx, path, color, x, y, foot) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgb(20 6 24/.07)'; for (const s of [9, 6, 3]) { ctx.save(); ctx.translate(0, -s); ctx.fill(path); ctx.restore(); } if (foot) { const g = ctx.createLinearGradient(0, foot[0], 0, foot[1]); g.addColorStop(0, color); g.addColorStop(1, foot[2]); color = g; } ctx.fillStyle = color; ctx.fill(path); ctx.restore(); };
  hills.forEach((h, i) => sheet(bg, h, c('hills', i), -P * 8 * (i + 1), down * (10 + i * 16), [floor[0] * .55, floor[0] * 1.25, c('hills', Math.max(0, i - 1))]));
  const here = soft(near(1)); if (here > .02) { // the agents' hills come up from below
    const lift = (1 - out(here)) * H * .5, path = new Path2D(); path.moveTo(-20, H + 400); path.lineTo(-20, floor[1] + 10);
    humps.forEach((g, i) => { const a = i ? (humps[i - 1].x + g.x) / 2 : -20, b = i < 3 ? (g.x + humps[i + 1].x) / 2 : W + 20, low = floor[1] + 6, fl = g.w * .5; path.lineTo(a, low); path.bezierCurveTo(mix(a, g.x - fl, .5), low, mix(a, g.x - fl, .45), g.y, g.x - fl, g.y); path.lineTo(g.x + fl * (g.k === 'login' ? 2.6 : 1), g.y); path.bezierCurveTo(mix(b, g.x + fl, .45), g.y, mix(b, g.x + fl, .5), low, b, low); });
    path.lineTo(W + 20, H + 400); path.closePath();
    const g = humps[3], x = rockX(g), s = g.w, pt = (...q) => { const k = new Path2D(); q.forEach(([a, b]) => k.lineTo(x + s * a, g.y + s * b)); k.closePath(); return k; };
    sheet(bg, pt([0, .08], [-.02, -.5], [.12, -.86], [.42, -.96], [.72, -.7], [.86, -.28], [.9, .08]), '#8db4b6', 0, lift);
    bg.save(); bg.translate(0, lift); bg.fillStyle = '#c9e0da'; bg.fill(pt([-.02, -.5], [.12, -.86], [.42, -.96], [.34, -.62])); bg.fillStyle = '#4c7a8c'; bg.fill(pt([.72, -.7], [.86, -.28], [.9, .08], [.5, .08], [.56, -.4])); bg.restore();
    sheet(bg, path, c('hills', 3), 0, lift);
  }
  fg.clearRect(0, 0, W, H); fg.save(); fg.translate(-P * 8, f + down * 190); fg.fillStyle = c('front', 0); fg.fill(woods); if (P < 2) fg.fill(cleared); fg.restore(); sheet(fg, frontPath, c('front', 0), -P * 8, f, [0, H * .3, c('front', 1)]);
  if (glow) { bg.fillStyle = fg.fillStyle = `rgb(255 120 30/${glow})`; bg.fillRect(0, 0, W, H); }
  if (dim) { bg.fillStyle = `rgb(4 4 10/${dim})`; bg.fillRect(0, 0, W, H); fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = `rgb(4 4 10/${dim * .8})`; fg.fillRect(0, 0, W, H); fg.globalCompositeOperation = 'source-over'; }
}
const rockX = g => g.x + g.w * .98;

/* ---------- one ghost shape. Upside down, wide and flat, it is the notch ---------- */
function ghost(ctx, s) { // drawn around its middle: hem at +h/2, head at -h/2
  const { w, h, r, flare: f, rise } = s, a = w / 2, b = h / 2; ctx.beginPath(); ctx.moveTo(-a - f, b); ctx.bezierCurveTo(-a - f * .45, b, -a, b - rise * .45, -a, b - rise); ctx.lineTo(-a, -b + r); ctx.arcTo(-a, -b, -a + r, -b, r); ctx.lineTo(a - r, -b); ctx.arcTo(a, -b, a, -b + r, r); ctx.lineTo(a, b - rise); ctx.bezierCurveTo(a, b - rise * .45, a + f * .45, b, a + f, b); ctx.closePath();
}
function look(ctx, w, y, gx, gy, sy, happy) { if (happy && sy > .5) { ctx.strokeStyle = '#fffaf5'; ctx.lineWidth = w * .042; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * w * .18, y + w * .04, w * .075, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); } return; } ctx.fillStyle = '#fffaf5'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * w * .18 + gx * w, y + gy * w, w * .072, Math.max(w * .012, w * .102 * sy), 0, 0, TAU); ctx.fill(); } }
let K = 0, mouse = null, glad = 0, tug = { x: 0, y: 0, vx: 0, vy: 0 }, held = null, landed = 0, nextBlink = 2200;
const blink = t => { if (t > nextBlink + 170) nextBlink = t + 1800 + rnd(t) * 3600; return t > nextBlink ? Math.abs((t - nextBlink) / 85 - 1) : 1; };
function hero(t) {
  if (K >= 1 && full) return; if (scene === 1 && K === 0) return;
  /* one flowing move: the parts overlap, so nothing stops before the next one starts */
  const c = silk(part(K, 0, .26)), u = silk(part(K, .06, .8)), v = silk(part(K, .46, 1)), hang = { w: Math.min(G.w * .8, 260), h: Math.min(G.h * .7, 250) };
  const w = mix(mix(G.w, hang.w, u), target.w, v), h = mix(mix(G.h, hang.h, u), target.h, v), crouch = c * (1 - silk(part(K, .12, .5))), breathe = calm.matches ? 0 : Math.sin(t / 900) * .008 * (1 - c);
  const since = (t - landed) / 1000, wob = landed && since < .9 && !calm.matches ? Math.sin(since * 17) * Math.exp(-since * 5) * .09 : 0;
  const sy = (1 - .2 * crouch) * (1 + .14 * Math.sin(Math.PI * u) ** 2 * (1 - v)) + breathe - wob - tug.y / G.h * .8, sx = 1 / Math.sqrt(sy);
  const base = G.y + 0, y = mix(base - h * sy / 2, h * sy / 2, u) - (v ? 0 : 0);
  ac.save(); ac.translate(mix(G.x + tug.x * .5, W / 2, u), y); ac.rotate(Math.PI * u + tug.x * .0011 * (1 - u)); ac.scale(mix(sx, 1, v), mix(sy, 1, v));
  ghost(ac, { w, h, r: mix(w * .5, 28, v), flare: mix(w * .16, 14, v), rise: mix(h * .32, 14, v) });
  const g = ac.createLinearGradient(0, h / 2, 0, -h / 2); g.addColorStop(0, '#0d0c0b'); g.addColorStop(1, tone('#1b1420', '#2a2621', v)); ac.fillStyle = g; ac.fill();
  const shut = 1 - soft(part(K, .56, .82)); if (shut > 0) {
    const cx = G.x, cy = G.y - G.h * .7; let gx = 0, gy = 0;
    if (!did.pick && K > 0) gy = -.05; else if (mouse) { const dx = mouse[0] - cx, dy = mouse[1] - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 180) * .06; gx = dx / d * m; gy = dy / d * m; }
    const happy = t < glad; look(ac, w, -h / 2 + w * .5, gx, gy, (held ? 1.2 : 1) * shut * (calm.matches ? 1 : blink(t)), happy);
  }
  ac.restore();
}
/* the small ones drop out of the notch and land on their hills */
let drops = [0, 0, 0, 0];
function crew(t) {
  humps.forEach((g, i) => {
    const d = drops[i]; if (!d) return; const st = state(g.k), e = soft(d), still = calm.matches; let x = mix(W / 2, g.x, e), y = mix(target.h - 10, g.y + 3, d * d) - Math.sin(Math.PI * d) * 30, sy = 1, gx = 0, gy = .02, lean = 0, z = mix(.3, 1, part(d, 0, .5));
    if (d === 1) {
      if (st === 'work' && !still) y -= Math.abs(Math.sin(t / 420 + i * 1.7)) * 4;
      if (st === 'ask') { gx = clamp((W / 2 - g.x) / W, -.05, .05); gy = -.07; if (!still) { const q = (t / 1500 + .2) % 1; if (q < .3) y -= Math.sin(q / .3 * Math.PI) * g.h * .22; } }
      if (st === 'bad') {
        const reach = rockX(g) - g.x - g.w * .56;
        if (did.looked) { x += reach * .2; gx = -.02; gy = -.05; } else if (still) { x += reach; lean = .07; }
        else { const q = (t / 1900) % 1, walk = part(q, .1, .55), hit = part(q, .55, .66), back = soft(part(q, .66, 1)); x += reach * (walk ** 1.5) * (1 - back); if (walk > 0 && walk < 1) y -= Math.abs(Math.sin(walk * Math.PI * 3)) * 5; sy = 1 - Math.sin(hit * Math.PI) * .16; lean = walk * .09 * (1 - back) - Math.sin(hit * Math.PI) * .1; gx = .05; }
      }
    }
    ac.save(); ac.translate(x, y); ac.rotate(lean); ac.scale(z / Math.sqrt(sy), z * sy);
    ac.strokeStyle = LAMP[st]; ac.lineWidth = g.w * .11; ac.lineCap = 'round'; ac.globalAlpha = part(d, .6, 1); ac.beginPath(); ac.arc(0, -g.h + g.w * .5, g.w * .74, Math.PI * 1.04, Math.PI * 1.96); ac.stroke(); ac.globalAlpha = 1;
    ac.translate(0, -g.h / 2); ghost(ac, { w: g.w, h: g.h, r: g.w * .5, flare: g.w * .14, rise: g.h * .3 }); ac.fillStyle = '#0b0910'; ac.fill();
    look(ac, g.w, -g.h / 2 + g.w * .5, gx, gy, (st === 'bad' && !did.looked ? .5 : 1) * (still ? 1 : 1 - part(Math.sin(t / 1300 + i * 2.4), .985, 1))); ac.restore();
  });
}

/* one ghost drops out of the notch for the later scenes: a tank, a listener, a face in the dark */
const one = { s: 0, x: 0, y: 0, w: 0, h: 0, phones: 0, land: 0 };
let seats = [];
function seat() {
  const hs = ['usage', 'music', 'controls'].map(t => { measure(t); return target.h; }), side = W / 2 - 322; measure();
  const beside = W >= 1180, a = floor[2] + 34, b = floor[3] + 34;
  const tall = beside ? Math.min(a - 96, 560) : Math.max(70, a - hs[0] - 22), tw = Math.min(tall * .72, beside ? side * .74 : W * .5), ear = clamp(W * .025, 14, 34), high = Math.max(80, b - hs[1] - ear - 20), room = Math.max(90, floor[4] - hs[2] - 22), face = Math.min(room * 1.4, W * .86, 1000);
  seats = [{ x: beside ? W - side / 2 : W / 2, y: a, w: tw, h: Math.min(tall, tw * 1.75) }, { x: W / 2, y: b, w: Math.min(high * .74, W * (W < 700 ? .38 : .5)), h: W < 700 ? Math.min(high, W * .7) : high }, { x: W / 2, y: hs[2] + 22 + face * 1.3, w: face, h: face * 1.3 }];
  const [bx, bw] = bed(); seats.push({ x: bx, y: floor[5] + slope(bx + 5 * 8) + 12, w: bw, h: bw * .86 });
}
function alone(t, dt) {
  const i = scene - 2, on = i >= 0 && i < 4 && full && K === 1 && !drops.some(d => d), was = one.s; if (!seats.length) return;
  one.s = calm.matches ? +on : clamp(one.s + (on ? dt / 900 : -dt / 480)); if (was < .93 && one.s >= .93) one.land = t; if (!one.s) { if (seats[i]) Object.assign(one, seats[i]); one.phones = +(i === 1); return; }
  const k = calm.matches ? 1 : 1 - Math.exp(-dt / 190); if (seats[i]) { for (const q of 'xywh') one[q] += (seats[i][q] - one[q]) * k; one.phones += (+(i === 1) - one.phones) * k; }
  const e = silk(one.s), z = mix(.12, 1, silk(part(one.s, .1, .95))), { w, h } = one, since = (t - one.land) / 1000, wob = one.s > .9 && since < 1 && !calm.matches ? Math.sin(since * 15) * Math.exp(-since * 5) * .07 : 0, beat = playing && !calm.matches ? Math.sin(t / 750 * Math.PI) : 0;
  const sy = 1 - wob + (calm.matches ? 0 : scene === LAST ? Math.sin(t / 1300) * .022 * (1 - nap.big) + jump(t, 0) * .1 : Math.sin(t / 900) * .006) - Math.abs(beat) * .025, x = mix(W / 2, one.x, e), y = mix(Math.min(target.h, 300) - 6, one.y, e * e) - (scene === LAST ? jump(t, 0) * h * .16 : 0);
  ac.save(); ac.translate(x, y); ac.rotate(beat * .045); ac.scale(z / Math.sqrt(sy), z * sy); ac.translate(0, -h / 2);
  ghost(ac, { w, h, r: w * .5, flare: w * .15, rise: h * .3 }); ac.fillStyle = scene === 4 ? '#0b0910' : '#100d16'; ac.fill();
  const tank = near(2); if (tank > .02) { // how much of the limit is left
    const left = 1 - forecast().used / 100, top = h / 2 - h * left * .94; ac.save(); ac.clip(); ac.globalAlpha = tank;
    for (const [lag, tint, hotTint] of [[1.9, '#25566d', '#8c3a1c'], [0, '#347f93', '#c85a22']]) { ac.fillStyle = tone(tint, hotTint, heat); ac.beginPath(); ac.moveTo(-w, h); for (let q = -w; q <= w; q += 8) ac.lineTo(q, top - lag * 3 + (calm.matches ? 0 : Math.sin(q / w * 7 + t / 620 + lag) * h * .009)); ac.lineTo(w, h); ac.fill(); }
    ac.restore();
  }
  if (one.phones > .02) { // the arc from the logo, worn as headphones
    ac.globalAlpha = one.phones; const R = w * .5, cy = -h / 2 + R; ac.strokeStyle = ac.fillStyle = '#e2583f'; ac.lineWidth = w * .075; ac.lineCap = 'round'; ac.beginPath(); ac.arc(0, cy, R * 1.09, Math.PI, TAU); ac.stroke();
    for (const d of [-1, 1]) { ac.beginPath(); ac.roundRect(d * R * 1.09 - w * .085, cy - w * .1, w * .17, w * .34, w * .08); ac.fill(); } ac.globalAlpha = 1;
  }
  let gx = 0, gy = 0; const cx = x, cy = y - h + w * .5; if (scene === 2) gy = heat > .5 ? -.05 : -.02; else if (mouse) { const dx = mouse[0] - cx, dy = mouse[1] - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 180) * .05; gx = dx / d * m; gy = dy / d * m; }
  if (scene === LAST) { asleep(ac, w, -h / 2 + w * .46, t, dt); ac.restore(); return; }
  const lids = scene === 4 ? mix(.42, 1, part(pc.bright, 30, 100)) : 1; look(ac, w, -h / 2 + w * .5, gx, gy, lids * (scene === 2 && heat > .5 ? 1.2 : 1) * (calm.matches ? 1 : blink(t)), playing);
  ac.restore();
}

/* the choir: four small ghosts, and each one sings its own notes of the tune */
let choir = [0, 0, 0, 0];
const songAt = () => playing && au ? Math.max(0, au.currentTime - zero) : second;
const VOICE = m => m <= 69 ? 0 : m <= 72 ? 1 : m <= 74 ? 2 : 3;
function sung(i, sec) { // how open the mouth of singer i is right now, 0 to 1
  if (!playing) return 0; let v = 0; const now = Math.floor(sec / .375);
  for (let k = now; k > now - 3 && k >= 0; k--) { const bar = Math.floor(k / 8), q = k % 8, m = bar > 1 && (bar % 8 < 6 || q % 2 === 0) ? TUNE[bar % 4][q] : 0; if (m && VOICE(m) === i) v = Math.max(v, Math.sin(Math.PI * part(sec - k * .375, 0, .52))); }
  return v;
}
function singers(t, dt) {
  const on = scene === 3 && one.s > .85; choir = choir.map((d, i) => calm.matches ? +on : clamp(d + (on ? dt / 520 * (i && choir[i - 1] < .35 ? 0 : 1) : -dt / 260))); if (!choir.some(d => d)) return;
  const big = seats[1], side = W / 2 - big.w * .62, w = clamp(Math.min(side * (W < 700 ? .46 : .3), big.h * .27), 34, 104), sec = songAt(), loudness = mix(.35, 1, pc.volume / 100);
  [[-1, .3], [1, .3], [-1, .72], [1, .72]].forEach(([d, far], i) => {
    if (!choir[i]) return; const gap = Math.min(side, w * 4.2), x = W / 2 + d * (big.w * .62 + gap * (W < 700 ? far - .06 : far)), size = w * (i < 2 ? 1 : .8), h = size * 1.2, v = sung(i, sec), hop = calm.matches ? 0 : v * h * .42 * loudness, up = silk(choir[i]), y = floor[3] + slope(x + P * 8) + 9 + (1 - up) * h * 1.6 - hop, sy = 1 + (calm.matches ? 0 : v * .09 + Math.sin(t / 700 + i) * .008);
    ac.save(); ac.translate(x, y); ac.rotate(d * v * .06 * loudness); ac.scale(1 / Math.sqrt(sy), sy); ac.translate(0, -h / 2); ghost(ac, { w: size, h, r: size * .5, flare: size * .14, rise: h * .3 }); ac.fillStyle = '#0d0a14'; ac.fill();
    const ey = -h / 2 + size * .46; look(ac, size, ey, -d * .03, -.02, playing ? 1 : .16, playing && v > .15); if (v > .05) { ac.fillStyle = '#e2583f'; ac.beginPath(); ac.ellipse(0, ey + size * .24, size * .085, size * .13 * v, 0, 0, TAU); ac.fill(); } ac.restore();
  });
}
/* the headline sings too: the line of the moment, lit word by word */
const songHead = $('#songs h2'), songTitle = songHead.textContent; let lyricWas = '';
function lyric() {
  const on = playing && scene === 3, l = on ? Math.min(LINES.length - 1, Math.floor(songAt() / 12)) : -1, words = on ? LINES[l].split(' ') : [], lit = on ? Math.min(words.length, 1 + Math.floor((songAt() % 12) / 9.5 * words.length)) : 0, key = l + '/' + lit;
  if (key === lyricWas) return; const same = lyricWas.split('/')[0] === String(l); lyricWas = key;
  if (!on) { songHead.innerHTML = lines(songTitle, q => q); songHead.removeAttribute('aria-label'); songHead.classList.remove('sings'); return; }
  if (!same) { songHead.setAttribute('aria-label', songTitle); songHead.classList.add('sings'); songHead.innerHTML = words.map(w => `<span class="word" aria-hidden="true">${w}</span>`).join(' '); }
  $$('.word', songHead).forEach((w, i) => w.classList.toggle('lit', i < lit));
}

/* morning: everyone sleeps on the hill. Point at them, or at Download, and they wake */
const nap = { big: 1, right: 1, small: [0, 0, 0, 0], up: [0, 0, 0, 0], at: -1e4, till: 0, on: false }, getIt = $('#morning .btn');
let wanted = false; for (const [n, v] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) getIt.addEventListener(n, () => { wanted = v; wake(); });
const settled5 = () => scene === LAST && one.s === 1 && seats[3] && Math.abs(one.w - seats[3].w) < seats[3].w * .06;
const jump = (t, i) => { if (calm.matches) return 0; const q = part(t - nap.at - i * 90, 0, 420); return q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; };
const onHeap = (x, y) => settled5() && Math.abs(x - one.x) < one.w * 1.5 && y > one.y - one.h * 1.2 && y < one.y;
function eyes5(ctx, w, y, open, gx, gy) { // each eye by itself: open, or shut like a hammock
  open.forEach((o, k) => { const x = (k ? 1 : -1) * w * .18; ctx.beginPath(); if (o > .14) { ctx.fillStyle = '#fffaf5'; ctx.ellipse(x + gx * w, y + gy * w, w * .072, w * .102 * o, 0, 0, TAU); ctx.fill(); } else { ctx.strokeStyle = '#fffaf5'; ctx.lineWidth = w * .03; ctx.lineCap = 'round'; ctx.arc(x, y - w * .02, w * .07, Math.PI * .14, Math.PI * .86); ctx.stroke(); } });
}
function gaze5(x, y) { const b = getIt.getBoundingClientRect(), p = wanted ? [b.x + b.width / 2, b.y] : mouse; if (!p) return [0, 0]; const dx = p[0] - x, dy = p[1] - y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 90) * .05; return [dx / d * m, dy / d * m]; }
function asleep(ctx, w, ey, t, dt) {
  const here = settled5(), all = here && (wanted || t < nap.till), peek = here && mouse && onHeap(...mouse), k = v => calm.matches ? 1 : 1 - Math.exp(-dt / v);
  if (all && !nap.on) nap.at = t; nap.on = all; nap.big += (+(!here || all || peek) - nap.big) * k(here && !all && !peek ? 420 : 90); nap.right += (+(!here || all) - nap.right) * k(here && !all ? 420 : 90);
  eyes5(ctx, w, ey, [nap.big, nap.right], ...(here ? gaze5(one.x, one.y - one.h * .6) : [0, 0]));
}
function heap(t, dt) {
  const on = settled5(); nap.small = nap.small.map((d, i) => calm.matches ? +on : clamp(d + (on ? dt / 520 * (i && nap.small[i - 1] < .35 ? 0 : 1) : -dt / 220))); if (!nap.small.some(d => d) || !seats[3]) return;
  const big = seats[3];
  [[-1, .92, .5], [1, .9, .46], [-1, 1.44, .36], [1, 1.38, .4]].forEach(([d, off, k], i) => {
    if (!nap.small[i]) return; const w = Math.max(28, big.w * k), h = w * .98, x = big.x + d * big.w * off, open = nap.on && t > nap.at + 90 + i * 90; nap.up[i] += (+open - nap.up[i]) * (calm.matches ? 1 : 1 - Math.exp(-dt / (open ? 70 : 380)));
    const j = jump(t, i + 1), sy = 1 + (calm.matches ? 0 : Math.sin(t / 1100 + i * 1.3) * .028 * (1 - nap.up[i])) + j * .12, y = floor[5] + slope(x + P * 8) + 9 + (1 - silk(nap.small[i])) * h * 1.6 - j * h * .4;
    ac.save(); ac.translate(x, y); ac.rotate(-d * .09 * (1 - nap.up[i])); ac.scale(1 / Math.sqrt(sy), sy); ac.translate(0, -h / 2); ghost(ac, { w, h, r: w * .5, flare: w * .15, rise: h * .3 }); ac.fillStyle = '#0d0a14'; ac.fill(); eyes5(ac, w, -h / 2 + w * .48, [nap.up[i], nap.up[i]], ...gaze5(x, y - h * .6)); ac.restore();
  });
}

/* ---------- time ---------- */
let last = 0, ticking = 0;
function wake() { if (!ticking && root.classList.contains('play') && !document.hidden) { last = performance.now(); ticking = requestAnimationFrame(frame); } }
function frame(t) {
  ticking = 0; const dt = clamp(t - last, 0, 50); last = t;
  const goal = calm.matches ? scene : clamp((scrollY - story.offsetTop) / step(), 0, LAST); P = calm.matches ? goal : P + (goal - P) * (1 - Math.exp(-dt / 100)); if (Math.abs(goal - P) < .0005) P = goal;
  const was = K; K = calm.matches ? +open : clamp(K + (open ? dt / 1150 : -dt / 1050));
  if (open && K === 1 && !full) { full = true; box.style.opacity = 1; box.classList.remove('away'); draw(false); if (keyed) { $('.pane button,.chips [aria-pressed=true]', body)?.focus({ preventScroll: true }); keyed = false; } $('.in', body).animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: calm.matches ? 0 : 180 }); }
  if (!open && was > .1 && K <= .1) { landed = t; thud(); }
  const melt = full ? 1 : 1 - soft(part(K, .58, .74)); box.style.opacity = melt; box.classList.toggle('away', melt === 0);
  if (back && !open && !box.classList.contains('away')) { back = false; $('[data-notch]', body)?.focus({ preventScroll: true }); }
  drops = drops.map((d, i) => { const go = scene === 1 && full && !one.s; return calm.matches ? +go : go ? clamp(d + dt / 620 * (i && drops[i - 1] < .3 ? 0 : 1)) : clamp(d - dt / 300); });
  spots.hidden = scene !== 1; spots.classList.toggle('in-place', drops[3] === 1);
  if (!held) for (const a of ['x', 'y']) { tug['v' + a] = (tug['v' + a] - tug[a] * .012 * dt) * Math.exp(-dt / 110); tug[a] += tug['v' + a] * dt * .1; if (Math.abs(tug[a]) + Math.abs(tug['v' + a]) < .05) tug[a] = tug['v' + a] = 0; }
  world(); ac.clearRect(0, 0, W, H); hero(t); crew(t); singers(t, dt); alone(t, dt); heap(t, dt);
  const hotter = +(forecast().late); heat = calm.matches || Math.abs(hotter - heat) < .004 ? hotter : heat + (hotter - heat) * (1 - Math.exp(-dt / 220));
  if (tuck && settled5() && full) { tuck = false; shut = true; draw(); }
  const settled = (calm.matches && P === goal && K === +open && heat === hotter && !tuck && scene !== LAST) || scrollY > story.offsetTop + story.offsetHeight; if (!settled && !document.hidden) ticking = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
function thud() { // the headline feels the ghost land
  if (calm.matches) return; const mid = W / 2; $$('h1 .l').forEach(l => { const r = l.getBoundingClientRect(), d = Math.abs(r.x + r.width / 2 - mid); l.animate([{ transform: 'none' }, { transform: `translateY(${-14 * Math.exp(-d / 420)}px) rotate(${((r.x - mid) / W * 8).toFixed(1)}deg)` }, { transform: 'none' }], { duration: 380, delay: d * .35, easing: 'ease-out' }); });
}

/* ---------- words ---------- */
const h1 = $('h1');
const lines = (t, f) => t.split(/(?<=[.?]) /).map(q => `<span class="s">${f(q)}</span>`).join(' ');
function letters(t) { h1.setAttribute('aria-label', t); h1.innerHTML = lines(t, q => q.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="l">${c}</span>`).join('')}</span>`).join(' ')); }
const FIRST = [h1.textContent, $('#answer p').textContent];
function tell(i, h, p) { i ? $('h2', tells[i]).innerHTML = lines(h, q => q) : letters(h); $('p', tells[i]).textContent = p; say(h + ' ' + p); }

/* ---------- scenes and pressing things ---------- */
let woke = false, keyed = false, back = false, bound = -1, boundTimer;
function setOpen(v) { if (open === v) return; open = v; if (!v && full) { back = body.contains(document.activeElement); full = false; draw(false); } wake(); }
const LAST = tells.length - 1, HOME = ['sessions', 'sessions', 'usage', 'music', 'controls', 'sessions'], step = () => Math.max(1, story.offsetHeight - tallest()) / LAST;
function show(i) {
  if (i === scene) return; scene = i; tells.forEach((t, k) => { t.classList.toggle('on', k === i); t.inert = k !== i; });
  agent = i === 1 ? (did.docs ? 'login' : 'docs') : 'orders'; shut = false; tuck = i === LAST; if (i !== LAST) tab = HOME[i]; if (i !== 3 && i !== 4 && playing) sound(false);
  if (i) setOpen(true); else setOpen(woke && !did.pick); draw();
}
const where = () => clamp(Math.floor((scrollY - story.offsetTop) / step() + .6), 0, LAST);
addEventListener('scroll', () => { if (!root.classList.contains('play')) return; if (bound === where()) bound = -1; if (bound < 0) show(where()); wake(); }, { passive: true });
function go(i, focus) {
  if (!root.classList.contains('play')) return tells[i].scrollIntoView();
  bound = i; clearTimeout(boundTimer); boundTimer = setTimeout(() => { bound = -1; show(where()); }, 2200); show(i);
  scrollTo({ top: story.offsetTop + i * step(), behavior: calm.matches ? 'instant' : 'smooth' }); if (focus) $('h1,h2', tells[i]).focus({ preventScroll: true });
}
for (const n of ['wheel', 'touchmove']) addEventListener(n, () => { if (bound >= 0) { bound = -1; clearTimeout(boundTimer); show(where()); } }, { passive: true });
function choose(k) { agent = k; if (k === 'login' && !did.looked) { did.looked = true; tell(1, 'The build failed three times.', 'Without a sign, it could have kept trying all night. Nubi tells you when an agent may be stuck.'); } draw(); }
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]'); if (link) { const i = link.hash === '#top' ? 0 : tells.findIndex(t => '#' + t.id === link.hash); if (i < 0) return; e.preventDefault(); return go(i, e.detail === 0); }
  const b = e.target.closest('button'), d = b?.dataset; if (!b) return;
  if (d.agent) choose(d.agent);
  else if (d.pick) {
    did.pick = d.pick; AGENTS.orders[2] = d.pick === 'JSON files' ? 'Writing the new service' : 'Setting up ' + d.pick; draw(); glad = performance.now() + 4200; $('[data-again]').hidden = false;
    tell(0, 'Answered. Claude carries on.', 'That is Nubi, a free notch for Windows. It opens when Claude Code or Codex needs you, and you stay in the window you are in.');
    if (scene === 0) setTimeout(() => { if (scene === 0 && did.pick) setOpen(false); }, 1300);
  }
  else if (d.may) { did.docs = d.may; draw(); say(d.may + '. docs carries on.'); }
  else if ('term' in d) { did.terminal = true; draw(); say('Terminal login: Cannot find module ./session'); }
  else if ('notch' in d) { if (full && shut) { shut = false; draw(); } else { keyed = e.detail === 0; setOpen(true); } }
  else if (d.tab) { if (d.tab === 'tools' || PLACE[d.tab] === scene || (d.tab === 'sessions' && scene === 0)) { tab = d.tab; draw(); } else go(PLACE[d.tab]); }
  else if (d.tool) { tool = d.tool; draw(); }
  else if (d.form) { form = d.form; draw(); }
  else if (d.tick) { out_.has(d.tick) ? out_.delete(d.tick) : out_.add(d.tick); draw(); }
  else if (d.k) { sum = d.k === 'C' ? '' : (sum + d.k).slice(0, 14); draw(); }
  else if ('copy' in d) (navigator.clipboard?.writeText(summary()) || Promise.reject()).then(() => { b.textContent = 'Copied'; say('Copied'); }, () => { b.textContent = 'Could not copy'; });
  else if (d.flip) { pc[d.flip] = !pc[d.flip]; draw(); }
  else if ('play' in d) { sound(!playing); draw(); }
  else if (d.song) { second = +d.song; if (playing) sound(true); draw(); }
  else if ('again' in d) { did.pick = ''; b.hidden = true; agent = 'orders'; AGENTS.orders[2] = 'Reading the old order files'; tell(0, ...FIRST); if (e.detail === 0) h1.focus({ preventScroll: true }); draw(); setOpen(true); }
});
addEventListener('keydown', e => { if (e.key !== 'Escape' || !open) return; if (scene === 0) setOpen(false); else if (full && !shut) { shut = true; draw(); } });
const CALM = [$('#limit h2').textContent, $('#limit p').textContent];
addEventListener('input', e => {
  const x = e.target, d = x.dataset; if (x.type !== 'range') return; x.style.setProperty('--v', (x.value - x.min) / (x.max - x.min) * 100 + '%');
  if (d.level) { pc[d.level] = +x.value; $('output', x.parentNode).textContent = x.value + '%'; if (bus) bus.gain.setTargetAtTime(loud(), au.currentTime, .03); return wake(); }
  const was = forecast().late; hour = 1 + 2.6 * x.value / 100; $('.hours output').textContent = at(hour); draw(false); const late = forecast().late;
  if (late !== was) late ? tell(2, 'At this pace, it won’t last.', 'You got busy after 23:21. Nubi says so while there is still time to slow down.') : tell(2, ...CALM);
});
/* ---------- the song: written for this page, played by the browser. 20 bars of 3 seconds ---------- */
let au, bus, meter, zero = 0, bar = 0;
const hz = m => 440 * 2 ** ((m - 69) / 12), loud = () => (pc.volume / 100) ** 1.4 * 1.1;
const CHORDS = [[41, 57, 60, 64], [40, 55, 59, 62], [38, 53, 57, 60], [36, 52, 55, 59]], TUNE = [[76, 0, 72, 74, 0, 72, 69, 0], [71, 0, 74, 0, 67, 0, 71, 0], [69, 72, 0, 77, 76, 0, 72, 0], [67, 0, 71, 0, 74, 0, 0, 0]];
function note(t, f, len, vol, type, cut) {
  const o = au.createOscillator(), g = au.createGain(), l = au.createBiquadFilter(); o.type = type; o.frequency.value = f; l.frequency.value = cut;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.4, len * .12)); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(l).connect(g).connect(bus); o.start(t); o.stop(t + len + .05);
}
function sound(play) {
  playing = play; wake();
  if (bus) { const old = bus; old.gain.setTargetAtTime(0, au.currentTime, .06); setTimeout(() => old.disconnect(), 500); bus = null; }
  if (!play) return;
  au ??= new AudioContext(); au.resume(); meter ??= au.createAnalyser(); meter.connect(au.destination);
  bus = au.createGain(); bus.gain.value = loud(); bus.connect(meter); bar = Math.floor(second / 3); second = bar * 3; zero = au.currentTime + .08 - second; ahead(); lyric();
}
function ahead() {
  for (; bar * 3 < second + 1; bar++) {
    const t = zero + bar * 3, c = CHORDS[bar % 4]; if (bar * 3 >= 60) return;
    note(t, hz(c[0]), 2.9, .32, 'sine', 400); c.slice(1).forEach((m, i) => note(t + i * .03, hz(m), 3.2, .1, 'triangle', 900));
    if (bar > 1) TUNE[bar % 4].forEach((m, i) => { if (m && (bar % 8 < 6 || i % 2 === 0)) note(t + i * .375 + (i % 2 ? .03 : 0), hz(m), .9, .11, 'triangle', 2200); });
  }
}
setInterval(() => {
  lyric();
  if (!playing) return; second = Math.max(second, au.currentTime - zero); if (second >= 60) { second = 0; sound(true); } ahead();
  const l = Math.floor(second / 12); $('.bar i', body)?.style.setProperty('width', second / .6 + '%'); $$('.words p', body).forEach((p, i) => p.classList.toggle('now', i === l));
}, 200);
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) { sound(false); draw(); } });


/* ---------- grab the big ghost ---------- */
const onGhost = e => K === 0 && scene === 0 && e.target === cv[1] && Math.abs(e.clientX - G.x) < G.w * .55 && e.clientY > G.y - G.h && e.clientY < floor[0];
const onSinger = e => scene === 3 && one.s === 1 && e.target === cv[1] && Math.abs(e.clientX - one.x) < one.w * .62 && e.clientY > one.y - one.h && e.clientY < floor[3];
cv[1].addEventListener('click', e => { if (onHeap(e.clientX, e.clientY)) { nap.till = performance.now() + 2200; nap.on = false; wake(); } else if (onSinger(e)) { sound(!playing); draw(); lyric(); } });
addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; if (held) { const s = v => Math.sign(v) * 130 * (1 - Math.exp(-Math.abs(v) / 160)); tug.x = s(e.clientX - held[0]); tug.y = s(e.clientY - held[1]); } else cv[1].style.cursor = onGhost(e) ? 'grab' : onSinger(e) || onHeap(e.clientX, e.clientY) ? 'pointer' : ''; }, { passive: true });
addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' && e.button === 0 && onGhost(e)) { held = [e.clientX, e.clientY]; cv[1].style.cursor = 'grabbing'; e.preventDefault(); } });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (held) { held = null; glad = performance.now() + 900; cv[1].style.cursor = ''; } });

/* ---------- start: the ghost stands there, then Claude asks ---------- */
{ const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'), d = x.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 15; } x.putImageData(d, 0, 0); root.style.setProperty('--grain', `url(${c.toDataURL()})`); }
let fitted = '';
function fit(e) {
  const size = innerWidth + 'x' + tallest() + 'x' + devicePixelRatio; if (e?.type === 'resize' && size === fitted) return; fitted = size;
  const p = tallest() >= 600 && innerWidth >= 320; root.classList.toggle('play', p); box.hidden = !p; if (!p) { tells.forEach(t => { t.inert = false; }); scene = -1; return; }
  if (scene < 0) { const i = tells.findIndex(t => '#' + t.id === location.hash); if (i > 0) scrollTo(0, story.offsetTop + i * step()); show(where()); P = scene; } build(); draw(false);
}
letters(FIRST[0]); $$('.tell h2').forEach(h => { h.innerHTML = lines(h.textContent, q => q); }); woke = calm.matches; fit(); addEventListener('resize', fit); document.fonts.ready.then(() => fit());
/* the browser stalls the first time it paints a panel, so paint each one once, unseen, before anything moves */
document.fonts.ready.then(() => {
  if (!root.classList.contains('play')) return; const w = document.createElement('div'); w.className = 'warm'; w.inert = true; w.setAttribute('aria-hidden', 'true');
  w.innerHTML = Object.keys(PANES).map(t => `<div class="notch"><div class="body open">${pane(t)}</div></div>`).join(''); $('.pin').append(w); setTimeout(() => w.remove(), 700);
});
setTimeout(() => { woke = true; if (scene === 0 && !did.pick) setOpen(true); }, 1500);
