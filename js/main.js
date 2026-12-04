/* VOLT landing page: range cards, comparison, running-cost calculator, dealer finder,
   test-ride form, 360° viewer, and the lazy-loaded 3D showroom. Data lives in js/data.js. */
(function () {
  'use strict';
  var D = window.VOLT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = D.rs;
  var byId = {};
  D.models.forEach(function (m) { byId[m.id] = m; });
  var variants = [];
  D.models.forEach(function (m) { m.variants.forEach(function (v) { variants.push(Object.assign({ model: m }, v)); }); });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var maxR = function (v) { return v.range[v.range.length - 1]; };

  /* ---------- header menu ---------- */
  var menu = $('#menu'), nav = $('#nav');
  menu.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(o));
    menu.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- range cards ---------- */
  function span(arr, f) {
    var lo = Math.min.apply(null, arr), hi = Math.max.apply(null, arr);
    return lo === hi ? f(lo) : f(lo) + '–' + f(hi);
  }
  var kw = function (w) { return String(+(w / 1000).toFixed(1)); };
  $('#cards').innerHTML = D.models.map(function (m) {
    var n = m.variants.length;
    var prices = m.variants.map(function (v) { return v.price; });
    var ranges = [];
    m.variants.forEach(function (v) { ranges = ranges.concat(v.range); });
    return '<article class="card">' +
      '<div class="card-pic"><img src="assets/img/card-' + m.id + '.webp" width="1000" height="569" loading="lazy" alt="VOLT ' + m.name + ' electric scooter, side view"></div>' +
      '<div class="card-body"><h3>' + m.name + '</h3><p class="tag">' + esc(m.tagline) + '</p>' +
      '<p class="from">' + (n > 1 ? n + ' variants, from' : 'One variant') + '<b>' + rs(Math.min.apply(null, prices)) + '</b></p>' +
      '<ul class="mini">' +
      '<li><b>' + span(ranges, String) + ' km</b><span>Range</span></li>' +
      '<li><b>' + span(m.variants.map(function (v) { return v.speed; }), String) + ' km/h</b><span>Top speed</span></li>' +
      '<li><b>' + span(m.variants.map(function (v) { return v.motor; }), kw) + ' kW</b><span>Motor</span></li></ul>' +
      '<div class="dots">' + m.colors.map(function (c) { return '<span class="dot" style="background:' + c[1] + '" title="' + esc(c[0]) + '"></span>'; }).join('') +
      '<span>' + m.colors.map(function (c) { return c[0]; }).join(', ') + '</span></div>' +
      '<div class="card-cta"><a class="btn btn-lime" href="#showroom" data-go="' + m.id + '">View in showroom</a>' +
      '<button class="btn btn-ghost" type="button" data-spin="' + m.id + '">360° view</button></div></div></article>';
  }).join('');

  /* ---------- comparison table ---------- */
  var cmp = { chem: 'all', key: 'price', dir: 1 };
  var tbody = $('#cmp tbody');
  var best = {
    kwh: Math.max.apply(null, variants.map(D.kwh)),
    range: Math.max.apply(null, variants.map(maxR)),
    speed: Math.max.apply(null, variants.map(function (v) { return v.speed; })),
    motor: Math.max.apply(null, variants.map(function (v) { return v.motor; })),
    price: Math.min.apply(null, variants.map(function (v) { return v.price; }))
  };
  function val(v, k) {
    if (k === 'name') return v.name;
    if (k === 'kwh') return D.kwh(v);
    if (k === 'range') return maxR(v);
    return v[k];
  }
  function renderCmp() {
    var rows = variants.filter(function (v) {
      return cmp.chem === 'all' || (cmp.chem === 'Graphene' ? v.chem === 'Graphene' : v.chem !== 'Graphene');
    });
    rows.sort(function (a, b) {
      var x = val(a, cmp.key), y = val(b, cmp.key);
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * cmp.dir || a.price - b.price;
    });
    var hi = function (on) { return on ? ' best' : ''; };
    tbody.innerHTML = rows.map(function (v) {
      return '<tr>' +
        '<td class="v" data-l="Variant"><b>' + esc(v.name) + '</b></td>' +
        '<td data-l="Battery">' + esc(v.battery) + '</td>' +
        '<td class="num' + hi(D.kwh(v) === best.kwh) + '" data-l="Energy">' + D.kwh(v).toFixed(2) + ' kWh</td>' +
        '<td class="num' + hi(maxR(v) === best.range) + '" data-l="Range">' + D.rangeText(v.range) + ' km</td>' +
        '<td class="num' + hi(v.speed === best.speed) + '" data-l="Top speed">' + v.speed + ' km/h</td>' +
        '<td class="num' + hi(v.motor === best.motor) + '" data-l="Motor">' + v.motor.toLocaleString('en-US') + ' W</td>' +
        '<td data-l="Battery warranty">' + D.warrantyText(v.bw) + '</td>' +
        '<td class="num p' + hi(v.price === best.price) + '" data-l="Price">' + rs(v.price) + '</td></tr>';
    }).join('');
    $$('#cmp th').forEach(function (th) {
      var b = $('button', th);
      if (!b) return;
      var on = b.getAttribute('data-sort') === cmp.key;
      if (on) { th.setAttribute('aria-sort', cmp.dir > 0 ? 'ascending' : 'descending'); b.setAttribute('data-dir', cmp.dir > 0 ? 'asc' : 'desc'); }
      else { th.removeAttribute('aria-sort'); b.removeAttribute('data-dir'); }
    });
  }
  $('#cmp thead').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-sort]'); if (!b) return;
    var k = b.getAttribute('data-sort');
    if (cmp.key === k) cmp.dir *= -1; else { cmp.key = k; cmp.dir = (k === 'name' || k === 'price') ? 1 : -1; }
    renderCmp();
  });
  $$('.chips .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      cmp.chem = c.getAttribute('data-chem');
      $$('.chips .chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
      renderCmp();
    });
  });
  renderCmp();

  /* ---------- running-cost calculator ---------- */
  var cVar = $('#c-variant');
  cVar.innerHTML = D.models.map(function (m) {
    return '<optgroup label="' + m.name + '">' + m.variants.map(function (v) {
      return '<option value="' + esc(v.name) + '"' + (v.name === 'STORM' ? ' selected' : '') + '>' + esc(v.name) + ', ' + rs(v.price) + '</option>';
    }).join('') + '</optgroup>';
  }).join('');
  var LOSS = 1.1, DAYS = 30;
  function money2(n) { return 'Rs ' + n.toFixed(2); }
  function calc() {
    var v = variants.filter(function (x) { return x.name === cVar.value; })[0] || variants[0];
    var km = +$('#c-km').value, petrol = Math.max(0, +$('#c-petrol').value || 0), kml = Math.max(0, +$('#c-kml').value || 0), tariff = Math.max(0, +$('#c-tariff').value || 0);
    $('#c-km-out').textContent = km + ' km';
    var pack = D.kwh(v), rng = v.range[0], month = km * DAYS;
    var ePerKm = pack * LOSS / rng * tariff;
    var pPerKm = kml > 0 ? petrol / kml : 0;
    var pCost = month * pPerKm, eCost = month * ePerKm, save = pCost - eCost;
    $('#c-save').textContent = rs(Math.max(0, save));
    $('#c-save-sub').textContent = kml <= 0 ? 'Enter how far a petrol bike goes on a litre.'
      : save > 0 ? 'compared with a petrol bike' : 'At these rates the petrol bike costs less. Check the numbers on the left.';
    var top = Math.max(pCost, eCost, 1);
    $('#c-bars').innerHTML = [['Petrol bike', pCost, '#b9b8b0'], [v.name, eCost, '#111111']].map(function (r) {
      return '<div class="bar-row"><span>' + esc(r[0]) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + (r[1] / top * 100).toFixed(1) + '%;background:' + r[2] + '"></div></div><b>' + rs(r[1]) + '</b></div>';
    }).join('');
    $('#c-facts').innerHTML =
      '<div><dt>Petrol per km</dt><dd>' + money2(pPerKm) + '</dd></div>' +
      '<div><dt>' + esc(v.name) + ' per km</dt><dd>' + money2(ePerKm) + '</dd></div>' +
      '<div><dt>One full charge</dt><dd>' + rs(pack * LOSS * tariff) + '</dd></div>' +
      '<div><dt>Saved in a year</dt><dd>' + rs(Math.max(0, save) * 12) + '</dd></div>' +
      '<div><dt>Battery</dt><dd>' + pack.toFixed(2) + ' kWh</dd></div>' +
      '<div><dt>Distance a month</dt><dd>' + month.toLocaleString('en-US') + ' km</dd></div>' +
      '<p class="sum">Electric: ' + pack.toFixed(2) + ' kWh × 1.1 ÷ ' + rng + ' km × Rs ' + tariff + ' = ' + money2(ePerKm) + ' per km. Petrol: Rs ' + petrol + ' ÷ ' + kml + ' km = ' + money2(pPerKm) + ' per km.</p>';
  }
  $('#cost-form').addEventListener('input', calc);
  calc();

  /* ---------- dealer finder ---------- */
  var counts = {};
  D.dealers.forEach(function (d) { counts[d.city] = (counts[d.city] || 0) + 1; });
  var cities = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
  var topCount = counts[cities[0]];
  var dl = { city: 'all', q: '' };
  $('#dl-intro').textContent = D.dealers.length + ' authorised 3S dealerships for sales, service and spare parts, across ' + cities.length + ' cities.';
  $('#dl-cities').innerHTML = '<button class="city" type="button" data-city="all" aria-pressed="true"><span>All cities</span><b>' + D.dealers.length + '</b></button>' +
    cities.map(function (c) {
      return '<button class="city" type="button" data-city="' + esc(c) + '" aria-pressed="false"><span>' + esc(c) + '</span><b>' + counts[c] + '</b><i style="width:' + (counts[c] / topCount * 100).toFixed(0) + '%"></i></button>';
    }).join('');
  function mapsUrl(d) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.name + ', ' + d.address + ', ' + d.city); }
  function renderDealers() {
    var q = dl.q.trim().toLowerCase();
    var list = D.dealers.filter(function (d) {
      if (dl.city !== 'all' && d.city !== dl.city) return false;
      return !q || (d.name + ' ' + d.address + ' ' + d.city).toLowerCase().indexOf(q) > -1;
    });
    var where = dl.city === 'all' ? 'across Pakistan' : 'in ' + dl.city;
    $('#dl-count').textContent = list.length === 1 ? '1 dealership ' + where + (q ? ' matching "' + dl.q.trim() + '"' : '')
      : list.length + ' dealerships ' + where + (q ? ' matching "' + dl.q.trim() + '"' : '');
    $('#dl-list').innerHTML = list.length ? list.map(function (d) {
      return '<article class="dealer"><p class="c">' + esc(d.city) + '</p><h3>' + esc(d.name) + '</h3><p>' + esc(d.address) + '</p>' +
        '<div class="ph">' + d.phones.map(function (p) { return '<a href="' + D.telHref(p) + '">' + esc(p) + '</a>'; }).join('') +
        '<a class="dir" href="' + mapsUrl(d) + '" target="_blank" rel="noopener">Directions</a></div></article>';
    }).join('') : '<p class="empty">No dealer matches that search. Call 021-111-300-375 and we will point you to the nearest one.</p>';
  }
  $('#dl-cities').addEventListener('click', function (e) {
    var b = e.target.closest('.city'); if (!b) return;
    dl.city = b.getAttribute('data-city');
    $$('#dl-cities .city').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    renderDealers();
  });
  $('#dl-q').addEventListener('input', function (e) { dl.q = e.target.value; renderDealers(); });
  renderDealers();

  /* ---------- test-ride form ---------- */
  var rCity = $('#r-city'), rModel = $('#r-model'), rDate = $('#r-date');
  rCity.innerHTML = '<option value="">Select your city</option>' + cities.slice().sort().map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '<option value="Other">Another city</option>';
  rModel.innerHTML = '<option value="Not sure yet">Not sure yet</option>' + D.models.map(function (m) {
    return '<optgroup label="' + m.name + '">' + m.variants.map(function (v) { return '<option>' + esc(v.name) + '</option>'; }).join('') + '</optgroup>';
  }).join('');
  var today = new Date();
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  rDate.min = iso(today);
  rCity.addEventListener('change', function () {
    var c = rCity.value, near = $('#r-near');
    if (!c || c === 'Other') { near.textContent = c ? 'We will find the closest dealer to you.' : ''; return; }
    var ds = D.dealers.filter(function (d) { return d.city === c; });
    near.innerHTML = '<b>' + ds.length + (ds.length === 1 ? ' dealer' : ' dealers') + ' in ' + esc(c) + ':</b> ' +
      esc(ds.slice(0, 3).map(function (d) { return d.name; }).join(', ')) + (ds.length > 3 ? ' and ' + (ds.length - 3) + ' more' : '') + '.';
  });
  $('#ride-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#r-name'), phone = $('#r-phone'), st = $('#r-status');
    [name, phone, rCity].forEach(function (f) { f.setAttribute('data-touched', ''); });
    var digits = phone.value.replace(/\D/g, '');
    var errs = [];
    if (name.value.trim().length < 2) errs.push('your name');
    if (digits.length < 10) errs.push('a mobile number');
    if (!rCity.value) errs.push('your city');
    phone.setCustomValidity(digits.length < 10 ? 'Enter a mobile number' : '');
    if (errs.length) {
      st.className = 'r-status err';
      st.textContent = 'Please add ' + (errs.length > 1 ? errs.slice(0, -1).join(', ') + ' and ' + errs[errs.length - 1] : errs[0]) + '.';
      return;
    }
    var day = '';
    if (rDate.value) {
      var p = rDate.value.split('-');
      day = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    }
    var lines = [
      'Assalam o Alaikum VOLT, I would like to book a test ride.',
      'Name: ' + name.value.trim(),
      'Mobile: ' + phone.value.trim(),
      'City: ' + rCity.value,
      'Bike: ' + rModel.value,
      'Preferred: ' + (day ? day + ', ' : '') + $('#r-time').value
    ];
    var notes = $('#r-notes').value.trim();
    if (notes) lines.push('Notes: ' + notes);
    window.open('https://wa.me/' + D.contact.whatsappIntl + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    st.className = 'r-status ok';
    st.textContent = 'WhatsApp is opening with your request. Press send there and our team will confirm your ride.';
  });
  function book(variantName) {
    if (variantName && $$('option', rModel).some(function (o) { return o.value === variantName; })) rModel.value = variantName;
    var target = $('#ride');
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { $('#r-name').focus({ preventScroll: true }); }, reduce ? 0 : 700);
  }

  /* ---------- 360° viewer ---------- */
  var dlg = $('#spin'), sImg = $('#spin-img'), sRange = $('#spin-range'), sView = $('#spin-view');
  var spin = { m: null, i: 1, auto: 0, mode: 'spin' };
  function setSpin(i) {
    spin.i = (i + 6) % 6;
    sImg.src = 'assets/img/spin/' + spin.m.id + '-' + (spin.i + 1) + '.webp';
    sRange.value = spin.i;
  }
  function stopAuto() { clearInterval(spin.auto); spin.auto = 0; }
  function showColour(btn) {
    $$('.swatch-btn', dlg).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    var file = btn.getAttribute('data-file');
    if (file) {
      spin.mode = 'colour'; stopAuto();
      sImg.src = 'assets/img/swatch/' + file + '.webp';
      sImg.alt = 'VOLT ' + spin.m.name + ' in ' + btn.getAttribute('data-name');
      $('.spin-ctl', dlg).style.visibility = 'hidden';
      $('.spin-tip', dlg).style.visibility = 'hidden';
    } else {
      spin.mode = 'spin';
      sImg.alt = 'VOLT ' + spin.m.name + ', 360° view';
      $('.spin-ctl', dlg).style.visibility = '';
      $('.spin-tip', dlg).style.visibility = '';
      setSpin(spin.i);
    }
  }
  function openSpin(id) {
    var m = byId[id]; if (!m) return;
    spin.m = m; spin.mode = 'spin';
    $('#spin-title').textContent = m.name;
    $('#spin-sub').textContent = '360° view in ' + m.spinColor.toLowerCase() + '. ' + (m.colors.length > 1 ? m.colors.length + ' colours to choose from.' : 'Available in black.');
    for (var k = 1; k <= 6; k++) { var pre = new Image(); pre.src = 'assets/img/spin/' + m.id + '-' + k + '.webp'; }
    $('#spin-colors').innerHTML = '<button class="swatch-btn" type="button" aria-pressed="true">360° view</button>' +
      m.colors.map(function (c) {
        return '<button class="swatch-btn" type="button" aria-pressed="false" data-file="' + c[2] + '" data-name="' + esc(c[0]) + '"><span class="dot" style="background:' + c[1] + '"></span>' + esc(c[0]) + '</button>';
      }).join('');
    showColour($('.swatch-btn', dlg));
    setSpin(1);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    stopAuto();
    if (!reduce) spin.auto = setInterval(function () { setSpin(spin.i + 1); }, 900);
  }
  $('#spin-colors').addEventListener('click', function (e) { var b = e.target.closest('.swatch-btn'); if (b) showColour(b); });
  $('#spin-prev').addEventListener('click', function () { stopAuto(); setSpin(spin.i - 1); });
  $('#spin-next').addEventListener('click', function () { stopAuto(); setSpin(spin.i + 1); });
  sRange.addEventListener('input', function () { stopAuto(); setSpin(+sRange.value); });
  sView.addEventListener('keydown', function (e) {
    if (spin.mode !== 'spin') return;
    if (e.key === 'ArrowRight') { stopAuto(); setSpin(spin.i + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { stopAuto(); setSpin(spin.i - 1); e.preventDefault(); }
  });
  var sx = null;
  sView.addEventListener('pointerdown', function (e) { if (spin.mode !== 'spin') return; sx = e.clientX; stopAuto(); try { sView.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } });
  sView.addEventListener('pointermove', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx;
    if (Math.abs(dx) > 48) { setSpin(spin.i + (dx < 0 ? 1 : -1)); sx = e.clientX; }
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { sView.addEventListener(t, function () { sx = null; }); });
  $('.spin-x', dlg).addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', stopAuto);

  /* ---------- 3D showroom (loaded when it comes near the screen) ---------- */
  var sr = $('#sr'), showroom = null, queued = null, booting = false;
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = function () { rej(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function srFail(kind) {
    var msg = {
      file: 'The 3D showroom needs the page to be opened from a web address. Run preview.cmd in the project folder, or upload the folder to your web host.',
      webgl: 'This browser cannot draw the 3D showroom. Every bike can still be turned in 360°.',
      net: 'The showroom could not load. Check your connection and refresh the page.'
    }[kind] || '';
    $('.sr-load-msg', sr).textContent = kind === 'file' ? 'Showroom preview needs a web server' : 'The 3D showroom is unavailable';
    $('.sr-meter', sr).style.display = 'none';
    var p = document.createElement('p'); p.className = 'small'; p.textContent = msg;
    var row = document.createElement('div'); row.className = 'sr-fallback';
    row.innerHTML = D.models.map(function (m) { return '<button class="btn btn-ghost" type="button" data-spin="' + m.id + '">' + m.name + ' in 360°</button>'; }).join('');
    $('.sr-load', sr).appendChild(p); $('.sr-load', sr).appendChild(row);
    $('.sr-bar', sr).style.display = 'none'; $('.sr-hint', sr).style.display = 'none';
    $('.sr-map', sr).style.display = 'none'; $('.sr-panel', sr).style.display = 'none';
  }
  function boot() {
    if (booting) return; booting = true;
    if (location.protocol === 'file:') { srFail('file'); return; }
    (window.THREE ? Promise.resolve() : loadScript(THREE_URL))
      .then(function () { return window.VoltShowroom ? null : loadScript('js/showroom.js'); })
      .then(function () {
        showroom = window.VoltShowroom.init(sr, { openSpin: openSpin, book: book, fail: srFail });
        if (showroom && queued) { queued(showroom); queued = null; }
      })
      .catch(function (err) { console.warn(err); srFail('net'); });
  }
  function withShowroom(fn) { if (showroom) fn(showroom); else { queued = fn; boot(); } }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); }
    }, { rootMargin: '700px 0px' });
    io.observe(sr);
  } else boot();

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tour],[data-go],[data-spin]');
    if (!t || t.closest('.sr-panel')) return;
    if (t.hasAttribute('data-spin')) { openSpin(t.getAttribute('data-spin')); return; }
    if (t.hasAttribute('data-tour') || t.hasAttribute('data-go')) {
      e.preventDefault();
      var y = sr.getBoundingClientRect().top + window.scrollY - $('.top').offsetHeight;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (t.hasAttribute('data-tour')) withShowroom(function (s) { s.tour(true); });
    if (t.hasAttribute('data-go')) { var id = t.getAttribute('data-go'); withShowroom(function (s) { s.go(id); }); }
  });
})();
