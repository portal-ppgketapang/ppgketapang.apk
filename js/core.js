/* core.js — Pembantu, klien API (batch/ulang/token), lapisan data SWR, sesi, router instan, dan komponen UI.
   Pola: gas-scale-turbo2 §4 (satu klik ≤ 1 perjalanan jaringan; kembali ke menu = 0 panggilan). */
'use strict';
var CFG = window.CONFIG || {};

/* ===================== PEMBANTU ===================== */
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function ik(n, c) { return '<svg class="ik ' + (c || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tglObj(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
function tglPanjang(s) { var d = tglObj(s); return d ? HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function tglPendek(s) { var d = tglObj(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function hariIniStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function umur(s) { var d = tglObj(s); if (!d) return ''; var n = new Date(), th = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) th--; return th >= 0 ? th : ''; }
function inisial(n) { var p = String(n || '?').trim().split(/\s+/); return ((p[0] || '')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }
function kelAvatar(n) { var h = 0, s = String(n); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'k' + (Math.abs(h) % 4); }
function avatar(n, extra) { return '<span class="avatar ' + kelAvatar(n) + ' ' + (extra || '') + '">' + esc(inisial(n)) + '</span>'; }
function badge(t, k) { return '<span class="badge b-' + (k || 'dr') + '">' + esc(t) + '</span>'; }
function badgeStatus(s) { return badge(s, { Aktif: 'ok', Tersimpan: 'ok', Selesai: 'ok', Tercapai: 'ok', Berjalan: 'wn', Dikoreksi: 'wn', Menunggu: 'wn', Nonaktif: 'er', Lulus: 'pri', Draft: 'dr', Rencana: 'dr', Belum: 'dr' }[s] || 'dr'); }
function angkaID(n, d) { return n === null || n === undefined || n === '' ? '–' : Number(n).toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d === undefined ? 1 : d }); }
function rupiah(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
function opsi(arr, pilih, semua) { return (semua !== undefined ? '<option value="">' + esc(semua) + '</option>' : '') + arr.map(function (x) { var v = typeof x === 'object' ? x.v : x, l = typeof x === 'object' ? x.l : x; return '<option value="' + esc(v) + '"' + (String(v) === String(pilih) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
function kosong(ikon, judul, teks) { return '<div class="empty">' + ik(ikon, '') + '<b>' + esc(judul) + '</b>' + (teks ? '<div>' + esc(teks) + '</div>' : '') + '</div>'; }
function salin(o) { return JSON.parse(JSON.stringify(o)); }
function bandingHash(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
/** CSV dengan BOM & pemisah ; (terbuka benar di Excel lokal Indonesia). */
function unduhCSV(nama, baris) {
  var csv = '\ufeff' + baris.map(function (r) { return r.map(function (c) { c = c === null || c === undefined ? '' : String(c); if (/^[=+\-@]/.test(c) && !/^-?\d/.test(c)) c = "'" + c; return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\r\n');
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = nama + '.csv';
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/** Cetak / Simpan PDF: isi dirakit di iframe tersembunyi dengan gaya cetak yang sama dan font lokal. */
function cetakDokumen(judul, html, css) {
  var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  var base = new URL('./', location.href).href, d = f.contentDocument;
  d.open(); d.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><base href="' + base + '"><link rel="stylesheet" href="css/style.css"><style>@page{size:A4;margin:16mm}body{background:#fff!important;padding:0}.a4{border:0!important;box-shadow:none!important;padding:0!important}.doc p,.doc li{font-size:13.5px;line-height:23px}.doc h1{font-size:24px}' + (css || '') + '</style></head><body>' + html + '</body></html>'); d.close();
  var jalan = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { UI.toast('Peramban tidak dapat membuka dialog cetak.', 'err'); } setTimeout(function () { f.remove(); }, 60000); };
  f.onload = function () { (f.contentDocument.fonts && f.contentDocument.fonts.ready ? f.contentDocument.fonts.ready : Promise.resolve()).then(function () { setTimeout(jalan, 150); }); };
}

/* ===================== PROGRES MUAT ===================== */
var Muat = {
  n: 0, t: null, mulai: function () { this.n++; var b = $('#muat'); if (!b) return; clearTimeout(this.t); b.classList.add('on'); b.style.width = '60%'; },
  selesai: function () { this.n = Math.max(0, this.n - 1); if (this.n) return; var b = $('#muat'); if (!b) return; b.style.width = '100%'; this.t = setTimeout(function () { b.classList.remove('on'); b.style.width = '0'; }, 280); }
};

/* ===================== KLIEN API ===================== */
var BACA = {};
function aksiBaca(d) { d.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('auth.boot dash.data generus.list generus.get kurikulum.list target.list capaian.materi jurnal.list raport.list raport.get penghubung.ringkas penghubung.thread kbm.list proker.list pengguna.list pengaturan.get');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);

var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.login') !== 0) Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && action.indexOf('auth.') !== 0) Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },            // simple request: TANPA preflight CORS
      body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
      .then(function (res) {
        self.putus = false; Status.tampil(false);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true; Status.tampil(true);
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
      });
  },
  hangatkan: function (l) {
    try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var Status = { tampil: function (off) { var e = $('#offline'); if (e) e.hidden = !off; } };

/* ===================== LAPISAN DATA (SWR + dedupe + epoch + batcher + prefetch) ===================== */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = bandingHash(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
          paket.forEach(function (j, i) {
            var r = hasil[i] || {};
            if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
            if (r.ok) j.ok(r.data);
            else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
          });
        }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: bandingHash(r.data) }; });
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; this.dipakai = {}; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* ===================== SESI ===================== */
var Sesi = {
  uid: '', me: null, boot: null,
  muat: function () { try { this.uid = localStorage.getItem('ppg_uid') || ''; API.token = localStorage.getItem('ppg_tok') || ''; } catch (e) { } return !!API.token; },
  simpan: function (token, me) { API.token = token; this.me = me; this.uid = me.email; try { localStorage.setItem('ppg_tok', token); localStorage.setItem('ppg_uid', me.email); } catch (e) { } },
  simpanToken: function (t) { try { localStorage.setItem('ppg_tok', t); } catch (e) { } },
  terapkanBoot: function (b) { this.boot = b; this.me = b.me; if (!this.uid) this.uid = b.me.email; try { localStorage.setItem('ppg_boot_' + this.uid, JSON.stringify(b)); } catch (e) { } },
  bootTersimpan: function () { try { return JSON.parse(localStorage.getItem('ppg_boot_' + this.uid) || 'null'); } catch (e) { return null; } },
  hapus: function () {
    var u = this.uid; Data.hapusSemua();
    try { localStorage.removeItem('ppg_tok'); localStorage.removeItem('ppg_boot_' + u); sessionStorage.clear(); } catch (e) { }
    API.token = ''; this.me = null; this.boot = null; HST = {};
  },
  berakhir: function (msg) { if (!API.token) return; this.hapus(); Shell.lepas(); Login.tampil(msg || 'Sesi berakhir. Silakan masuk kembali.'); },
  keluar: function () { this.hapus(); Shell.lepas(); Login.tampil(); }
};
var HST = {};

/* ===================== KOMPONEN UI ===================== */
var UI = {
  toast: function (teks, jenis, ms) {
    var w = $('#toasts'), e = document.createElement('div'); jenis = jenis || 'ok';
    e.className = 'toast ' + jenis; e.setAttribute('role', jenis === 'err' ? 'alert' : 'status');
    e.innerHTML = ik(jenis === 'err' ? 'alert' : jenis === 'wn' ? 'alert' : jenis === 'info' ? 'info' : 'checkc') + '<div>' + esc(teks) + '</div>';
    w.appendChild(e); setTimeout(function () { e.style.opacity = '0'; e.style.transition = 'opacity .3s'; setTimeout(function () { e.remove(); }, 320); }, ms || (jenis === 'err' ? 6000 : 3200));
  },
  galat: function (er) { this.toast(er && er.message ? er.message : 'Terjadi kesalahan.', 'err'); },
  /** modal({judul,isi,lebar,tombol:[{teks,kelas,aksi(el)→Promise|false}],buka(el)}) */
  modal: function (o) {
    var ov = document.createElement('div'); ov.className = 'ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="modal ' + (o.lebar || '') + '"><header><h3>' + esc(o.judul) + '</h3><button class="btn gh ic sm" data-x aria-label="Tutup">' + ik('x') + '</button></header><div class="bd">' + o.isi + '</div>' +
      (o.tombol && o.tombol.length ? '<footer>' + o.tombol.map(function (t, i) { return '<button class="btn ' + (t.kelas || '') + '" data-t="' + i + '">' + esc(t.teks) + '</button>'; }).join('') + '</footer>' : '') + '</div>';
    var tutup = function () { ov.remove(); document.removeEventListener('keydown', esk); }, esk = function (e) { if (e.key === 'Escape') tutup(); };
    document.addEventListener('keydown', esk);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) tutup(); });
    ov.addEventListener('click', function (e) {
      if (e.target.closest('[data-x]')) return tutup();
      var b = e.target.closest('[data-t]'); if (!b) return;
      var t = o.tombol[+b.dataset.t]; if (!t.aksi) return tutup();
      b.classList.add('busy');
      Promise.resolve(t.aksi(ov)).then(function (r) { b.classList.remove('busy'); if (r !== false) tutup(); }, function (er) { b.classList.remove('busy'); UI.galat(er); });
    });
    document.body.appendChild(ov); if (o.buka) o.buka(ov);
    var f = $('input:not([type=hidden]),select,textarea', ov); if (f && !o.tanpaFokus && window.innerWidth > 700) f.focus();
    ov.tutup = tutup; return ov;
  },
  konfirmasi: function (judul, teks, label, aksi, bahaya) {
    return this.modal({ judul: judul, lebar: 'sm', isi: '<p>' + esc(teks) + '</p>', tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: label || 'Ya, lanjut', kelas: bahaya ? 'dng' : 'pri', aksi: aksi }] });
  },
  drawer: function (html) {
    this.tutupDrawer();
    var d = document.createElement('aside'); d.className = 'drawer'; d.id = 'drawer'; d.innerHTML = html; document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) UI.tutupDrawer(); }); return d;
  },
  tutupDrawer: function () { var d = $('#drawer'); if (d) d.remove(); },
  sheet: function (html) {
    this.tutupSheet();
    var o = document.createElement('div'); o.className = 'ov'; o.id = 'sheetov'; o.style.alignItems = 'flex-end'; o.style.padding = '0';
    o.innerHTML = '<div class="sheet" style="position:relative;width:100%;max-width:560px">' + html + '</div>';
    o.addEventListener('mousedown', function (e) { if (e.target === o) UI.tutupSheet(); }); o.addEventListener('click', function (e) { if (e.target.closest('a,[data-tutup]')) UI.tutupSheet(); });
    document.body.appendChild(o); return o;
  },
  tutupSheet: function () { var o = $('#sheetov'); if (o) o.remove(); },
  /** Ambil nilai input bernama dalam elemen. */
  nilai: function (el) { var o = {}; $$('[name]', el).forEach(function (i) { o[i.name] = i.type === 'checkbox' ? i.checked : i.value; }); return o; },
  /** Tandai kolom salah dari fields server. */
  salah: function (el, fields) {
    $$('.err-t', el).forEach(function (e) { e.remove(); }); $$('.inp.bad', el).forEach(function (e) { e.classList.remove('bad'); });
    Object.keys(fields || {}).forEach(function (k) {
      var i = $('[name="' + k + '"]', el); if (!i) return; i.classList.add('bad');
      i.insertAdjacentHTML('afterend', '<div class="err-t">' + ik('alert', 'sm') + esc(fields[k]) + '</div>');
    });
    var p = $('.inp.bad', el); if (p) p.focus();
  },
  tulis: function (btn, fn) { if (btn) btn.classList.add('busy'); return Promise.resolve().then(fn).then(function (r) { if (btn) btn.classList.remove('busy'); return r; }, function (e) { if (btn) btn.classList.remove('busy'); throw e; }); }
};

/* ===================== ROUTER INSTAN ===================== */
var Halaman = {};
var Router = {
  seq: 0, id: null, q: {},
  daftar: function (id, d) { Halaman[id] = d; },
  parse: function () {
    var h = location.hash.replace(/^#\/?/, ''), pos = h.indexOf('?'), id = pos < 0 ? h : h.slice(0, pos), q = {};
    if (pos >= 0) h.slice(pos + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return { id: id, q: q };
  },
  buka: function (id, q) { var s = Object.keys(q || {}).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&'); location.hash = '#/' + id + (s ? '?' + s : ''); },
  izin: function (id) { return !!(Sesi.boot && Sesi.boot.menu.some(function (m) { return m.id === id; })); },
  skeleton: function (tipe) {
    if (tipe === 'tabel') return '<div class="skel h" style="width:40%;height:34px"></div><div class="skel h" style="width:60%"></div><div class="skel big mt16"></div>';
    return '<div class="skel h" style="width:40%;height:34px"></div><div class="skel h" style="width:60%"></div><div class="grid4 mt16"><div class="skel card"></div><div class="skel card"></div><div class="skel card"></div><div class="skel card"></div></div><div class="skel big mt16"></div>';
  },
  tampilkan: function (diam) {
    var p = this.parse(), id = p.id;
    if (!Sesi.boot) return;
    if (!id || !Halaman[id] || !this.izin(id)) { var first = Sesi.boot.menu[0].id; if (id !== first) { history.replaceState(null, '', '#/' + first); } id = first; p.q = {}; }
    var d = Halaman[id], seq = ++this.seq, ganti = id !== this.id; this.id = id; this.q = p.q;
    Shell.tandai(id); document.title = d.judul + ' — ' + Sesi.boot.branding.nama;
    var el = document.createElement('div'), isi = $('#isi'), sudah = false, fns = [], aksi = {}, ev = [];
    el.className = 'isi-hal';
    var ctx = {
      id: id, q: p.q, el: el, st: (HST[id] = HST[id] || {}), basi: function () { return seq !== Router.seq; },
      aksi: function (m) { Object.assign(aksi, m); }, on: function (tipe, sel, fn) { ev.push([tipe, sel, fn]); }, nanti: function (fn) { fns.push(fn); },
      muatUlang: function () { Router.muatUlang(); }
    };
    el.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (t && aksi[t.dataset.a] && el.contains(t)) aksi[t.dataset.a](e, t); });
    var pasang = function () {
      ['input', 'change', 'keydown', 'submit'].forEach(function (tp) { el.addEventListener(tp, function (e) { ev.forEach(function (x) { if (x[0] !== tp) return; var t = e.target.closest(x[1]); if (t && el.contains(t)) x[2](e, t); }); }); });
    };
    pasang();
    var skel = !diam ? setTimeout(function () { if (!ctx.basi() && !sudah) isi.innerHTML = '<div class="isi-hal">' + Router.skeleton(d.kerangka) + '</div>'; }, 90) : 0;
    if (ganti && !diam) window.scrollTo(0, 0);
    return Promise.resolve().then(function () { return d.render(ctx); }).then(function () {
      clearTimeout(skel); if (ctx.basi()) return; sudah = true;
      var y = window.scrollY; if (diam) el.classList.remove('isi-hal'); isi.replaceChildren(el); isi.classList.remove('memuat-ulang'); if (diam) window.scrollTo(0, y);
      fns.forEach(function (f) { f(); });
    }).catch(function (er) {
      clearTimeout(skel); if (ctx.basi()) return; if (er && er.code === 'AUTH_REQUIRED') return; sudah = true;
      isi.classList.remove('memuat-ulang');
      if (diam) return;
      isi.innerHTML = '<div class="isi-hal card">' + kosong('alert', 'Data belum dapat dimuat', er && er.message) + '<div class="row" style="justify-content:center"><button class="btn pri" id="ulang">' + ik('refresh', 'sm') + ' Coba lagi</button></div></div>';
      $('#ulang').onclick = function () { Router.tampilkan(); };
    });
  },
  /** Segarkan tanpa kedip (data latar berubah). Tidak mengganggu bila pengguna sedang mengetik atau ada dialog terbuka. */
  segarkanDiam: debounce(function () {
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#isi').contains(a)) return;
    if ($('.ov') || $('#drawer')) return;
    Router.tampilkan(true);
  }, 120),
  /** Setelah TULIS: isi lama meredup (bukan dikosongkan), lalu digambar ulang dengan data terbaru. */
  muatUlang: function () { $('#isi').classList.add('memuat-ulang'); return this.tampilkan(true); }
};
window.addEventListener('hashchange', function () { UI.tutupDrawer(); if (Sesi.boot) Router.tampilkan(); });
