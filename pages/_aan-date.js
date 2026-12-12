/* Gen 11 date picker — a date field opens OUR calendar, never the operating system's.
   The <input type="date|datetime-local"> stays in the page: you can still type into it, and it
   keeps its value, name and change events. Its native calendar icon is hidden (CSS); our
   calendar icon sits in the same place. A click on the icon, Alt+↓ or F4 opens the calendar:
   month and year with ‹ ›, the week from Sunday (US), today ringed, the chosen day filled,
   Today and Clear underneath. A datetime field adds the time under the calendar (hour, minutes
   in 5-minute steps, AM / PM — our select lists).
   Keyboard in the calendar: arrows move a day / a week, PageUp / PageDown a month, Home / End
   the week, Enter picks, Esc closes and returns to the field. `data-native` opts a field out. */
(function () {
  'use strict';
  if (window.__aanDate) return;
  window.__aanDate = true;

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  var open = null;   // { inp, box, view: Date (1st of month), focus: Date, time: bool }

  function usable(i) { return i && i.tagName === 'INPUT' && (i.type === 'date' || i.type === 'datetime-local') && !i.disabled && !i.readOnly && !i.hasAttribute('data-native'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v || '');
    if (!m) return null;
    return { d: new Date(+m[1], +m[2] - 1, +m[3]), h: m[4] != null ? +m[4] : null, mi: m[5] != null ? +m[5] : null };
  }
  function same(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function inRange(d) {
    var i = open.inp, v = ymd(d);
    return !(i.min && v < i.min.slice(0, 10)) && !(i.max && v > i.max.slice(0, 10));
  }

  function build(inp) {
    close(false);
    var cur = parse(inp.value), now = new Date();
    var focus = cur ? cur.d : new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var box = document.createElement('div');
    box.className = 'aan-dp';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Choose a date');
    document.body.appendChild(box);
    open = { inp: inp, box: box, view: new Date(focus.getFullYear(), focus.getMonth(), 1), focus: focus, time: inp.type === 'datetime-local', h: cur && cur.h != null ? cur.h : 9, mi: cur && cur.mi != null ? cur.mi : 0 };
    inp.setAttribute('aria-expanded', 'true');
    render();
    place();
    var f = box.querySelector('.aan-dp__d[tabindex="0"]');
    if (f) f.focus({ preventScroll: true });
  }

  function render() {
    var o = open, v = o.view, sel = parse(o.inp.value), today = new Date();
    var first = new Date(v.getFullYear(), v.getMonth(), 1 - v.getDay());
    var h = '<div class="aan-dp__hd">' +
      '<button type="button" class="aan-dp__nav" data-nav="-1" aria-label="Previous month"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg></button>' +
      '<div class="aan-dp__t" aria-live="polite">' + MONTHS[v.getMonth()] + ' ' + v.getFullYear() + '</div>' +
      '<button type="button" class="aan-dp__nav" data-nav="1" aria-label="Next month"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg></button>' +
      '</div><div class="aan-dp__grid" role="grid">' +
      DAYS.map(function (d) { return '<div class="aan-dp__wd" role="columnheader">' + d + '</div>'; }).join('');
    for (var k = 0; k < 42; k++) {
      var d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + k);
      var cls = 'aan-dp__d' + (d.getMonth() !== v.getMonth() ? ' is-out' : '') + (same(d, today) ? ' is-today' : '') + (sel && same(d, sel.d) ? ' is-on' : '');
      var ok = inRange(d);
      h += '<button type="button" role="gridcell" class="' + cls + '" data-d="' + ymd(d) + '"' + (same(d, o.focus) ? ' tabindex="0"' : ' tabindex="-1"') +
        (sel && same(d, sel.d) ? ' aria-selected="true"' : '') + (ok ? '' : ' disabled') + ' aria-label="' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + '">' + d.getDate() + '</button>';
    }
    h += '</div>';
    if (o.time) {
      var h12 = o.h % 12 === 0 ? 12 : o.h % 12, ap = o.h < 12 ? 'AM' : 'PM';
      h += '<div class="aan-dp__tm"><span class="aan-dp__tl">Time</span>' +
        '<select class="sel aan-dp__h" aria-label="Hour">' + [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (x) { return '<option' + (x === h12 ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' +
        '<span class="aan-dp__colon">:</span>' +
        '<select class="sel aan-dp__m" aria-label="Minutes">' + Array.apply(null, Array(12)).map(function (_, i) { var m = i * 5; return '<option value="' + m + '"' + (m === o.mi - (o.mi % 5) ? ' selected' : '') + '>' + pad(m) + '</option>'; }).join('') + '</select>' +
        '<select class="sel aan-dp__ap" aria-label="AM or PM"><option' + (ap === 'AM' ? ' selected' : '') + '>AM</option><option' + (ap === 'PM' ? ' selected' : '') + '>PM</option></select>' +
        '</div>';
    }
    h += '<div class="aan-dp__ft"><button type="button" class="aan-dp__lk" data-act="today">Today</button>' +
      (o.inp.required ? '' : '<button type="button" class="aan-dp__lk" data-act="clear">Clear</button>') + '</div>';
    o.box.innerHTML = h;
  }

  function place() {
    if (!open) return;
    var r = open.inp.getBoundingClientRect(), b = open.box, gap = 6, edge = 16;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var w = b.offsetWidth, hh = b.offsetHeight;
    var up = vh - r.bottom - gap - edge < hh && r.top - gap - edge > vh - r.bottom;
    b.style.left = Math.round(Math.min(Math.max(edge, r.left), vw - w - edge)) + 'px';
    b.style.top = Math.round(up ? Math.max(edge, r.top - gap - hh) : Math.min(r.bottom + gap, vh - hh - edge)) + 'px';
  }

  function commit(dateStr) {
    var i = open.inp, val = '';
    if (dateStr) {
      val = dateStr;
      if (open.time) val += 'T' + pad(open.h) + ':' + pad(open.mi);
    }
    var changed = i.value !== val;
    i.value = val;
    if (changed) {
      i.dispatchEvent(new Event('input', { bubbles: true }));
      i.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function pickDay(btn) {
    if (!btn || btn.disabled) return;
    commit(btn.dataset.d);
    if (open.time) { open.focus = parse(btn.dataset.d).d; render(); var f = open.box.querySelector('.aan-dp__d[tabindex="0"]'); if (f) f.focus(); return; }
    close(true);
  }

  function readTime() {
    var b = open.box, hh = +b.querySelector('.aan-dp__h').value, mm = +b.querySelector('.aan-dp__m').value, ap = b.querySelector('.aan-dp__ap').value;
    open.h = (hh % 12) + (ap === 'PM' ? 12 : 0);
    open.mi = mm;
    var cur = parse(open.inp.value);
    commit(ymd(cur ? cur.d : open.focus));
  }

  function moveFocus(days, months) {
    var f = open.focus;
    var n = months ? new Date(f.getFullYear(), f.getMonth() + months, Math.min(f.getDate(), 28)) : new Date(f.getFullYear(), f.getMonth(), f.getDate() + days);
    open.focus = n;
    open.view = new Date(n.getFullYear(), n.getMonth(), 1);
    render();
    var b = open.box.querySelector('.aan-dp__d[data-d="' + ymd(n) + '"]');
    if (b) b.focus({ preventScroll: true });
  }

  function close(refocus) {
    if (!open) return;
    var i = open.inp;
    open.box.remove();
    i.setAttribute('aria-expanded', 'false');
    open = null;
    if (refocus) i.focus({ preventScroll: true });
  }

  // the field: a click on our calendar icon (its right 34px) opens the calendar
  document.addEventListener('mousedown', function (e) {
    var i = e.target;
    if (usable(i)) {
      var r = i.getBoundingClientRect();
      if (e.clientX >= r.right - 34) {
        e.preventDefault();
        if (open && open.inp === i) { close(true); return; }
        i.focus({ preventScroll: true });
        build(i);
        return;
      }
    }
    if (open && !open.box.contains(e.target) && !(e.target.closest && e.target.closest('.aan-sl'))) close(false);
  }, true);

  document.addEventListener('click', function (e) {
    if (!open || !open.box.contains(e.target)) return;
    var nav = e.target.closest('[data-nav]'), d = e.target.closest('.aan-dp__d'), act = e.target.closest('[data-act]');
    if (nav) { open.view = new Date(open.view.getFullYear(), open.view.getMonth() + +nav.dataset.nav, 1); open.focus = new Date(open.view); render(); return; }
    if (d) { pickDay(d); return; }
    if (act && act.dataset.act === 'today') { var t = new Date(); pickDay({ dataset: { d: ymd(t) } }); return; }
    if (act && act.dataset.act === 'clear') { commit(''); close(true); }
  });

  document.addEventListener('change', function (e) {
    if (open && open.box.contains(e.target) && e.target.tagName === 'SELECT') readTime();
  });

  document.addEventListener('keydown', function (e) {
    if (!open) {
      if (usable(e.target) && (e.key === 'F4' || (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')))) { e.preventDefault(); build(e.target); }
      return;
    }
    if (document.querySelector('.aan-sl')) return;           // a time list is open: it owns the keys
    var onDay = e.target.classList && e.target.classList.contains('aan-dp__d');
    switch (e.key) {
      case 'Escape': e.preventDefault(); e.stopPropagation(); close(true); return;
      case 'Tab': if (!open.box.contains(document.activeElement)) close(false); return;
    }
    if (!onDay) return;
    var map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [-7, 0], ArrowDown: [7, 0], PageUp: [0, -1], PageDown: [0, 1] };
    if (map[e.key]) { e.preventDefault(); moveFocus(map[e.key][0], map[e.key][1]); return; }
    if (e.key === 'Home') { e.preventDefault(); moveFocus(-open.focus.getDay(), 0); return; }
    if (e.key === 'End') { e.preventDefault(); moveFocus(6 - open.focus.getDay(), 0); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickDay(e.target); }
  }, true);

  window.addEventListener('resize', function () { close(false); });
  document.addEventListener('scroll', function (e) { if (open && !open.box.contains(e.target)) place(); }, true);
})();
