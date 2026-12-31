#!/usr/bin/env node
// Responsive layout checker: loads a page at several screen widths and reports layout bugs.
// Usage: node check-layout.mjs <url-or-file> [--widths 320,375,390,768,1024,1280,1440] [--out dir]
//        [--click "selector"] (repeatable: taps each selector in turn and checks every resulting screen)
//        [--setup file.js] (a script run in the page before load, e.g. to seed localStorage)
// Exit code 1 if any issue is found. Screenshots go to --out (default ./layout-check).
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const many = (n) => args.flatMap((a, i) => (a === n ? [args[i + 1]] : []));
let target = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!target) { console.error('Usage: node check-layout.mjs <url-or-file> [--widths ...] [--click sel]...'); process.exit(2); }
if (!/^https?:|^file:/.test(target)) target = 'file://' + path.resolve(target);
const fixedWidths = opt('--widths', null);
let widths = (fixedWidths || '320,375,390,430,768,1024,1280,1440').split(',').map(Number);
const out = opt('--out', 'layout-check'); fs.mkdirSync(out, { recursive: true });
const clicks = many('--click'); const setup = opt('--setup'); const setupJs = setup ? fs.readFileSync(setup, 'utf8') : null;

// Runs inside the page. Returns a list of problems with a selector-ish path for each.
function audit() {
  const W = document.documentElement.clientWidth, issues = [];
  const name = (el) => { const p = []; for (let e = el; e && e.nodeType === 1 && p.length < 4; e = e.parentElement) { let s = e.tagName.toLowerCase(); if (e.id) { s += '#' + e.id; p.unshift(s); break; } const c = [...e.classList].slice(0, 2).join('.'); if (c) s += '.' + c; p.unshift(s); } return p.join(' > '); };
  const txt = (el) => (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const visible = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return (!el.checkVisibility || el.checkVisibility()) && (r.width > 0 || el.scrollWidth > 0) && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  // 1. Sideways scrolling of the whole page
  const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (sw > W + 1) issues.push({ kind: 'page-overflow', msg: `page is ${sw}px wide in a ${W}px screen (sideways scroll)` });
  const all = [...document.querySelectorAll('body *')].filter(visible);
  for (const el of all) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (['SCRIPT', 'STYLE', 'SVG', 'PATH'].includes(el.tagName.toUpperCase())) continue;
    // 2. Element sticks out past the screen edge (ignores things meant to scroll sideways)
    if ((r.right > W + 1 || r.left < -1) && !el.closest('[data-scroll-x],.ribbon,.pklist') && cs.position !== 'fixed') {
      let scrollParent = false; for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') { scrollParent = true; break; } }
      if (!scrollParent) issues.push({ kind: 'off-screen', el: name(el), text: txt(el), msg: `extends to ${Math.round(r.left)}…${Math.round(r.right)}px` });
    }
    // 3. Text cut off: clipped content in a box (ellipsis or overflow hidden)
    const clips = cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis';
    if (clips && el.scrollWidth > el.clientWidth + 2 && el.children.length === 0 && txt(el) && !el.closest('[data-trunc]')) issues.push({ kind: 'text-cut', el: name(el), text: txt(el), msg: `needs ${el.scrollWidth}px, has ${el.clientWidth}px` });
    // 4. Text spilling out of its box without clipping (overlaps neighbours)
    if (!clips && el.children.length === 0 && txt(el) && el.scrollWidth > el.clientWidth + 2 && cs.display !== 'inline' && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) issues.push({ kind: 'text-spill', el: name(el), text: txt(el), msg: `text is ${el.scrollWidth}px in a ${el.clientWidth}px box (overlaps what's next to it)` });
    // 5. Form fields too narrow for their value (dates, numbers)
    if (/^(INPUT|SELECT)$/.test(el.tagName) && !['checkbox', 'radio', 'range', 'color', 'hidden'].includes(el.type)) {
      if (el.type === 'date' && r.width < 150) issues.push({ kind: 'field-narrow', el: name(el), msg: `date field is ${Math.round(r.width)}px wide; dates get clipped under ~150px` });
      else if (el.scrollWidth > el.clientWidth + 2 && el.value) issues.push({ kind: 'field-clip', el: name(el), text: el.value.slice(0, 30), msg: 'value is wider than the field' });
    }
    // 6. Tap targets smaller than 40px on touch-size screens
    if (W < 768 && el.matches('button,a,[role=button],input[type=checkbox],select') && (r.width < 32 || r.height < 32) && !el.closest('nav p') && txt(el) !== '') issues.push({ kind: 'small-tap', el: name(el), text: txt(el), msg: `${Math.round(r.width)}×${Math.round(r.height)}px (aim for 40px+)` });
  }
  // 7. Siblings overlapping each other inside rows/grids
  for (const parent of all.filter((e) => { const d = getComputedStyle(e).display; return d.includes('flex') || d.includes('grid'); })) {
    const kids = [...parent.children].filter(visible).filter((k) => getComputedStyle(k).position !== 'absolute');
    for (let i = 0; i < kids.length - 1; i++) { const a = kids[i].getBoundingClientRect(), b = kids[i + 1].getBoundingClientRect();
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 4 && oy > 4) issues.push({ kind: 'overlap', el: name(kids[i]) + '  ⟷  ' + name(kids[i + 1]), text: txt(kids[i]) + ' / ' + txt(kids[i + 1]), msg: `overlap ${Math.round(ox)}×${Math.round(oy)}px` }); }
  }
  // 8. Boxes that touch: two separate buttons, fields or cards with (almost) no gap. Happens when an item is added
  //    after something that has no bottom margin. Joined on purpose (a segmented control)? Add data-joined to the parent.
  const seen8 = (e) => { const c = getComputedStyle(e), b = c.backgroundColor; return c.position !== 'fixed' && c.position !== 'absolute' && (c.backgroundImage !== 'none' || (b !== 'transparent' && !/, 0\)$|\/ 0\)$/.test(b)) || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none') && parseFloat(c.borderTopLeftRadius) > 0; };
  const floats = (e) => { for (; e; e = e.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(e).position)) return true; return false; };
  const boxes = all.filter((e) => (e.matches('button,input:not([type=checkbox]):not([type=radio]),select,textarea,[role=button]') || e.matches('.card,[class*=card]')) && !e.closest('[data-joined]') && seen8(e) && !floats(e)).map((e) => [e, e.getBoundingClientRect()]);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [ea, a] = boxes[i], [eb, b] = boxes[j]; if (ea.contains(eb) || eb.contains(ea)) continue;
    const gx = Math.max(a.left, b.left) - Math.min(a.right, b.right), gy = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
    if ((gy < 4 && gx < -12) || (gx < 3 && gy < -12)) issues.push({ kind: 'touching', el: name(ea) + '  ⟷  ' + name(eb), text: txt(ea) + ' / ' + txt(eb), msg: `gap is ${Math.round(Math.max(gx, gy))}px (aim for 8px+)` }); }
  // de-duplicate repeats of the same element/kind
  const seen = new Set(); return issues.filter((x) => { const k = x.kind + x.el + x.msg.replace(/\d+/g, ''); if (seen.has(k)) return false; seen.add(k); return true; });
}

const browser = await chromium.launch(); let total = 0; const report = [];
// Layout bugs hide right at breakpoints, so also test each CSS min/max-width breakpoint and just past it.
if (!fixedWidths) {
  const ctx = await browser.newContext(); if (setupJs) await ctx.addInitScript(setupJs); const p = await ctx.newPage(); await p.goto(target); await p.waitForTimeout(600);
  const bps = await p.evaluate(() => { const out = new Set(); const walk = (rules) => { for (const r of rules) { if (r.media) for (const m of (r.conditionText || r.media.mediaText).matchAll(/(min|max)-width\s*:\s*(\d+)px/g)) { const n = +m[2]; if (n >= 300 && n <= 1800) { out.add(m[1] === 'min' ? n : n + 1); out.add(m[1] === 'min' ? n + 60 : n - 1); } } if (r.cssRules) walk(r.cssRules); } }; for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch {} } return [...out]; });
  await ctx.close(); widths = [...new Set([...widths, ...bps])].sort((a, b) => a - b);
  console.log('Testing widths (incl. breakpoints): ' + widths.join(', '));
}
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 844 : 900 }, deviceScaleFactor: 1, hasTouch: w < 768 });
  if (setupJs) await ctx.addInitScript(setupJs);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(target); await page.waitForTimeout(1200);
  const screens = [['start', null], ...clicks.map((c) => [c.replace(/[^a-z0-9]+/gi, '_').slice(0, 40), c])];
  for (const [label, sel] of screens) {
    if (sel) { try { await page.click(sel, { timeout: 2500 }); await page.waitForTimeout(400); } catch { report.push(`  [${w}px] could not tap ${sel} (not on this screen size?)`); continue; } }
    const issues = await page.evaluate(audit);
    await page.screenshot({ path: path.join(out, `${w}-${label}.png`), fullPage: true });
    for (const x of issues) report.push(`  [${w}px ${label}] ${x.kind}: ${x.el ? x.el + ' ' : ''}${x.text ? '"' + x.text + '" ' : ''}— ${x.msg}`);
    total += issues.length;
  }
  for (const e of errs) { report.push(`  [${w}px] JS error: ${e}`); total++; }
  await ctx.close();
}
await browser.close();
console.log(total ? `Found ${total} layout issue(s):\n` + report.join('\n') : `No layout issues at ${widths.join(', ')}px.`);
console.log(`Screenshots: ${path.resolve(out)}`);
process.exit(total ? 1 : 0);
