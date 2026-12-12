/* Gen 11 select list — a <select> opens OUR list, never the operating system's grey one.
   The <select> stays in the page and keeps its value, name, form and change events, so every
   page script that reads or listens to it works as before. Only the list that opens is ours:
   the Gen 11 pop-over (sheet card, soft shadow, 8px rows, a check on the chosen item), with a
   filter field once there are more than 12 options. Text never touches an edge; long options
   wrap instead of being cut.
   Keyboard, on a focused select: Space, Enter, Alt+↓ or F4 open the list. In the list: ↑ ↓
   Home End move, Enter picks, Esc closes and returns to the select, Tab closes, typing filters
   (or jumps, when there is no filter field). Selects with `multiple` or a size above 1 are
   already lists on the page and are left alone; `data-native` opts a select out.
   Desk entry "Dropdowns" (Dec 11): "one Gen 11 dropdown component … use it everywhere". */
(function () {
  'use strict';
  if (window.__aanSelect) return;
  window.__aanSelect = true;

  var open = null;   // { sel, box, list, items, active, q }
  var uid = 0;

  function text(o) { return (o.textContent || '').replace(/\s+/g, ' ').trim(); }
  function usable(s) { return s && s.tagName === 'SELECT' && !s.multiple && !(s.size > 1) && !s.disabled && !s.hasAttribute('data-native'); }

  function build(sel) {
    close(false);
    var box = document.createElement('div');
    box.className = 'aan-sl';
    var many = sel.options.length > 12;
    box.innerHTML =
      (many ? '<div class="aan-sl__search"><input type="search" class="aan-sl__q" placeholder="Type to filter" aria-label="Filter the list" autocomplete="off"></div>' : '') +
      '<div class="aan-sl__list" role="listbox" tabindex="-1"></div>' +
      '<div class="aan-sl__empty" hidden>Nothing matches</div>';
    var list = box.querySelector('.aan-sl__list');
    var lab = sel.getAttribute('aria-label') || '';
    if (!lab && sel.labels && sel.labels[0]) {             // a label that wraps the select must not read out every option
      var c = sel.labels[0].cloneNode(true);
      [].forEach.call(c.querySelectorAll('select, .aan-sl'), function (x) { x.remove(); });
      lab = text(c);
    }
    lab = lab || sel.title || '';
    if (lab) list.setAttribute('aria-label', lab.replace(/\s*\*$/, ''));
    if (!sel.id) sel.id = 'aan-sl-s' + (++uid);
    list.id = sel.id + '-list';

    var items = [], group = null;
    [].forEach.call(sel.options, function (o, i) {
      var g = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
      if (g && g !== group) {
        group = g;
        var h = document.createElement('div');
        h.className = 'aan-sl__grp';
        h.textContent = g.label;
        list.appendChild(h);
      }
      if (o.hidden) return;
      var it = document.createElement('div');
      it.className = 'aan-sl__it';
      it.setAttribute('role', 'option');
      it.id = list.id + '-' + i;
      it.dataset.i = i;
      if (o.disabled || (g && g.disabled)) it.setAttribute('aria-disabled', 'true');
      it.setAttribute('aria-selected', o.selected ? 'true' : 'false');
      it.innerHTML = '<span class="aan-sl__t"></span>' +
        '<svg class="aan-sl__ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      it.firstChild.textContent = text(o) || ' ';
      it._grp = group;
      list.appendChild(it);
      items.push(it);
    });

    document.body.appendChild(box);
    open = { sel: sel, box: box, list: list, items: items, active: -1, q: box.querySelector('.aan-sl__q') };
    sel.setAttribute('aria-expanded', 'true');
    sel.setAttribute('aria-controls', list.id);
    place();
    var cur = -1;
    items.some(function (it, k) { if (it.getAttribute('aria-selected') === 'true') { cur = k; return true; } });
    setActive(cur < 0 ? firstEnabled(0, 1) : cur, true);
    (open.q || list).focus({ preventScroll: true });
  }

  function place() {
    if (!open) return;
    var r = open.sel.getBoundingClientRect(), b = open.box, gap = 6, edge = 16;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    b.style.minWidth = Math.max(200, Math.round(r.width)) + 'px';
    b.style.left = '0px'; b.style.top = '0px'; b.style.maxHeight = '';
    var below = vh - r.bottom - gap - edge, above = r.top - gap - edge;
    var natural = b.scrollHeight;
    var up = natural > below && above > below;
    var room = Math.max(120, Math.min(420, up ? above : below));
    b.style.maxHeight = room + 'px';
    var h = Math.min(natural, room), w = b.offsetWidth;
    var left = Math.min(Math.max(edge, r.left), vw - w - edge);
    b.style.left = Math.round(left) + 'px';
    b.style.top = Math.round(up ? r.top - gap - h : r.bottom + gap) + 'px';
    b.classList.toggle('aan-sl--up', up);
  }

  function shown() { return open.items.filter(function (it) { return !it.hidden; }); }
  function enabled(it) { return it && !it.hidden && it.getAttribute('aria-disabled') !== 'true'; }
  function firstEnabled(from, step) {
    for (var k = from; k >= 0 && k < open.items.length; k += step) if (enabled(open.items[k])) return k;
    return -1;
  }
  function setActive(k, center) {
    if (!open) return;
    open.items.forEach(function (it) { it.classList.remove('is-active'); });
    open.active = k;
    var it = open.items[k];
    if (!it) { open.list.removeAttribute('aria-activedescendant'); return; }
    it.classList.add('is-active');
    open.list.setAttribute('aria-activedescendant', it.id);
    if (open.q) open.q.setAttribute('aria-activedescendant', it.id);
    var l = open.list, top = it.offsetTop, bot = top + it.offsetHeight;
    if (center) l.scrollTop = Math.max(0, top - l.clientHeight / 2 + it.offsetHeight / 2);
    else if (top < l.scrollTop) l.scrollTop = top - 6;
    else if (bot > l.scrollTop + l.clientHeight) l.scrollTop = bot - l.clientHeight + 6;
  }

  function pick(it) {
    if (!open || !enabled(it)) return;
    var s = open.sel, i = +it.dataset.i;
    close(true);
    if (s.selectedIndex !== i) {
      s.selectedIndex = i;
      s.dispatchEvent(new Event('input', { bubbles: true }));
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function close(refocus) {
    if (!open) return;
    var s = open.sel;
    open.box.remove();
    s.setAttribute('aria-expanded', 'false');
    open = null;
    if (refocus) s.focus({ preventScroll: true });
  }

  function filter(q) {
    q = q.trim().toLowerCase();
    open.items.forEach(function (it) { it.hidden = !!q && it.textContent.toLowerCase().indexOf(q) < 0; });
    [].forEach.call(open.list.querySelectorAll('.aan-sl__grp'), function (g) {
      var any = open.items.some(function (it) { return !it.hidden && it._grp && it._grp.label === g.textContent; });
      g.hidden = !any;
    });
    open.box.querySelector('.aan-sl__empty').hidden = shown().length > 0;
    setActive(firstEnabled(0, 1), false);
    place();
  }

  var typed = '', typedAt = 0;
  function jump(ch) {
    var now = Date.now();
    typed = now - typedAt < 700 ? typed + ch : ch;
    typedAt = now;
    var n = open.items.length;
    for (var k = 1; k <= n; k++) {
      var j = (open.active + (typed.length > 1 ? 0 : 1) + k - 1 + n) % n, it = open.items[j];
      if (enabled(it) && it.textContent.trim().toLowerCase().indexOf(typed.toLowerCase()) === 0) { setActive(j, false); return; }
    }
  }

  // mouse: the select opens our list; a click elsewhere closes it
  document.addEventListener('mousedown', function (e) {
    var s = e.target.closest && e.target.closest('select');
    if (usable(s)) {
      e.preventDefault();
      if (open && open.sel === s) { close(true); return; }
      s.focus({ preventScroll: true });
      build(s);
      return;
    }
    if (open && !open.box.contains(e.target)) close(false);
  }, true);

  document.addEventListener('click', function (e) {
    if (!open) return;
    var it = e.target.closest && e.target.closest('.aan-sl__it');
    if (it && open.box.contains(it)) pick(it);
  });

  document.addEventListener('mousemove', function (e) {
    if (!open) return;
    var it = e.target.closest && e.target.closest('.aan-sl__it');
    if (it && open.box.contains(it) && enabled(it)) {
      var k = open.items.indexOf(it);
      if (k !== open.active) setActive(k, false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!open) {
      var s = e.target;
      if (usable(s) && (e.key === ' ' || e.key === 'Enter' || e.key === 'F4' || (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')))) {
        e.preventDefault();
        build(s);
      }
      return;
    }
    var k = open.active;
    switch (e.key) {
      case 'Escape': e.preventDefault(); e.stopImmediatePropagation(); close(true); return;   // only the list closes, not a calendar under it
      case 'Tab': close(false); return;
      case 'ArrowDown': e.preventDefault(); var d = firstEnabled(k + 1, 1); if (d >= 0) setActive(d, false); return;
      case 'ArrowUp': e.preventDefault(); var u = firstEnabled(k - 1, -1); if (u >= 0) setActive(u, false); return;
      case 'Home': if (!open.q) { e.preventDefault(); setActive(firstEnabled(0, 1), false); } return;
      case 'End': if (!open.q) { e.preventDefault(); setActive(firstEnabled(open.items.length - 1, -1), false); } return;
      case 'Enter': e.preventDefault(); pick(open.items[k]); return;
      case ' ': if (!open.q) { e.preventDefault(); pick(open.items[k]); } return;
    }
    if (!open.q && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { jump(e.key); }
  }, true);

  document.addEventListener('input', function (e) {
    if (open && e.target === open.q) filter(open.q.value);
  });

  window.addEventListener('resize', function () { close(false); });
  document.addEventListener('scroll', function (e) {
    if (open && !open.box.contains(e.target)) place();
  }, true);
})();
