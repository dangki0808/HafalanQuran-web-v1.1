/* Petualangan Hafalan Qur'an: semua berjalan offline di perangkat.
   Teks Arab: Tanzil Quran Text (Uthmani), terjemahan: Kemenag RI (via QuranEnc/quran-cloud). */
(function () {
'use strict';
var Q = window.QURAN;
var $ = function (s, r) { return (r || document).querySelector(s); };
var view = $('#view');
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
var BASMALAH = Q.ar[0][0];

/* ---------- data bantu ---------- */
function S(s) { return Q.surah[s - 1]; }               // [no, arab, latin, arti, jenis, jumlahAyat]
function nAyat(s) { return S(s)[5]; }
function words(s, a) { return Q.ar[s - 1][a - 1].split(' '); }
function trans(s, a) { return Q.id[s - 1][a - 1]; }
function key(s, a) { return s + ':' + a; }
function cmp(s1, a1, s2, a2) { return s1 !== s2 ? s1 - s2 : a1 - a2; }
var JUZ_AYAT = [];
(function () {
  var j = 0;
  for (var s = 1; s <= 114; s++) for (var a = 1; a <= nAyat(s); a++) {
    while (j < 30 && cmp(s, a, Q.juz[j][0], Q.juz[j][1]) >= 0) { j++; JUZ_AYAT[j] = []; }
    JUZ_AYAT[j].push([s, a]);
  }
})();
function juzOf(s, a) { for (var j = 30; j >= 1; j--) if (cmp(s, a, Q.juz[j - 1][0], Q.juz[j - 1][1]) >= 0) return j; return 1; }
function skel(w) { return w.replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي'); }
var JOINS = /[بتثجحخسشصضطظعغفقكلمنهيئةىـ]/; // huruf yang bisa disambung ke kiri
function cue(w) {
  // huruf pertama (plus harakatnya); kata berawalan alif-lam diberi 3 huruf supaya petunjuknya berguna
  var chars = Array.from(w), out = '', base = 0, need = /^[ٱا]ل/.test(w) ? 3 : 1, last = '';
  for (var i = 0; i < chars.length; i++) {
    var c = chars[i], isBase = !/[ً-ٰٟۖ-ۭ]/.test(c);
    if (isBase) { if (base === need) break; base++; last = c; }
    out += c;
  }
  if (out.length < w.length && JOINS.test(last)) out += 'ـ';
  return out;
}
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function chunksOf(W) {
  var n = W.length, out = [];
  if (n <= 4) return [W.map(function (_, i) { return i; })];
  for (var i = 0; i < n; i += 3) out.push([]), out[out.length - 1] = range(i, Math.min(n, i + 3));
  if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2] = out[out.length - 2].concat(out.pop());
  return out;
}
function range(a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; }
function partsOf(W) { // bagian <= 8 kata, dari potongan utuh
  var ch = chunksOf(W), parts = [], cur = [];
  ch.forEach(function (c) { if (cur.length && cur.length + c.length > 8) { parts.push(cur); cur = []; } cur = cur.concat(c); });
  if (cur.length) parts.push(cur);
  return parts;
}

/* ---------- kata kunci bergambar ---------- */
var EMO = [
 ['langit','☁️'],['bumi','🌍'],['air','💧'],['hujan','🌧️'],['api','🔥'],['neraka','🔥'],['surga','🌴'],['taman','🌳'],['kebun','🌳'],['pohon','🌳'],['buah','🍇'],['anggur','🍇'],['kurma','🌴'],['tin','🫒'],['zaitun','🫒'],
 ['matahari','☀️'],['bulan','🌙'],['malam','🌙'],['siang','🌞'],['subuh','🌅'],['fajar','🌅'],['pagi','🌅'],['sore','🌇'],['waktu','⏳'],['masa','⏳'],['bintang','⭐'],['gunung','⛰️'],['laut','🌊'],['lautan','🌊'],['sungai','🏞️'],['angin','💨'],['awan','☁️'],['petir','⚡'],
 ['kapal','⛵'],['unta','🐪'],['sapi','🐄'],['gajah','🐘'],['burung','🐦'],['ikan','🐟'],['semut','🐜'],['lebah','🐝'],['laba-laba','🕸️'],['anjing','🐕'],['kuda','🐎'],['domba','🐑'],['kambing','🐐'],['ternak','🐄'],['ular','🐍'],['nyamuk','🦟'],['lalat','🪰'],['serigala','🐺'],['katak','🐸'],['monyet','🐒'],['kera','🐒'],
 ['harta','💰'],['emas','🪙'],['perak','🪙'],['rezeki','🍞'],['makanan','🍞'],['makan','🍽️'],['minum','🥤'],['susu','🥛'],['madu','🍯'],
 ['hati','❤️'],['dada','🫁'],['tangan','✋'],['mata','👁️'],['telinga','👂'],['pendengaran','👂'],['penglihatan','👁️'],['lidah','👅'],['wajah','🙂'],['kaki','🦶'],['leher','🧣'],
 ['kitab','📖'],['al-qur\'an','📖'],['alquran','📖'],['tulisan','✍️'],['pena','🖊️'],['membaca','📖'],['bacalah','📖'],['salat','🧎'],['sujud','🧎'],['rukuk','🙇'],['puasa','🌙'],['zakat','🤲'],['berdoa','🤲'],['doa','🤲'],['memohon','🤲'],['berlindung','🛡️'],['sabar','🧘'],['syukur','🙏'],['bersyukur','🙏'],['taubat','🔄'],['tobat','🔄'],
 ['manusia','👥'],['orang','👤'],['anak','🧒'],['anak-anak','🧒'],['ibu','👩'],['bapak','👨'],['wanita','👩'],['perempuan','👩'],['laki-laki','👨'],['yatim','🧒'],['miskin','🥣'],['keluarga','👪'],['saudara','🤝'],['teman','🤝'],['musuh','⚔️'],['perang','⚔️'],['berperang','⚔️'],
 ['rumah','🏠'],['kota','🏙️'],['negeri','🏞️'],['jalan','🛤️'],['pintu','🚪'],['istana','🏰'],['benteng','🏰'],['kubur','🪦'],['mati','🪦'],['kematian','🪦'],['hidup','🌱'],['menghidupkan','🌱'],['tanaman','🌱'],['tumbuh-tumbuhan','🌱'],['biji','🌾'],['benih','🌾'],
 ['cahaya','💡'],['kegelapan','🌑'],['gelap','🌑'],['terang','💡'],['timbangan','⚖️'],['adil','⚖️'],['keadilan','⚖️'],['janji','🤝'],['pakaian','👕'],['batu','🪨'],['besi','⚙️'],['tali','🪢'],['kayu','🪵'],['pasir','🏜️'],['tanah','🟫'],['debu','🌫️'],
 ['hari kiamat','⏰'],['kiamat','⏰'],['pembalasan','⚖️'],['akhirat','♾️'],['dunia','🌍'],['jin','🌫️'],['setan','👹'],['syaitan','👹'],['iblis','👹'],['sihir','🪄'],['penyihir','🪄'],
 ['petunjuk','🧭'],['lurus','➡️'],['sesat','🌀'],['tidur','😴'],['tertawa','😄'],['menangis','😢'],['takut','😨'],['gembira','😊'],['berita gembira','📣'],['peringatan','📢'],['kabar','📣'],['nikmat','🎁'],['karunia','🎁'],['azab','⚠️'],['siksa','⚠️'],['dosa','⚠️'],['ampun','🕊️'],['ampunan','🕊️'],['damai','🕊️'],['selamat','🕊️'],
 ['jual beli','🛒'],['perdagangan','🛒'],['riba','🚫'],['kapal-kapal','⛵'],['gua','🕳️'],['sumur','🪣'],['tongkat','🦯'],['mimpi','💭'],['bermimpi','💭'],['penjara','⛓️'],['raja','👑'],['kerajaan','👑']
];
function emojify(t) {
  var found = [], html = esc(t);
  EMO.forEach(function (p) {
    var re = new RegExp('(^|[^a-zA-Z\\-])(' + p[0].replace(/[.*+?^${}()|[\]\\']/g, function (m) { return m === "'" ? "&#39;" : '\\' + m; }) + ')(?![a-zA-Z\\-])', 'i');
    if (re.test(html) && found.length < 5 && !found.some(function (f) { return f[1] === p[1]; })) {
      found.push(p); html = html.replace(re, '$1<em>$2</em>');
    }
  });
  return { html: html, chips: found };
}

/* ---------- penyimpanan ---------- */
var P;
try { P = JSON.parse(localStorage.getItem('hafal1')) || {}; } catch (e) { P = {}; }
P.a = P.a || {}; P.ch = P.ch || {}; P.boss = P.boss || {}; P.st = P.st || { d: 0, n: 0 }; P.xp = P.xp || 0;
P.set = P.set || { rep: 3, tr: true, qari: 'Husary_Muallim_128kbps', fs: 30 };
if (!P.set.spd) P.set.spd = 1;
P.day = P.day || { d: 0, baru: 0, rev: 0 };
function save() { try { localStorage.setItem('hafal1', JSON.stringify(P)); } catch (e) {} }
function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function touchDay() { if (P.day.d !== today()) P.day = { d: today(), baru: 0, rev: 0 }; }
function touchStreak() {
  var t = today();
  if (P.st.d === t) return;
  P.st.n = (P.st.d === t - 1) ? P.st.n + 1 : 1; P.st.d = t;
  toast('🔥 Streak ' + P.st.n + ' hari! Pertahankan.');
}
var GAP = [0, 1, 2, 4, 7, 15, 30, 60];
function rate(s, a, r, stars) { // r: 2 lancar, 1 ragu, 0 lupa
  var k = key(s, a), e = P.a[k] || { b: 0, s: 0, n: 0 };
  if (r === 2) e.b = Math.min(7, e.b + 1); else if (r === 1) e.b = Math.max(1, e.b); else e.b = 1;
  e.d = today() + (r === 0 ? 0 : GAP[e.b]);
  if (stars != null) e.s = Math.max(e.s || 0, stars);
  e.n++; P.a[k] = e;
}
function isDone(s, a) { return !!P.a[key(s, a)]; }
function doneCount(s) { var c = 0; for (var a = 1; a <= nAyat(s); a++) if (isDone(s, a)) c++; return c; }
function dueList() {
  var t = today(), out = [];
  Object.keys(P.a).forEach(function (k) { if (P.a[k].d <= t) { var p = k.split(':'); out.push([+p[0], +p[1], P.a[k].d]); } });
  return out.sort(function (x, y) { return x[2] - y[2] || cmp(x[0], x[1], y[0], y[1]); });
}
function updateStats() { $('#streak').textContent = '🔥 ' + (P.st.d >= today() - 1 ? P.st.n : 0); $('#xp').textContent = '⭐ ' + P.xp; }

/* ---------- navigasi ---------- */
var stack = [], curTab = 'home';
function show(title, render, opts) {
  opts = opts || {};
  if (!opts.root) stack.push({ title: title, render: render, lesson: !!opts.lesson }); else stack = [{ title: title, render: render }];
  draw();
}
function draw() {
  var top = stack[stack.length - 1];
  $('#title').textContent = top.title;
  $('#backBtn').classList.toggle('show', stack.length > 1);
  document.body.classList.toggle('lesson', !!top.lesson);
  stopAudio();
  view.innerHTML = '';
  view.scrollTop = 0;
  top.render(view);
  updateStats();
}
function back() { if (stack.length > 1) { stack.pop(); draw(); return true; } if (curTab !== 'home') { tab('home'); return true; } return false; }
window.handleBack = back;
$('#backBtn').onclick = back;
function tab(t) {
  curTab = t;
  document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
  ({ home: homeView, surah: surahListView, juz: juzView, review: reviewHome, info: infoView })[t]();
}
document.querySelectorAll('#tabs button').forEach(function (b) { b.onclick = function () { tab(b.dataset.tab); }; });
var tt;
function toast(m) { var e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('show'); }, 2600); }
function h(html) { var d = document.createElement('div'); d.innerHTML = html; return d.children.length === 1 ? d.firstElementChild : d; }

/* ---------- audio (opsional, butuh internet) ---------- */
var audio = null, audioLeft = 0;
function pad(n) { return ('00' + n).slice(-3); }
function playAyat(s, a, times, btn) {
  stopAudio();
  audio = new Audio('https://everyayah.com/data/' + P.set.qari + '/' + pad(s) + pad(a) + '.mp3');
  audioLeft = times || 1;
  audio.playbackRate = P.set.spd || 1;
  if (btn) btn.textContent = '⏹ Berhenti';
  audio.onended = function () { audioLeft--; if (audioLeft > 0 && audio) { audio.currentTime = 0; audio.playbackRate = P.set.spd || 1; audio.play(); } else { if (btn) btn.textContent = '🔊 Dengar'; audio = null; } };
  audio.onerror = function () { toast('Audio butuh internet. Tanpa internet, baca saja sendiri dengan pelan.'); if (btn) btn.textContent = '🔊 Dengar'; audio = null; };
  var p = audio.play(); if (p && p.catch) p.catch(function () {});
}
function stopAudio() { if (audio) { audio.onended = null; audio.onerror = null; audio.pause(); audio = null; } }
function audioBtn(s, a, times) {
  var b = h('<button class="btn alt">🔊 Dengar</button>');
  b.onclick = function () { if (audio) { stopAudio(); b.textContent = '🔊 Dengar'; } else playAyat(s, a, times, b); };
  return b;
}

/* ---------- BERANDA ---------- */
function nextAyat(s) { for (var a = 1; a <= nAyat(s); a++) if (!isDone(s, a)) return a; return 0; }
function lastSurah() { return P.last || 0; }
var TIPS = [
  'Sedikit tapi setiap hari lebih kuat daripada banyak tapi jarang. Cukup 1 ayat sehari pun sudah luar biasa.',
  'Waktu terbaik menghafal: setelah Subuh, saat pikiran masih segar.',
  'Ulangi hafalan baru di dalam salat. Itu murajaah paling ampuh.',
  'Bagian yang paling sering lupa adalah sambungan antar-ayat. Mainkan level 🔗 Rantai di peta.',
  'Pahami artinya dulu. Ayat yang kamu pahami ceritanya jauh lebih mudah diingat.',
  'Aplikasi ini membantu latihan. Tetap setorkan bacaanmu ke guru supaya tajwidnya benar.'
];
function homeView() {
  show('Petualangan Hafalan', function (v) {
    touchDay();
    var due = dueList().length, ls = lastSurah();
    var totalDone = Object.keys(P.a).length;
    v.appendChild(h('<div class="logo"><img src="img/logo-krn.png" alt="Kuttab Raudhah Nabawiyah"></div>'));
    v.appendChild(h('<div class="hero"><div class="ar">' + esc('رَبِّ زِدْنِى عِلْمًا') + '</div><div class="center mut">"Ya Tuhanku, tambahkanlah ilmu kepadaku." (Taha: 114)</div></div>'));
    var goal = h('<div class="card"><h2>🎯 Misi hari ini</h2>' +
      '<div>' + (P.day.baru >= 1 ? '✅' : '⬜') + ' Hafal 1 ayat baru <span class="mut">(' + P.day.baru + ' hari ini)</span></div>' +
      '<div>' + (due === 0 ? '✅' : '⬜') + ' Murajaah semua ayat yang menunggu <span class="mut">(' + due + ' menunggu)</span></div>' +
      '<div class="mut" style="margin-top:6px">Total hafal: <b>' + totalDone + '</b> ayat dari 6.236</div></div>');
    v.appendChild(goal);
    if (due) { var rb = h('<button class="btn">🔁 Murajaah ' + due + ' ayat dulu</button>'); rb.onclick = function () { startReview(dueList().slice(0, 20)); }; goal.appendChild(rb); }
    if (ls) {
      var na = nextAyat(ls), c = h('<div class="card"><h3>Lanjutkan petualangan</h3><div class="mut">' + esc(S(ls)[2]) + ' · ' + doneCount(ls) + '/' + nAyat(ls) + ' ayat</div><div class="bar"><i style="width:' + (100 * doneCount(ls) / nAyat(ls)) + '%"></i></div></div>');
      var b = h('<button class="btn' + (due ? ' alt' : '') + '">' + (na ? '▶ Ayat ' + na + ' ' + esc(S(ls)[2]) : '🗺️ Buka peta ' + esc(S(ls)[2])) + '</button>');
      b.onclick = function () { na ? startLesson(ls, na) : mapView(ls); };
      c.appendChild(b); v.appendChild(c);
    }
    var pick = h('<div class="card"><h3>🌱 Pemula? Mulai dari surat pendek</h3><div class="mut">Surat-surat di Juz 30 pendek dan sering dibaca di salat. Pilih satu:</div><div class="row" style="flex-wrap:wrap;margin-top:6px"></div></div>');
    [1, 114, 113, 112, 111, 110, 108, 103].forEach(function (s) {
      var b = h('<button class="btn alt" style="flex:1 1 45%;margin-top:6px">' + esc(S(s)[2]) + ' <span class="mut">(' + nAyat(s) + ')</span>' + (doneCount(s) === nAyat(s) ? ' ✅' : '') + '</button>');
      b.onclick = function () { mapView(s); }; pick.lastElementChild.appendChild(b);
    });
    v.appendChild(pick);
    v.appendChild(h('<div class="card"><h3>💡 Tips</h3><div>' + esc(TIPS[today() % TIPS.length]) + '</div></div>'));
    var how = h('<div class="card"><h3>Cara kerjanya</h3><div class="mut">Setiap ayat dipecah jadi potongan kecil. Kamu naik level lewat 5 tahap: <b>Kenali → Menghilang → Puzzle → Isi yang hilang → Huruf awal</b>. Setelah beberapa ayat ada level 🔗 Rantai untuk menyambung ayat, dan di ujung peta ada 👑 Ujian Surat. Ayat yang sudah hafal akan muncul lagi di Murajaah pada waktu yang pas (1, 2, 4, 7, 15, 30 hari...).</div></div>');
    v.appendChild(how);
  }, { root: true });
}

/* ---------- DAFTAR SURAT ---------- */
var surahFilter = 'semua', surahQuery = '';
function surahListView() {
  show('Pilih Surat', function (v) {
    var seg = h('<div class="seg"><button data-f="semua">Semua</button><button data-f="j30">Juz 30</button><button data-f="jalan">Sedang</button><button data-f="selesai">Selesai</button></div>');
    var inp = h('<input class="search" placeholder="Cari nama surat atau nomor..." value="' + esc(surahQuery) + '">');
    var list = h('<div class="list"></div>');
    v.appendChild(seg); v.appendChild(inp); v.appendChild(list);
    function fill() {
      seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.f === surahFilter); });
      var q = surahQuery.toLowerCase().replace(/[^a-z0-9]/g, ''), html = '';
      var order = surahFilter === 'j30' ? range(78, 115).reverse() : range(1, 115);
      order.forEach(function (s) {
        var d = doneCount(s), n = nAyat(s), su = S(s);
        if (surahFilter === 'jalan' && !(d > 0 && d < n)) return;
        if (surahFilter === 'selesai' && d < n) return;
        if (q && (su[2] + su[3] + s).toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(q) < 0) return;
        html += '<button class="item" data-s="' + s + '"><span class="num' + (d === n ? ' done' : '') + '">' + s + '</span><span class="mid"><b>' + esc(su[2]) + '</b> <span class="mut">· ' + esc(su[3]) + '</span><br><span class="mut small">' + n + ' ayat · ' + su[4] + ' · Juz ' + juzOf(s, 1) + '</span>' +
          (d ? '<div class="bar"><i style="width:' + (100 * d / n) + '%"></i></div>' : '') + '</span><span class="arn">' + esc(su[1]) + '</span></button>';
      });
      list.innerHTML = html || '<div class="mut center">Belum ada surat di sini.</div>';
      list.querySelectorAll('.item').forEach(function (b) { b.onclick = function () { mapView(+b.dataset.s); }; });
    }
    seg.onclick = function (e) { if (e.target.dataset.f) { surahFilter = e.target.dataset.f; fill(); } };
    inp.oninput = function () { surahQuery = inp.value; fill(); };
    fill();
  }, { root: true });
}

/* ---------- PETA SURAT ---------- */
function groupsOf(s) { // kelompok 3 ayat untuk level Rantai
  var n = nAyat(s), g = [];
  for (var a = 1; a <= n; a += 3) g.push([a, Math.min(n, a + 2)]);
  if (g.length > 1 && g[g.length - 1][1] - g[g.length - 1][0] < 1) { var l = g.pop(); g[g.length - 1][1] = l[1]; }
  return g;
}
function mapView(s, focusAyat) {
  P.last = s; save();
  show(S(s)[2], function (v) {
    var su = S(s), n = nAyat(s), d = doneCount(s);
    v.appendChild(h('<div class="card"><div class="row" style="align-items:center"><div><h2>' + esc(su[2]) + '</h2><div class="mut">' + esc(su[3]) + ' · ' + n + ' ayat · ' + su[4] + '</div></div><div class="arn" style="font-family:AmiriQuran,serif;font-size:34px;text-align:right">' + esc(su[1]) + '</div></div>' +
      '<div class="bar"><i style="width:' + (100 * d / n) + '%"></i></div><div class="mut small" style="margin-top:4px">' + d + ' dari ' + n + ' ayat hafal</div>' +
      '<div class="legend"><span class="chip"><span class="sw" style="background:var(--gold)"></span>Berikutnya</span><span class="chip"><span class="sw" style="background:var(--ok)"></span>Hafal</span><span class="chip">🔗 Rantai</span><span class="chip">👑 Ujian</span></div></div>'));
    var map = h('<div class="map"></div>'), na = nextAyat(s), i = 0, focusEl = null;
    var lv = ['l1', 'l2', 'l3', 'l4'], off = ['0%', '18%', '36%', '18%'];
    function add(el) { if (i) map.appendChild(h('<div class="link" style="--o:' + off[i % 4] + '"></div>')); el.classList.add(lv[i % 4]); i++; map.appendChild(el); return el; }
    groupsOf(s).forEach(function (g) {
      for (var a = g[0]; a <= g[1]; a++) (function (a) {
        var e = P.a[key(s, a)], st = e ? e.s : 0;
        var el = add(h('<button class="node' + (e ? ' done' : '') + (a === na ? ' next' : '') + '"><span class="dot">' + a + (e ? '<span class="stars">' + '⭐'.repeat(st) + '</span>' : '') + '</span><span class="lbl">Ayat ' + a + '<small>' + esc(words(s, a).slice(0, 3).join(' ')) + (words(s, a).length > 3 ? ' …' : '') + '</small></span></button>'));
        el.querySelector('small').style.cssText = 'font-family:AmiriQuran,serif;font-size:18px;direction:rtl;text-align:left';
        el.onclick = function () { startLesson(s, a); };
        if (a === (focusAyat || na)) focusEl = el;
      })(a);
      if (g[1] > g[0] || g[0] > 1) {
        var from = Math.max(1, g[0] - 1), ck = s + ':' + g[0] + '-' + g[1], ok = P.ch[ck];
        var ready = true; for (var a2 = from; a2 <= g[1]; a2++) if (!isDone(s, a2)) ready = false;
        var el = add(h('<button class="node chain' + (ok ? ' done' : '') + '"><span class="dot">🔗' + (ok ? '<span class="stars">' + '⭐'.repeat(ok) + '</span>' : '') + '</span><span class="lbl">Rantai ayat ' + from + '–' + g[1] + '<small>' + (ready ? 'Sambungkan ayat-ayat ini' : 'Terbuka setelah ayat ' + from + '–' + g[1] + ' hafal') + '</small></span></button>'));
        el.onclick = function () { ready ? startChain(s, from, g[1], ck) : toast('Hafalkan dulu ayat ' + from + '–' + g[1] + ', lalu main Rantai.'); };
      }
    });
    if (n >= 3) {
      var bs = P.boss[s], all = d === n;
      var el = add(h('<button class="node boss' + (bs ? ' done' : '') + '"><span class="dot">👑' + (bs ? '<span class="stars">' + '⭐'.repeat(bs) + '</span>' : '') + '</span><span class="lbl">Ujian Satu Surat<small>' + (all ? 'Sambung ayat dari awal sampai akhir' : 'Terbuka setelah semua ayat hafal') + '</small></span></button>'));
      el.onclick = function () { all ? startChain(s, 1, n, 'boss') : toast('Selesaikan semua ayat dulu untuk membuka Ujian Surat.'); };
    }
    v.appendChild(map);
    if (focusEl) setTimeout(function () { focusEl.scrollIntoView({ block: 'center' }); }, 30);
  });
}

/* ---------- JUZ ---------- */
function juzView() {
  show('Per Juz', function (v) {
    v.appendChild(h('<div class="mut" style="margin-bottom:10px">Pembagian juz mengikuti Mushaf Madinah. Pemula biasanya mulai dari <b>Juz 30</b> (surat pendek), lalu Juz 29, 28, dan seterusnya.</div>'));
    var g = h('<div class="grid30"></div>');
    for (var j = 30; j >= 1; j--) (function (j) {
      var L = JUZ_AYAT[j], d = L.filter(function (x) { return isDone(x[0], x[1]); }).length;
      var b = h('<button class="jz"><b>Juz ' + j + '</b><div class="mut small">' + esc(S(L[0][0])[2]) + '</div><div class="bar"><i style="width:' + (100 * d / L.length) + '%"></i></div><div class="mut small">' + d + '/' + L.length + '</div></button>');
      b.onclick = function () { juzDetail(j); };
      g.appendChild(b);
    })(j);
    v.appendChild(g);
  }, { root: true });
}
function juzDetail(j) {
  show('Juz ' + j, function (v) {
    var L = JUZ_AYAT[j], parts = {};
    L.forEach(function (x) { (parts[x[0]] = parts[x[0]] || []).push(x[1]); });
    var d = L.filter(function (x) { return isDone(x[0], x[1]); }).length;
    var top = h('<div class="card"><h2>Juz ' + j + '</h2><div class="mut">' + L.length + ' ayat · ' + Object.keys(parts).length + ' surat</div><div class="bar"><i style="width:' + (100 * d / L.length) + '%"></i></div><div class="mut small">' + d + ' ayat hafal</div></div>');
    var ex = h('<button class="btn">🏆 Tes Sambung Ayat Juz ' + j + '</button>');
    ex.onclick = function () {
      var pool = L.filter(function (x) { return x[1] > 1 && isDone(x[0], x[1]) && isDone(x[0], x[1] - 1); });
      if (pool.length < 3) return toast('Hafalkan minimal beberapa ayat berurutan di juz ini dulu.');
      startChainQs(shuffle(pool).slice(0, 10), 'Tes Juz ' + j, function (stars) { toast('Tes Juz ' + j + ' selesai: ' + '⭐'.repeat(stars)); });
    };
    top.appendChild(ex); v.appendChild(top);
    var list = h('<div class="list"></div>');
    Object.keys(parts).map(Number).sort(function (a, b) { return a - b; }).forEach(function (s) {
      var A = parts[s], dd = A.filter(function (a) { return isDone(s, a); }).length;
      var b = h('<button class="item"><span class="num' + (dd === A.length ? ' done' : '') + '">' + s + '</span><span class="mid"><b>' + esc(S(s)[2]) + '</b><br><span class="mut small">Ayat ' + A[0] + '–' + A[A.length - 1] + ' · ' + dd + '/' + A.length + ' hafal</span><div class="bar"><i style="width:' + (100 * dd / A.length) + '%"></i></div></span><span class="arn">' + esc(S(s)[1]) + '</span></button>');
      b.onclick = function () { var f = A.filter(function (a) { return !isDone(s, a); })[0] || A[0]; mapView(s, f); };
      list.appendChild(b);
    });
    v.appendChild(list);
  });
}

/* ---------- PELAJARAN AYAT (5 tahap) ---------- */
function arWords(W, cls) { return W.map(function (w, i) { return '<span class="w' + (cls ? ' ' + cls(i) : '') + '" data-i="' + i + '">' + esc(w) + '</span>'; }).join(' '); }
function fs() { return 'font-size:' + P.set.fs + 'px'; }
function startLesson(s, a) {
  P.last = s; save();
  var W = words(s, a), parts = partsOf(W), mistakes = 0, peeks = 0;
  var steps = [{ t: 'kenali' }];
  parts.forEach(function (p, pi) { steps.push({ t: 'hilang', p: p, pi: pi }); steps.push({ t: 'puzzle', p: p, pi: pi }); if (p.length >= 3) steps.push({ t: 'isi', p: p, pi: pi }); });
  steps.push({ t: 'awal' });
  var cur = 0;
  show(S(s)[2] + ' · Ayat ' + a, function (v) { render(v); }, { lesson: true });
  function render(v) {
    v = v || view; v.innerHTML = ''; stopAudio();
    var st = steps[cur];
    var bar = '<div class="steps">' + steps.map(function (_, i) { return '<i class="' + (i < cur ? 'ok' : i === cur ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    v.appendChild(h(bar));
    var partLbl = parts.length > 1 && st.p ? ' · bagian ' + (st.pi + 1) + '/' + parts.length : '';
    ({ kenali: kenali, hilang: hilang, puzzle: puzzle, isi: isi, awal: awal })[st.t](v, st, partLbl);
  }
  function next() { cur++; render(); view.scrollTop = 0; }
  function kenali(v) {
    var c = h('<div class="card"><div class="stepname">Tahap 1 · Kenali</div><div class="mut">Dengarkan atau baca pelan-pelan. Pahami artinya dulu, lalu baca ' + P.set.rep + 'x sambil melihat.</div></div>');
    v.appendChild(c);
    if (a > 1) v.appendChild(h('<div class="mut small center">…akhir ayat ' + (a - 1) + ': <span style="font-family:AmiriQuran,serif;font-size:20px">' + esc(words(s, a - 1).slice(-3).join(' ')) + '</span></div>'));
    if (a === 1 && s !== 1 && s !== 9) v.appendChild(h('<div class="ar" style="font-size:22px;opacity:.7">' + esc(BASMALAH) + '</div>'));
    var card = h('<div class="card"><div class="ar" style="' + fs() + '">' + arWords(W) + ' <span style="font-size:.7em">﴿' + a.toLocaleString('ar-EG') + '﴾</span></div></div>');
    var em = emojify(trans(s, a));
    if (P.set.tr) card.appendChild(h('<div class="tr trx">' + em.html + '</div>'));
    if (em.chips.length) card.appendChild(h('<div class="kw">' + em.chips.map(function (p) { return '<span>' + p[1] + ' ' + esc(p[0]) + '</span>'; }).join('') + '</div>'));
    if (em.chips.length) card.appendChild(h('<div class="mut small" style="margin-top:6px">Bayangkan gambar-gambar ini sambil membaca. Otak lebih mudah mengingat gambar daripada huruf.</div>'));
    v.appendChild(card);
    v.appendChild(audioBtn(s, a, P.set.rep));
    counter(v, P.set.rep, 'Saya sudah baca 1x', next);
  }
  function counter(v, n, label, done) {
    var k = 0, ctr = h('<div class="counter">' + '<span class="c"></span>'.repeat(n) + '</div>');
    var b = h('<button class="tapbig">👆 ' + label + '</button>');
    b.onclick = function () { k++; ctr.children[k - 1].classList.add('on'); if (k >= n) { b.disabled = true; setTimeout(done, 250); } };
    v.appendChild(ctr); v.appendChild(b);
  }
  function hilang(v, st, lbl) {
    // potongan demi potongan dihilangkan: baca seluruh bagian setiap kali
    var p = st.p, ch = chunksOf(p.map(function (i) { return W[i]; })).map(function (c) { return c.map(function (j) { return p[j]; }); });
    if (ch.length === 1 && p.length > 1) ch = p.map(function (i) { return [i]; }); // bagian pendek: kata per kata
    var hidden = 0;
    v.appendChild(h('<div class="card"><div class="stepname">Tahap 2 · Menghilang' + lbl + '</div><div class="mut">Baca bagian ini. Setiap kali kamu tekan tombol, satu potongan menghilang. Tetap baca lengkap, termasuk yang sudah hilang.</div></div>'));
    var card = h('<div class="card"><div class="ar" style="' + fs() + '"></div></div>'); v.appendChild(card);
    var b = h('<button class="tapbig"></button>'); v.appendChild(b);
    function paint() {
      var hid = {}; ch.slice(0, hidden).forEach(function (c) { c.forEach(function (i) { hid[i] = 1; }); });
      card.firstChild.innerHTML = p.map(function (i) { return '<span class="w' + (hid[i] ? ' hide' : '') + '">' + esc(W[i]) + '</span>'; }).join(' ');
      b.textContent = hidden < ch.length ? '👆 Sudah kubaca, hilangkan potongan berikutnya' : '✅ Bisa tanpa lihat! Lanjut';
    }
    b.onclick = function () { if (hidden < ch.length) { hidden++; paint(); } else next(); };
    var peek = h('<button class="btn alt">👀 Intip sebentar</button>');
    peek.onclick = function () { card.querySelectorAll('.hide').forEach(function (e) { e.classList.add('peek'); }); setTimeout(function () { card.querySelectorAll('.peek').forEach(function (e) { e.classList.remove('peek'); }); }, 1500); };
    v.appendChild(peek);
    paint();
  }
  function puzzle(v, st, lbl) {
    var p = st.p, pos = 0, local = 0;
    v.appendChild(h('<div class="card"><div class="stepname">Tahap 3 · Puzzle' + lbl + '</div><div class="mut">Susun kata sesuai urutan ayat. Ketuk kata pertama dulu (dari kanan).</div></div>'));
    var built = h('<div class="card built ar" style="' + fs() + '"></div>'); v.appendChild(built);
    var tiles = h('<div class="tiles"></div>'); v.appendChild(tiles);
    var fb = h('<div class="feedback"></div>'); v.appendChild(fb);
    shuffle(p).forEach(function (i) {
      var t = h('<button class="tile">' + esc(W[i]) + '</button>');
      t.onclick = function () {
        if (skel(W[i]) === skel(W[p[pos]])) { // kata kembar dianggap sama
          t.classList.add('used'); built.insertAdjacentHTML('beforeend', '<span class="w">' + esc(W[p[pos]]) + '</span> '); pos++;
          if (pos === p.length) { fb.className = 'feedback good'; fb.textContent = local ? 'Selesai! 👍' : 'Sempurna! 🌟'; setTimeout(next, 900); }
        } else { mistakes++; local++; t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); fb.className = 'feedback bad'; fb.textContent = 'Belum tepat, coba ingat lagi.'; }
      };
      tiles.appendChild(t);
    });
  }
  function isi(v, st, lbl) {
    var p = st.p, cands = p.filter(function (i) { return skel(W[i]).length >= 2; });
    var picks = shuffle(cands.length ? cands : p).slice(0, p.length >= 6 ? 2 : 1).sort(function (x, y) { return x - y; }), q = 0;
    v.appendChild(h('<div class="card"><div class="stepname">Tahap 4 · Isi yang hilang' + lbl + '</div><div class="mut">Kata mana yang tepat untuk mengisi bagian kosong?</div></div>'));
    var card = h('<div class="card"><div class="ar" style="' + fs() + '"></div></div>'); v.appendChild(card);
    var opts = h('<div class="opts"></div>'); v.appendChild(opts);
    var fb = h('<div class="feedback"></div>'); v.appendChild(fb);
    function ask() {
      var target = picks[q], done = picks.slice(0, q);
      card.firstChild.innerHTML = p.map(function (i) { return i === target ? '<span class="blank">؟</span>' : (picks.indexOf(i) > q ? '<span class="w hide">' + esc(W[i]) + '</span>' : '<span class="w' + (done.indexOf(i) >= 0 ? ' hl' : '') + '">' + esc(W[i]) + '</span>'); }).join(' ');
      var o = shuffle([W[target]].concat(distractors(s, W[target], 2)));
      opts.innerHTML = ''; fb.textContent = '';
      var wrongOnce = false;
      o.forEach(function (w) {
        var b = h('<button class="opt">' + esc(w) + '</button>');
        b.onclick = function () {
          if (skel(w) === skel(W[target])) {
            b.classList.add('good'); fb.className = 'feedback good'; fb.textContent = wrongOnce ? 'Benar 👍' : 'Tepat sekali! 🌟';
            opts.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
            setTimeout(function () { q++; q < picks.length ? ask() : next(); }, 800);
          } else { if (!b.classList.contains('wrong')) { mistakes++; wrongOnce = true; } b.classList.add('wrong'); fb.className = 'feedback bad'; fb.textContent = 'Bukan itu. Baca ulang dari awal bagian ini dalam hati.'; }
        };
        opts.appendChild(b);
      });
    }
    ask();
  }
  function awal(v) {
    v.appendChild(h('<div class="card"><div class="stepname">Tahap 5 · Huruf awal</div><div class="mut">Sekarang yang tersisa hanya huruf awal tiap kata. Baca seluruh ayat dari ingatan. Ketuk kata kalau perlu mengintip.</div></div>'));
    var card = h('<div class="card"><div class="ar" style="' + fs() + '">' + W.map(function (w, i) { return '<span class="w cue" data-i="' + i + '">' + esc(cue(w)) + '</span>'; }).join(' ') + '</div></div>');
    v.appendChild(card);
    var seen = {};
    card.querySelectorAll('.w').forEach(function (e) {
      e.onclick = function () { var i = +e.dataset.i; if (!seen[i]) { seen[i] = 1; peeks++; } e.textContent = W[i]; e.classList.remove('cue'); };
    });
    var reveal = h('<button class="btn alt">📖 Cocokkan dengan ayat lengkap</button>');
    reveal.onclick = function () { card.querySelectorAll('.w').forEach(function (e) { e.textContent = W[+e.dataset.i]; }); reveal.remove(); };
    v.appendChild(reveal);
    v.appendChild(h('<div class="center mut" style="margin-top:14px">Bagaimana hafalanmu barusan?</div>'));
    var row = h('<div class="row"><button class="btn ok">😊 Lancar</button><button class="btn alt">😐 Ragu</button><button class="btn bad">😕 Lupa</button></div>');
    v.appendChild(row);
    row.children[0].onclick = function () { finish(2); };
    row.children[1].onclick = function () { finish(1); };
    row.children[2].onclick = function () { finish(0); };
  }
  function finish(r) {
    var pen = mistakes + peeks, stars = r === 0 ? 1 : pen === 0 && r === 2 ? 3 : pen <= 2 ? 2 : 1;
    var wasNew = !isDone(s, a);
    rate(s, a, r === 2 ? 1 : r, stars); // ayat baru: jadwal mulai dari 1 hari
    if (r === 2) P.a[key(s, a)].b = 1, P.a[key(s, a)].d = today() + 1;
    touchDay(); if (wasNew) P.day.baru++;
    P.xp += stars; touchStreak(); save();
    view.innerHTML = '';
    var c = h('<div class="card center"><div class="big-emoji">' + (stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪') + '</div><h2>' + '⭐'.repeat(stars) + '</h2><div>' +
      (r === 0 ? 'Tidak apa-apa! Lupa itu bagian dari menghafal. Ayat ini akan muncul lagi di Murajaah hari ini.' : 'Ayat ' + a + ' masuk koleksi hafalanmu. Akan diulang besok supaya makin kuat.') + '</div></div>');
    view.appendChild(c);
    if (r === 0) { var again = h('<button class="btn">🔄 Ulangi ayat ini</button>'); again.onclick = function () { stack.pop(); startLesson(s, a); }; view.appendChild(again); }
    var na = a < nAyat(s) ? a + 1 : 0;
    var grp = groupsOf(s).filter(function (g) { return g[1] === a; })[0];
    if (grp && (grp[1] > grp[0] || grp[0] > 1)) {
      var from = Math.max(1, grp[0] - 1), ck = s + ':' + grp[0] + '-' + grp[1], ready = true;
      for (var x = from; x <= grp[1]; x++) if (!isDone(s, x)) ready = false;
      if (ready && !P.ch[ck]) { var cb = h('<button class="btn">🔗 Main Rantai ayat ' + from + '–' + grp[1] + '</button>'); cb.onclick = function () { stack.pop(); startChain(s, from, grp[1], ck); }; view.appendChild(cb); }
    }
    if (na) { var nb = h('<button class="btn' + (r === 0 ? ' alt' : '') + '">▶ Lanjut ayat ' + na + '</button>'); nb.onclick = function () { stack.pop(); startLesson(s, na); }; view.appendChild(nb); }
    else if (nAyat(s) >= 3 && doneCount(s) === nAyat(s)) { var bb = h('<button class="btn">👑 Ujian Satu Surat</button>'); bb.onclick = function () { stack.pop(); startChain(s, 1, nAyat(s), 'boss'); }; view.appendChild(bb); }
    var mb = h('<button class="btn alt">🗺️ Kembali ke peta</button>'); mb.onclick = function () { stack.pop(); if (stack.length > 1 && stack[stack.length - 1].title === S(s)[2]) stack.pop(); mapView(s, na || a); }; view.appendChild(mb);
  }
}
function distractors(s, word, n) {
  var sk = skel(word), seen = {}, out = [], pool = [];
  seen[sk] = 1;
  [s, s > 1 ? s - 1 : 2, s < 114 ? s + 1 : 113].forEach(function (x) { Q.ar[x - 1].forEach(function (t) { pool = pool.concat(t.split(' ')); }); });
  // utamakan kata dengan panjang mirip supaya tidak terlalu mudah
  pool = shuffle(pool).sort(function (x, y) { return Math.abs(skel(x).length - sk.length) - Math.abs(skel(y).length - sk.length); });
  for (var i = 0; i < pool.length && out.length < n; i++) { var k = skel(pool[i]); if (!seen[k]) { seen[k] = 1; out.push(pool[i]); } }
  return out;
}

/* ---------- RANTAI (sambung ayat) ---------- */
function startChain(s, from, to, ck) {
  var qs = [];
  for (var a = Math.max(2, from); a <= to; a++) qs.push([s, a]);
  if (ck === 'boss' && qs.length > 12) qs = shuffle(qs).slice(0, 12).sort(function (x, y) { return x[1] - y[1]; });
  var order = (to - from + 1 <= 7 && to - from >= 1) ? range(from, to + 1) : null;
  startChainQs(qs, ck === 'boss' ? 'Ujian ' + S(s)[2] : 'Rantai ' + S(s)[2] + ' ' + from + '–' + to, function (stars) {
    if (ck === 'boss') P.boss[s] = Math.max(P.boss[s] || 0, stars); else P.ch[ck] = Math.max(P.ch[ck] || 0, stars);
    save();
  }, order ? { s: s, order: order } : null);
}
function startChainQs(qs, title, onDone, orderTask) {
  var i = 0, mistakes = 0, total = qs.length + (orderTask ? 1 : 0);
  show(title, function (v) { step(v); }, { lesson: true });
  function step(v) {
    v = v || view; v.innerHTML = '';
    v.appendChild(h('<div class="steps">' + range(0, total).map(function (k) { return '<i class="' + (k < i ? 'ok' : k === i ? 'on' : '') + '"></i>'; }).join('') + '</div>'));
    if (i < qs.length) linkQ(v, qs[i][0], qs[i][1]);
    else if (orderTask && i === qs.length) orderQ(v);
    else done();
  }
  function nxt() { i++; step(); }
  function linkQ(v, s, a) {
    var prev = words(s, a - 1), cur = words(s, a), k = Math.min(3, cur.length);
    v.appendChild(h('<div class="card"><div class="stepname">🔗 Sambung ayat · ' + esc(S(s)[2]) + ' ' + (a - 1) + ' → ' + a + '</div><div class="mut">Ini akhir ayat ' + (a - 1) + '. Apa awal ayat berikutnya?</div></div>'));
    v.appendChild(h('<div class="card"><div class="ar" style="font-size:' + P.set.fs + 'px">… ' + esc(prev.slice(-4).join(' ')) + ' <span style="font-size:.7em">﴿' + (a - 1).toLocaleString('ar-EG') + '﴾</span></div></div>'));
    var right = cur.slice(0, k).join(' '), seen = {}, o = [right];
    seen[skel(right)] = 1;
    var pool = [];
    for (var x = 1; x <= nAyat(s); x++) if (x !== a) pool.push([s, x]);
    [s - 1, s + 1].forEach(function (y) { if (y >= 1 && y <= 114) for (var x = 1; x <= nAyat(y); x++) pool.push([y, x]); });
    shuffle(pool.slice(0, nAyat(s) - 1)).concat(shuffle(pool.slice(nAyat(s) - 1))).forEach(function (r) {
      if (o.length >= 3) return; var t = words(r[0], r[1]).slice(0, k).join(' '); if (!seen[skel(t)]) { seen[skel(t)] = 1; o.push(t); }
    });
    o = shuffle(o);
    var opts = h('<div class="opts"></div>'), fb = h('<div class="feedback"></div>'), wrong = false;
    o.forEach(function (t) {
      var b = h('<button class="opt">' + esc(t) + ' …</button>');
      b.onclick = function () {
        if (t === right) {
          b.classList.add('good'); opts.querySelectorAll('button').forEach(function (z) { z.disabled = true; });
          fb.className = 'feedback good'; fb.textContent = wrong ? 'Benar 👍' : 'Tepat! 🌟';
          setTimeout(nxt, 800);
        } else { if (!b.classList.contains('wrong')) { mistakes++; wrong = true; } b.classList.add('wrong'); fb.className = 'feedback bad'; fb.textContent = 'Belum tepat. Baca akhir ayat tadi sekali lagi.'; }
      };
      opts.appendChild(b);
    });
    v.appendChild(opts); v.appendChild(fb);
  }
  function orderQ(v) {
    var s = orderTask.s, ord = orderTask.order, pos = 0;
    v.appendChild(h('<div class="card"><div class="stepname">🧩 Urutkan ayat</div><div class="mut">Ketuk awal ayat sesuai urutan: ayat ' + ord[0] + ' dulu, lalu berikutnya.</div></div>'));
    var built = h('<div class="card"></div>'); v.appendChild(built);
    var opts = h('<div class="opts"></div>'), fb = h('<div class="feedback"></div>');
    shuffle(ord).forEach(function (a) {
      var W = words(s, a);
      var b = h('<button class="opt">' + esc(W.slice(0, 4).join(' ')) + (W.length > 4 ? ' …' : '') + '</button>');
      b.onclick = function () {
        if (a === ord[pos] || skel(words(s, a).join(' ')) === skel(words(s, ord[pos]).join(' '))) {
          b.style.display = 'none'; built.insertAdjacentHTML('beforeend', '<div class="ar" style="font-size:22px;line-height:1.8">' + esc(W.slice(0, 4).join(' ')) + (W.length > 4 ? ' …' : '') + ' <span class="mut" style="font-size:14px">(' + ord[pos] + ')</span></div>'); pos++;
          if (pos === ord.length) setTimeout(nxt, 700);
        } else { mistakes++; b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 500); fb.className = 'feedback bad'; fb.textContent = 'Bukan yang itu.'; }
      };
      opts.appendChild(b);
    });
    v.appendChild(opts); v.appendChild(fb);
  }
  function done() {
    var stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    P.xp += stars; touchDay(); touchStreak(); onDone(stars); save();
    view.innerHTML = '';
    view.appendChild(h('<div class="card center"><div class="big-emoji">' + (stars === 3 ? '🏆' : '🎉') + '</div><h2>' + '⭐'.repeat(stars) + '</h2><div>' + (mistakes ? mistakes + ' kali salah. Sambungan yang salah tadi perlu dibaca ulang beberapa kali.' : 'Semua sambungan tepat. Hafalanmu sudah tersambung rapi!') + '</div></div>'));
    var b = h('<button class="btn">Selesai</button>'); b.onclick = function () { back(); }; view.appendChild(b);
  }
}

/* ---------- MURAJAAH ---------- */
function reviewHome() {
  show('Murajaah', function (v) {
    var due = dueList(), all = Object.keys(P.a).length;
    var c = h('<div class="card"><h2>🔁 Murajaah hari ini</h2><div class="mut">Ayat yang sudah hafal muncul lagi tepat sebelum mulai terlupa. Makin lancar, makin jarang muncul (1 → 2 → 4 → 7 → 15 → 30 → 60 hari).</div><div style="font-size:40px;font-weight:800;text-align:center;margin:8px 0">' + due.length + '</div><div class="center mut">ayat menunggu</div></div>');
    v.appendChild(c);
    if (due.length) { var b = h('<button class="btn">Mulai (' + Math.min(20, due.length) + ' ayat)</button>'); b.onclick = function () { startReview(due.slice(0, 20)); }; c.appendChild(b); }
    else c.appendChild(h('<div class="center" style="margin-top:8px">' + (all ? '✅ Semua beres untuk hari ini!' : 'Belum ada hafalan. Mulai dari tab Surat.') + '</div>'));
    if (all) {
      var f = h('<div class="card"><h3>Latihan bebas</h3><div class="mut">Ulang hafalan satu surat kapan saja, tanpa menunggu jadwal.</div><div class="list" style="margin-top:8px"></div></div>');
      var ss = {}; Object.keys(P.a).forEach(function (k) { ss[+k.split(':')[0]] = 1; });
      Object.keys(ss).map(Number).sort(function (a, b) { return a - b; }).forEach(function (s) {
        var b = h('<button class="item"><span class="num">' + s + '</span><span class="mid"><b>' + esc(S(s)[2]) + '</b><br><span class="mut small">' + doneCount(s) + ' ayat hafal</span></span></button>');
        b.onclick = function () { var L = []; for (var a = 1; a <= nAyat(s); a++) if (isDone(s, a)) L.push([s, a]); startReview(L, true); };
        f.lastElementChild.appendChild(b);
      });
      v.appendChild(f);
    }
  }, { root: true });
}
function startReview(list, free) {
  var i = 0, stat = [0, 0, 0];
  show(free ? 'Latihan bebas' : 'Murajaah', function (v) { card(v); }, { lesson: true });
  function card(v) {
    v = v || view; v.innerHTML = ''; stopAudio();
    if (i >= list.length) return fin();
    var s = list[i][0], a = list[i][1], W = words(s, a);
    v.appendChild(h('<div class="steps">' + list.map(function (_, k) { return '<i class="' + (k < i ? 'ok' : k === i ? 'on' : '') + '"></i>'; }).join('') + '</div>'));
    v.appendChild(h('<div class="card"><div class="stepname">' + esc(S(s)[2]) + ' · Ayat ' + a + '</div><div class="mut">Baca ayat ini dari ingatan dengan bantuan huruf awal, lalu cocokkan.</div>' + (P.set.tr ? '<div class="tr">' + esc(trans(s, a)) + '</div>' : '') + '</div>'));
    if (a > 1) v.appendChild(h('<div class="mut small center">…akhir ayat sebelumnya: <span style="font-family:AmiriQuran,serif;font-size:20px">' + esc(words(s, a - 1).slice(-3).join(' ')) + '</span></div>'));
    var c = h('<div class="card"><div class="ar" style="' + fs() + '">' + W.map(function (w, k) { return '<span class="w cue" data-i="' + k + '">' + esc(cue(w)) + '</span>'; }).join(' ') + '</div></div>');
    c.querySelectorAll('.w').forEach(function (e) { e.onclick = function () { e.textContent = W[+e.dataset.i]; e.classList.remove('cue'); }; });
    v.appendChild(c);
    var rev = h('<button class="btn alt">📖 Tampilkan ayat lengkap</button>');
    var row = h('<div class="row"><button class="btn ok">😊 Lancar</button><button class="btn alt">😐 Ragu</button><button class="btn bad">😕 Lupa</button></div>');
    rev.onclick = function () { c.querySelectorAll('.w').forEach(function (e) { e.textContent = W[+e.dataset.i]; e.classList.remove('cue'); }); rev.remove(); };
    v.appendChild(rev); v.appendChild(audioBtn(s, a, 1)); v.appendChild(row);
    [2, 1, 0].forEach(function (r, k) {
      row.children[k].onclick = function () {
        stat[r]++;
        if (!free) rate(s, a, r); else if (r === 0) { P.a[key(s, a)].d = today(); P.a[key(s, a)].b = 1; }
        if (!free && r === 0) list.push([s, a]); // diulang lagi di akhir sesi
        touchDay(); P.day.rev++; save(); i++; card();
      };
    });
  }
  function fin() {
    P.xp += 1; touchStreak(); save();
    view.innerHTML = '';
    view.appendChild(h('<div class="card center"><div class="big-emoji">🌟</div><h2>Murajaah selesai</h2><div>😊 ' + stat[2] + ' lancar · 😐 ' + stat[1] + ' ragu · 😕 ' + stat[0] + ' lupa</div><div class="mut" style="margin-top:8px">Ayat yang lupa sudah dijadwalkan ulang lebih sering.</div></div>'));
    var b = h('<button class="btn">Selesai</button>'); b.onclick = function () { back(); }; view.appendChild(b);
  }
}

/* ---------- INFO & PENGATURAN ---------- */
function infoView() {
  show('Info & Pengaturan', function (v) {
    var set = h('<div class="card"><h2>⚙️ Pengaturan</h2>' +
      '<label>Ulangan di tahap Kenali: <select id="rep"><option>3</option><option>5</option><option>7</option><option>10</option></select> kali</label><br><br>' +
      '<label>Ukuran huruf Arab: <input id="fs" type="range" min="22" max="44" step="2"></label><div class="ar" id="fsPrev">' + esc(BASMALAH) + '</div>' +
      '<label><input type="checkbox" id="tr"> Tampilkan terjemahan</label><br><br>' +
      '<label>Suara qari (butuh internet):<br><select id="qari" style="width:100%;padding:6px;margin-top:4px">' +
      '<option value="Husary_Muallim_128kbps">Al-Husary Muallim (paling pelan dan jelas, untuk belajar)</option><option value="Husary_128kbps">Al-Husary Murattal</option><option value="Minshawy_Murattal_128kbps">Al-Minshawi Murattal</option><option value="Alafasy_128kbps">Mishary Alafasy</option></select></label>' +
      '<br><br><label>Kecepatan suara: <select id="spd"><option value="0.75">0,75x (lebih pelan)</option><option value="1">1x (normal)</option><option value="1.25">1,25x</option></select></label>' +
      '<div class="mut small" style="margin-top:6px">Suara diputar dari EveryAyah.com dan butuh internet.</div><button class="btn alt" id="sample">🔊 Contoh suara: Al-Fatihah ayat 1–7</button></div>');
    v.appendChild(set);
    var rep = $('#rep', set), f = $('#fs', set), tr = $('#tr', set), qa = $('#qari', set), pv = $('#fsPrev', set);
    rep.value = P.set.rep; f.value = P.set.fs; tr.checked = P.set.tr; qa.value = P.set.qari; pv.style.fontSize = P.set.fs + 'px';
    rep.onchange = function () { P.set.rep = +rep.value; save(); };
    f.oninput = function () { P.set.fs = +f.value; pv.style.fontSize = f.value + 'px'; save(); };
    tr.onchange = function () { P.set.tr = tr.checked; save(); };
    qa.onchange = function () { P.set.qari = qa.value; save(); };
    var sp = $('#spd', set); sp.value = String(P.set.spd); sp.onchange = function () { P.set.spd = +sp.value; save(); };
    var smp = $('#sample', set), sa = 0;
    smp.onclick = function () {
      if (audio) { stopAudio(); sa = 0; smp.textContent = '🔊 Contoh suara: Al-Fatihah ayat 1–7'; return; }
      (function go() { sa++; if (sa > 7) { sa = 0; smp.textContent = '🔊 Contoh suara: Al-Fatihah ayat 1–7'; return; }
        playAyat(1, sa, 1, null); smp.textContent = '⏹ Berhenti (ayat ' + sa + ')';
        var me = audio; me.addEventListener('ended', function () { if (audio === null || audio === me) { audio = null; go(); } }); })();
    };
    v.appendChild(h('<div class="card"><h2>🧠 Kenapa cara ini mudah?</h2><div class="mut">' +
      '<p><b>Potongan kecil.</b> Otak hanya sanggup memegang 3 sampai 4 kata baru sekaligus. Karena itu ayat dipecah dulu, baru disatukan lagi.</p>' +
      '<p><b>Menghilang bertahap.</b> Teks dihapus sedikit demi sedikit sambil kamu terus membaca lengkap. Hafalan pindah dari mata ke ingatan tanpa terasa.</p>' +
      '<p><b>Puzzle dan isi yang hilang.</b> Mengingat sambil bermain (bukan hanya membaca ulang) membuat hafalan jauh lebih tahan lama.</p>' +
      '<p><b>Huruf awal.</b> Petunjuk kecil seperti ini dipakai para penghafal untuk melatih bacaan tanpa melihat penuh.</p>' +
      '<p><b>Rantai ayat.</b> Melatih sambungan akhir ayat ke awal ayat berikutnya, bagian yang paling sering bikin macet.</p>' +
      '<p><b>Murajaah berjarak.</b> Ayat diulang tepat sebelum mulai lupa (1, 2, 4, 7, 15, 30, 60 hari).</p>' +
      '<p>Aplikasi ini alat bantu latihan. Tetap perdengarkan hafalanmu kepada guru atau ustadz untuk memastikan bacaan dan tajwidnya benar.</p></div></div>'));
    var bk = h('<div class="card"><h2>💾 Cadangan progres</h2><div class="mut">Salin kode ini dan simpan (misalnya di catatan atau chat ke diri sendiri). Tempel kembali untuk memulihkan.</div><textarea id="bk"></textarea><div class="row"><button class="btn alt" id="cp">Salin</button><button class="btn alt" id="rs">Pulihkan</button></div></div>');
    v.appendChild(bk);
    var ta = $('#bk', bk); ta.value = JSON.stringify(P);
    $('#cp', bk).onclick = function () { ta.select(); try { document.execCommand('copy'); toast('Kode cadangan disalin.'); } catch (e) { toast('Pilih teks lalu salin manual.'); } };
    $('#rs', bk).onclick = function () { try { var n = JSON.parse(ta.value); if (!n.a) throw 0; localStorage.setItem('hafal1', ta.value); location.reload(); } catch (e) { toast('Kode tidak valid.'); } };
    v.appendChild(h('<div class="card"><h2>📜 Sumber dan lisensi</h2><div class="mut small">' +
      '<p><b>Teks Al-Qur\'an:</b> Tanzil Quran Text (Uthmani), dibundel offline tanpa perubahan huruf. Setiap ayat sudah dicocokkan otomatis dengan dua sumber lain (teks Mushaf Madinah dari QuranEnc dan Tanzil Uthmani-minimal): 6.236 ayat sama persis susunan hurufnya.</p>' +
      '<pre style="white-space:pre-wrap;font-size:11px">Tanzil Quran Text (Uthmani)\nCopyright (C) 2007-2025 Tanzil Project\nLicense: Creative Commons Attribution 3.0\n\nThis copy of the Quran text is carefully produced, highly\nverified and continuously monitored by a group of specialists\nat Tanzil Project.\n\nTERMS OF USE:\n- Permission is granted to copy and distribute verbatim copies\n  of this text, but CHANGING IT IS NOT ALLOWED.\n- This Quran text can be used in any website or application,\n  provided that its source (Tanzil Project) is clearly indicated,\n  and a link is made to tanzil.net to enable users to keep\n  track of changes.\n- This copyright notice shall be included in all verbatim copies\n  of the text, and shall be reproduced appropriately in all files\n  derived from or containing substantial portion of this text.\n\nPlease check updates at: http://tanzil.net/updates/</pre>' +
      '<p>Sumber: Tanzil Project, <a href="https://tanzil.net">tanzil.net</a>. Basmalah di awal surat (selain Al-Fatihah dan At-Taubah) ditampilkan terpisah di atas ayat 1, seperti di mushaf cetak dan berkas asli Tanzil.</p>' +
      '<p><b>Terjemahan:</b> Al-Qur\'an dan Terjemahannya, Kementerian Agama RI (edisi penyempurnaan 2019), diambil dari QuranEnc.com melalui paket quran-cloud (CC BY-SA 4.0). Nomor catatan kaki dihapus.</p>' +
      '<p><b>Huruf:</b> Amiri Quran, SIL Open Font License 1.1. <b>Audio:</b> diputar langsung dari EveryAyah.com (butuh internet, tidak disimpan di aplikasi).</p>' +
      '<p>Lengkapnya ada di folder lisensi/ di dalam aplikasi.</p><p>Logo: Kuttab Raudhah Nabawiyah.</p></div></div>'));
  }, { root: true });
}

homeView();
})();
