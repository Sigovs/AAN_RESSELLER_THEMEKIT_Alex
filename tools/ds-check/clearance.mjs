#!/usr/bin/env node
// AAN Gen 11 — clearance check (DESIGN.md §0, "Text never touches another object").
//
//   node tools/ds-check/clearance.mjs                 the ten pages at 1920, 1440, 1280, 1024
//   node tools/ds-check/clearance.mjs 1440,1024       chosen widths
//   node tools/ds-check/clearance.mjs --v             list every hit, not only the first three per page
//
// Rule (Alex, 2026-12-15, after the live board printed "9,444" over "No price"): a word or a figure
// never touches, and never runs over, any other object — another word or figure in a different box,
// an icon, an image, a bar or a meter. This measures it on the rendered page:
//   COLLIDE  a text line's box overlaps another text box (a different block) or a graphic object
//   TIGHT    two text boxes on one line, in different blocks, closer than 4px
// Text inside one block (one paragraph, one cell) is the browser's own line layout and is not compared.
// All Vehicles is also measured on every lane and with `#empty` (every lane at zero), because the board's
// figures change with the lane.

import { PAGES, serve, browser } from './lib.mjs';

const PROBE = `(() => {
  const vis = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n);
      if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || n.hidden || n.inert) return false; } return true; };
  const BLOCKISH = /^(block|flex|grid|table-cell|list-item|inline-block|inline-flex|inline-grid|flow-root|table|table-row)$/;
  const blockOf = n => { let e = n.parentElement; while (e && !BLOCKISH.test(getComputedStyle(e).display)) e = e.parentElement; return e; };
  // the box a node is actually seen in: every overflow-clipping ancestor cuts it
  const clipOf = e => { let r = { l: -1e9, t: -1e9, r: 1e9, b: 1e9 };
    for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = getComputedStyle(n);
      if (c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.contain.includes('paint')) { const b = n.getBoundingClientRect();
        r = { l: Math.max(r.l, b.left), t: Math.max(r.t, b.top), r: Math.min(r.r, b.right), b: Math.min(r.b, b.bottom) }; } } return r; };
  const cut = (a, c) => ({ l: Math.max(a.left, c.l), t: Math.max(a.top, c.t), r: Math.min(a.right, c.r), b: Math.min(a.bottom, c.b) });
  const boxes = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = tw.nextNode());) {
    if (!t.data.trim()) continue; const el = t.parentElement; if (!el || el.closest('script, style, svg, template, noscript, option, .sr-only, [aria-hidden="true"] .sr')) continue;
    if (!vis(el)) continue; const cs = getComputedStyle(el); if (cs.position === 'fixed' && cs.pointerEvents === 'none') continue;
    const blk = blockOf(t), clip = clipOf(el), rg = document.createRange(); rg.selectNodeContents(t);
    for (const r of rg.getClientRects()) { if (r.width < 1 || r.height < 1) continue; const b = cut(r, clip);
      if (b.r - b.l < 2 || b.b - b.t < 2) continue;   // clipped away (an ellipsis cut, a scroller): not seen, not touching
      // the glyph band: the line box minus half-leading, so two stacked lines that merely share leading do not count
      const fs = parseFloat(cs.fontSize) || 14, pad = Math.max(0, (b.b - b.t - fs * 1.05) / 2);
      boxes.push({ k: 't', el, blk, l: b.l, r: b.r, t: b.t + pad, b: b.b - pad, s: t.data.trim().slice(0, 28) }); } }
  // graphic objects: icons, images, and leaf bars/meters (an empty element that paints a fill)
  document.querySelectorAll('svg, img, i, span, b, div').forEach(e => {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return;
    const isG = e.tagName === 'svg' || e.tagName === 'IMG' || (!e.children.length && !e.textContent.trim() && getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(e).backgroundImage === 'none' ? true : (!e.children.length && !e.textContent.trim() && getComputedStyle(e).backgroundImage !== 'none'));
    if (!isG || !vis(e)) return; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.width * r.height > 40000) return;
    const b = cut(r, clipOf(e)); if (b.r - b.l < 2 || b.b - b.t < 2) return;
    boxes.push({ k: 'g', el: e, l: b.l, r: b.r, t: b.t, b: b.b, s: '<' + e.tagName.toLowerCase() + (e.className && e.className.baseVal === undefined ? '.' + String(e.className).split(' ')[0] : '') + '>' }); });
  // a label laid on an image on purpose (the photo count, a photo index, a status chip on a photo) sits on its
  // own fill: text whose element, or one of its three nearest ancestors, paints a fill is a badge, not loose text
  const onFill = el => { for (let n = el, i = 0; n && i < 4; n = n.parentElement, i++) { const c = getComputedStyle(n);
      const m = c.backgroundColor.match(/rgba?\(([^)]+)\)/); const alpha = m ? (m[1].split(',')[3] === undefined ? 1 : +m[1].split(',')[3]) : 0;
      if (alpha > 0.3 || c.backdropFilter !== 'none') return n; } return null; };
  // a fixed or sticky layer (save bar, sticky header, floating button) is a different plane: content scrolls
  // under it by design. Only text on the same plane is compared.
  const planeCache = new Map();
  const plane = el => { if (planeCache.has(el)) return planeCache.get(el); let p = null;
    for (let n = el; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.position === 'fixed' || c.position === 'sticky') { p = n; break; } }
    planeCache.set(el, p); return p; };
  const hits = []; const seen = new Set();
  const texts = boxes.filter(x => x.k === 't');
  for (let i = 0; i < texts.length; i++) { const a = texts[i];
    for (const b of boxes) { if (b === a) continue;
      if (b.k === 't') { if (b.blk === a.blk || a.el.contains(b.el) || b.el.contains(a.el)) continue; }
      else if (b.el.contains(a.el) || a.el.contains(b.el)) continue;
      else if (b.el.tagName === 'IMG' || b.el.tagName === 'svg') { const f = onFill(a.el); if (f && !f.contains(b.el)) continue; }
      if (plane(a.el) !== plane(b.el)) continue;
      const vo = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (vo <= Math.min(a.b - a.t, b.b - b.t) * 0.3) continue;   // not on one line
      const gap = Math.max(b.l - a.r, a.l - b.r);
      let kind = gap < -0.5 ? 'COLLIDE' : (b.k === 't' && gap < 4) ? 'TIGHT' : null; if (!kind) continue;
      // letters of one word split into spans (an animated wordmark): one word, not two objects
      if (b.k === 't' && a.s.length === 1 && b.s.length === 1 && a.el.parentElement === b.el.parentElement) continue;
      const key = [a.s, b.s, kind].join('|'); if (seen.has(key)) continue; seen.add(key);
      hits.push({ kind, a: a.s, b: b.s, gap: Math.round(gap * 10) / 10, y: Math.round(a.t + scrollY) }); } }
  return JSON.stringify({ hits, n: texts.length });
})()`;

const args = process.argv.slice(2);
const verbose = args.includes('--v');
const wl = (args.find(a => /^\d/.test(a)) || '1920,1440,1280,1024').split(',').map(Number);
const srv = await serve(); const port = srv.address().port; const br = await browser();
console.log('\nCLEARANCE — text and figures never touch another object (COLLIDE = overlap, TIGHT = under 4px on one line)\n');
let total = 0;
const report = (label, m) => {
  const col = m.hits.filter(h => h.kind === 'COLLIDE'), tig = m.hits.filter(h => h.kind === 'TIGHT'); total += m.hits.length;
  const line = `  ${label.padEnd(36)} ${col.length ? col.length + ' collide' : 'ok'}${tig.length ? ' · ' + tig.length + ' tight' : ''}`;
  console.log(line);
  (verbose ? m.hits : m.hits.slice(0, 3)).forEach(h => console.log(`      ${h.kind.padEnd(7)} "${h.a}" ↔ "${h.b}"  gap ${h.gap}px  y ${h.y}`));
  if (!verbose && m.hits.length > 3) console.log(`      … ${m.hits.length - 3} more (--v)`);
};
for (const w of wl) {
  console.log(`  ── ${w}px`);
  for (const [name, p] of PAGES) {
    await br.open(`http://127.0.0.1:${port}/${p}.html`, w, 900, 2000, w < 1280);
    report(name, JSON.parse(await br.evaluate(PROBE)));
    if (name === 'All Vehicles') {
      for (const hash of ['', 'empty']) {
        if (hash) await br.open(`http://127.0.0.1:${port}/${p}.html#empty`, w, 900, 2000, w < 1280);
        for (const lane of ['All', 'Sold', 'Pending', 'Staging']) {
          await br.evaluate(`(async () => { document.querySelector('[data-lane="${lane}"]').click(); await new Promise(r => setTimeout(r, 1100)); return 1; })()`);
          report(`  · lane ${lane}${hash ? ' #empty' : ''}`, JSON.parse(await br.evaluate(PROBE)));
        }
      }
    }
  }
}
br.close(); srv.close();
console.log(`\n  ${total ? total + ' hit(s) — text touching or running over another object' : 'no text touches another object'}`);
process.exit(0);
