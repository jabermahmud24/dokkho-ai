/* দক্ষ AI — admin video uploader (sends each file straight to private storage). */
(function () {
  'use strict';
  var go = document.getElementById('up-go'); if (!go) return;
  var files = document.getElementById('up-files'), course = document.getElementById('up-course'), log = document.getElementById('up-log');
  var ok = /^\d-\d(\.mp4|\.vtt|-poster\.jpg)$/;
  function line(t) { var li = document.createElement('li'); li.textContent = t; log.appendChild(li); return li; }
  go.addEventListener('click', async function () {
    var list = Array.prototype.slice.call(files.files || []);
    if (!list.length) { line('আগে ফাইল বেছে নিন।'); return; }
    go.disabled = true; var done = 0, bad = 0;
    for (var i = 0; i < list.length; i++) {
      var f = list[i], li = line(f.name + ' — পাঠানো হচ্ছে…');
      if (!ok.test(f.name)) { li.textContent = f.name + ' — বাদ (নামের ধরন মেলেনি)'; bad++; continue; }
      try {
        var r = await fetch('/admin/media/' + course.value + '/' + f.name, { method: 'PUT', body: f, credentials: 'same-origin' });
        if (!r.ok) throw new Error(r.status);
        li.textContent = f.name + ' — সম্পন্ন'; done++;
      } catch (e) { li.textContent = f.name + ' — ব্যর্থ (' + e.message + ')'; bad++; }
    }
    line('শেষ: ' + done + 'টি আপলোড হয়েছে' + (bad ? ', ' + bad + 'টি হয়নি' : '') + '। পাতা রিফ্রেশ করে তালিকা দেখুন।');
    go.disabled = false;
  });
})();
