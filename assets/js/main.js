/* দক্ষ AI — site behaviour. No tracking, no cookies, no third-party scripts. */
(function () {
  'use strict';
  var S = window.SITE || {};
  var BN = '০১২৩৪৫৬৭৮৯';
  function bn(n) { return String(n).replace(/[0-9]/g, function (d) { return BN[d]; }); }
  function money(n) { return bn(Math.round(n).toLocaleString('en-IN')); }
  function toAscii(s) { return String(s || '').replace(/[০-৯]/g, function (c) { return String(BN.indexOf(c)); }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function press(group, btn) { group.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); }); }

  /* Mobile navigation */
  var toggle = $('.nav-toggle'), nav = $('#site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
    });
  }

  /* Live AI demo (illustrative, pre-written examples) */
  var demo = $('#demo');
  if (demo && S.demos) {
    var tabs = $$('.tab', demo), promptEl = $('.prompt-text', demo), outEl = $('.output-text', demo),
        caret = $('.caret', demo), status = $('.status', demo), timer = null, current = 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function run(i) {
      current = i; clearInterval(timer);
      var d = S.demos[i]; press(tabs, tabs[i]);
      promptEl.textContent = d.prompt;
      if (reduce) { outEl.textContent = d.output; caret.hidden = true; status.textContent = status.dataset.done; return; }
      var n = 0; outEl.textContent = ''; caret.hidden = false; status.textContent = status.dataset.busy;
      timer = setInterval(function () {
        n += 2;
        if (n >= d.output.length) { clearInterval(timer); outEl.textContent = d.output; caret.hidden = true; status.textContent = status.dataset.done; }
        else outEl.textContent = d.output.slice(0, n);
      }, 22);
    }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { run(i); }); });
    var again = $('.rerun', demo); if (again) again.addEventListener('click', function () { run(current); });
    run(0);
  }

  /* Course catalogue filter */
  var fg = $('[data-filter-group]');
  if (fg) {
    var pills = $$('.pill', fg), cards = $$('[data-cat]'), countEl = $('#course-count');
    function applyFilter(cat) {
      var shown = 0;
      cards.forEach(function (c) { var ok = cat === 'all' || c.dataset.cat === cat; c.hidden = !ok; if (ok) shown++; });
      if (countEl) countEl.textContent = bn(shown) + 'টি কোর্স';
      pills.forEach(function (p) { p.setAttribute('aria-pressed', p.dataset.filter === cat ? 'true' : 'false'); });
    }
    pills.forEach(function (p) { p.addEventListener('click', function () { applyFilter(p.dataset.filter); history.replaceState(null, '', p.dataset.filter === 'all' ? location.pathname : '#' + p.dataset.filter); }); });
    var h = location.hash.replace('#', '');
    applyFilter(pills.some(function (p) { return p.dataset.filter === h; }) ? h : 'all');
  }

  /* Course-finder quiz */
  var quiz = $('#quiz');
  if (quiz && S.courses) {
    var answers = {}, result = $('.quiz-result', quiz);
    $$('.opt', quiz).forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.dataset.q; answers[q] = b.dataset.v;
        press($$('.opt[data-q="' + q + '"]', quiz), b);
        render();
      });
    });
    function find(id) { return S.courses.filter(function (c) { return c.id === id; })[0]; }
    function render() {
      if (!(answers.goal && answers.like && answers.time)) { result.hidden = true; return; }
      var main = find(answers.like);
      var extraId = answers.goal === 'free' ? 'freelancing' : answers.goal === 'job' ? 'cv' : (answers.like === 'write' ? 'design' : 'write');
      if (extraId === main.id) extraId = 'freelancing';
      var extra = find(extraId);
      var pace = {
        '1': 'আপনার গতি: সপ্তাহে ৩–৪টি লেসন আর প্রতি সপ্তাহে একটি ছোট প্রজেক্ট।',
        '2': 'আপনার গতি: সপ্তাহে ৬–৮টি লেসন — মেম্বারশিপ নিলে দুটি কোর্স একসাথে করতে পারবেন।',
        '4': 'আপনি দ্রুত এগোতে চান: লাইভ বুটক্যাম্পে মেন্টরের সাথে ৬ সপ্তাহে পোর্টফোলিও তৈরি করুন।'
      }[answers.time];
      $('.r-main', result).textContent = main.title;
      $('.r-extra', result).textContent = 'সাথে নিতে পারেন: ' + extra.title + '।';
      $('.r-pace', result).textContent = pace;
      $('.r-link', result).setAttribute('href', main.url);
      result.hidden = false;
    }
    var reset = $('.quiz-reset', quiz);
    if (reset) reset.addEventListener('click', function () { answers = {}; $$('.opt', quiz).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); render(); });
  }

  /* Income calculator (illustration only) */
  var calc = $('#calc');
  if (calc) {
    var hours = $('#hours'), rate = $('#rate'), fx = $('#fx');
    function upd() {
      var h = +hours.value, r = +rate.value, f = parseFloat(toAscii(fx.value)) || 0, usd = h * r * 4.33;
      $('#hours-val').textContent = bn(h) + ' ঘণ্টা';
      $('#rate-val').textContent = '$' + r + ' / ঘণ্টা';
      $('#out-bdt').textContent = '৳' + money(usd * f);
      $('#out-usd').textContent = '≈ $' + Math.round(usd).toLocaleString('en-US') + ' প্রতি মাসে';
      $('#out-year').textContent = '৳' + money(usd * f * 12);
    }
    [hours, rate, fx].forEach(function (el) { el.addEventListener('input', upd); });
    upd();
  }

  /* Pricing monthly/yearly toggle */
  var bill = $('#billing');
  if (bill) {
    var bb = $$('button', bill);
    bb.forEach(function (b) {
      b.addEventListener('click', function () {
        press(bb, b);
        $$('[data-month]').forEach(function (el) { el.textContent = el.dataset[b.dataset.billing]; });
      });
    });
  }

  /* Prompt library: search, filter, copy */
  var lib = $('#prompt-lib');
  if (lib) {
    var search = $('#prompt-search'), cps = $$('.pill', lib), items = $$('.prompt-card', lib), empty = $('#prompt-empty'), cat = 'all';
    function filt() {
      var q = (search.value || '').trim().toLowerCase(), n = 0;
      items.forEach(function (it) {
        var ok = (cat === 'all' || it.dataset.pcat === cat) && (!q || it.textContent.toLowerCase().indexOf(q) > -1);
        it.hidden = !ok; if (ok) n++;
      });
      empty.hidden = n > 0;
    }
    search.addEventListener('input', filt);
    cps.forEach(function (p) { p.addEventListener('click', function () { cat = p.dataset.filter; press(cps, p); filt(); }); });
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.dataset.copy); if (!src) return;
      var text = src.textContent, label = btn.textContent;
      function ok() { btn.textContent = 'কপি হয়েছে'; btn.classList.add('done'); setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1800); }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
      function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} document.body.removeChild(ta); }
    });
  });

  /* Free demo class / waitlist registration */
  var form = $('#enroll-form');
  if (form) {
    var params = new URLSearchParams(location.search);
    var typeSel = $('#f-type'), courseSel = $('#f-course'), err = $('#form-error'), ok = $('#form-success');
    var t0 = params.get('type'); if (t0 === 'waitlist' || t0 === 'demo') typeSel.value = t0;
    if (params.get('course')) courseSel.value = params.get('course');
    function sync() { $('#submit-btn').textContent = typeSel.value === 'demo' ? 'ফ্রি সিট নিশ্চিত করুন' : 'ওয়েটলিস্টে নাম দিন'; }
    typeSel.addEventListener('change', sync); sync();
    form.addEventListener('submit', function (e) {
      e.preventDefault(); err.hidden = true;
      var fd = new FormData(form);
      var name = String(fd.get('name') || '').trim();
      var phone = toAscii(fd.get('phone')).replace(/\D/g, '').replace(/^880/, '0');
      var msg = '';
      if (!name) msg = 'অনুগ্রহ করে আপনার নাম লিখুন।';
      else if (!/^01[3-9]\d{8}$/.test(phone)) msg = 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।';
      else if (!courseSel.value) msg = 'একটি বিষয় বেছে নিন।';
      else if (!fd.get('agree')) msg = 'গোপনীয়তা নীতিতে সম্মতি দিন।';
      if (msg) { err.textContent = msg; err.hidden = false; err.focus(); return; }
      var data = { type: typeSel.value, course: courseSel.value, course_label: courseSel.options[courseSel.selectedIndex].text, name: name, phone: phone,
                   email: String(fd.get('email') || '').trim(), note: String(fd.get('note') || '').trim() };
      var btn = $('#submit-btn'); btn.disabled = true; btn.textContent = 'পাঠানো হচ্ছে…';
      function done(viaWhatsApp) { form.hidden = true; ok.hidden = false; $('#ok-name').textContent = name; $('#ok-wa').hidden = !viaWhatsApp; ok.focus(); }
      function whatsapp() {
        var lines = [(data.type === 'demo' ? 'ফ্রি ডেমো ক্লাস' : 'ওয়েটলিস্ট') + ' — ' + (S.brand || ''), 'বিষয়: ' + data.course_label, 'নাম: ' + name, 'মোবাইল: ' + phone, data.email ? 'ইমেইল: ' + data.email : '', data.note ? 'বার্তা: ' + data.note : ''];
        window.open('https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(lines.filter(Boolean).join('\n')), '_blank', 'noopener'); done(true);
      }
      function fail() {
        if (S.whatsapp) return whatsapp();
        btn.disabled = false; sync(); err.textContent = 'এটি পরীক্ষামূলক সংস্করণ, তাই ফর্ম এখনো জমা হয় না। ওয়েবসাইট পুরোপুরি চালু হলে এটি কাজ করবে।'; err.hidden = false;
      }
      var ep = S.formEndpoint || '';
      if (!ep) return S.whatsapp ? whatsapp() : fail();
      var same = ep.charAt(0) === '/';
      fetch(ep, { method: 'POST', body: new URLSearchParams(data), mode: same ? 'same-origin' : 'no-cors', credentials: 'same-origin' })
        .then(function (r) { if (same && !r.ok) throw new Error('bad'); done(false); })
        .catch(fail);
    });
  }
})();
