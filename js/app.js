/* app.js — Kerangka aplikasi (sidebar/bilah bawah), layar masuk (Google + akses darurat), boot 1 panggilan, PWA. */
'use strict';
var BULAN_SINGKAT = BLN3;

/* ===================== KERANGKA ===================== */
var Shell = {
  pasang: function () {
    var b = Sesi.boot, me = b.me;
    var nav = b.menu.map(function (m) { return '<a href="#/' + m.id + '" data-m="' + m.id + '">' + ik(m.ikon) + '<span>' + esc(m.label) + '</span></a>'; }).join('');
    var utama = ['dashboard', 'generus', 'jurnal', 'raport'].filter(function (id) { return b.menu.some(function (m) { return m.id === id; }); }), mi = {};
    b.menu.forEach(function (m) { mi[m.id] = m; });
    $('#app').innerHTML =
      '<aside class="side" aria-label="Navigasi utama"><div class="prof">' + '<span class="avatar">' + esc(inisial(me.nama)) + '</span><div><div class="nm">' + esc(me.nama) + '</div><div class="em" title="' + esc(me.email) + '">' + esc(me.peran === 'Admin' ? 'Admin PPG' : 'Guru Generus') + (me.darurat ? ' · darurat' : '') + '</div></div></div>' +
      '<nav class="nav">' + nav + '</nav><div id="pasangBox"></div><button class="out" id="keluar">' + ik('logout') + '<span>Logout</span></button></aside>' +
      '<div class="main"><header class="top"><h2>' + esc(b.branding.nama) + '</h2>' +
      '<div class="search"><svg class="ik" aria-hidden="true"><use href="#i-search"/></svg><input class="inp" id="cari" placeholder="Cari generus, kelompok…" aria-label="Cari generus"></div>' +
      '<a class="btn pri" href="#/capaian">' + ik('edit', 'sm') + ' <span class="hide-sm">Input Capaian</span></a>' +
      '<button class="bell" id="bell" aria-label="Notifikasi">' + ik('bell') + '<i hidden></i></button></header><main id="isi" tabindex="-1"></main></div>' +
      '<nav class="bottom" aria-label="Navigasi bawah">' + utama.map(function (id) { return '<a href="#/' + id + '" data-m="' + id + '">' + ik(mi[id].ikon) + '<span>' + esc({ dashboard: 'Beranda', generus: 'Generus', jurnal: 'Jurnal', raport: 'Raport' }[id]) + '</span></a>'; }).join('') + '<button id="lainnya">' + ik('menu') + '<span>Lainnya</span></button></nav>';
    $('#keluar').onclick = function () { UI.konfirmasi('Keluar dari aplikasi?', 'Anda perlu masuk kembali untuk membuka portal.', 'Keluar', function () { Sesi.keluar(); }); };
    $('#lainnya').onclick = Shell.lainnya;
    $('#bell').onclick = Shell.notif;
    $('#cari').addEventListener('keydown', function (e) { if (e.key === 'Enter' && this.value.trim()) { HST.generus = HST.generus || {}; HST.generus.q = this.value.trim(); HST.generus.hal = 1; this.value = ''; if (location.hash.indexOf('#/generus') === 0) Router.tampilkan(); else Router.buka('generus'); } });
    Pasang.gambar();
    // niat pengguna → ambil data lebih dulu (kursor/jari mendekat)
    var niat = {}; ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
        var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Halaman[id];
        if (!d || !d.muat || Date.now() - (niat[id] || 0) < 30000) return; niat[id] = Date.now(); Data.prefetch(d.muat({}), true);
      }, { passive: true });
    });
  },
  lepas: function () { $('#app').innerHTML = ''; UI.tutupDrawer(); UI.tutupSheet(); },
  tandai: function (id) { $$('[data-m]').forEach(function (a) { a.classList.toggle('on', a.dataset.m === id); if (a.dataset.m === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); },
  lainnya: function () {
    var b = Sesi.boot, h = '<div class="muted" style="padding:4px 10px 8px;font-weight:600;font-size:12px">MENU LAINNYA</div>' + b.menu.map(function (m) { return '<a href="#/' + m.id + '">' + ik(m.ikon) + esc(m.label) + '</a>'; }).join('') +
      (Pasang.bisa() ? '<button class="li" id="pasangSheet">' + ik('smartphone') + 'Pasang aplikasi di HP</button>' : '') + '<button class="li" id="keluarSheet">' + ik('logout') + 'Keluar</button>';
    UI.sheet(h); var k = $('#keluarSheet'); if (k) k.onclick = function () { UI.tutupSheet(); Sesi.keluar(); }; var p = $('#pasangSheet'); if (p) p.onclick = function () { UI.tutupSheet(); Pasang.klik(); };
  },
  notif: function () {
    var ada = $('.pop'); if (ada) return ada.remove();
    var me = Sesi.me;
    Q('jurnal.list', { hari: 30 }).then(function (rows) {
      var perlu = me.peran === 'Guru' ? rows.filter(function (j) { return j.status === 'Dikoreksi' && j.guru_email === me.email; }) : [];
      var p = document.createElement('div'); p.className = 'pop';
      p.innerHTML = '<div style="padding:8px 12px;font-weight:700">Pemberitahuan</div>' + (perlu.length ? perlu.map(function (j) { return '<a href="#/jurnal">' + ik('alert', 'sm') + ' Jurnal <b>' + esc(j.topik) + '</b> (' + tglPendek(j.tanggal) + ') perlu perbaikan.<div class="muted" style="font-size:12px;margin-top:2px">' + esc(j.koreksi) + '</div></a>'; }).join('') : '<div class="muted" style="padding:10px 12px 14px">Tidak ada pemberitahuan baru.</div>');
      document.body.appendChild(p); setTimeout(function () { document.addEventListener('click', function f(e) { if (!p.contains(e.target) && !e.target.closest('#bell')) { p.remove(); document.removeEventListener('click', f); } else if (e.target.closest('a')) { p.remove(); document.removeEventListener('click', f); } }); }, 0);
    }, UI.galat);
  },
  titik: function () {
    var me = Sesi.me; if (!me || me.peran !== 'Guru') return;
    Q('jurnal.list', { hari: 30 }, { ttl: 60000 }).then(function (rows) { var i = $('#bell i'); if (i) i.hidden = !rows.some(function (j) { return j.status === 'Dikoreksi' && j.guru_email === me.email; }); }, function () { });
  }
};

/* ===================== PASANG (PWA) ===================== */
var Pasang = {
  evt: null,
  bisa: function () { return !Pasang.sudah() && (!!Pasang.evt || Pasang.ios()); },
  sudah: function () { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  ios: function () { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; },
  gambar: function () { var b = $('#pasangBox'); if (!b) return; b.innerHTML = Pasang.bisa() ? '<button class="out" id="pasangBtn" style="border-top:0;margin:0 0 4px">' + ik('smartphone') + '<span>Pasang Aplikasi</span></button>' : ''; var t = $('#pasangBtn'); if (t) t.onclick = Pasang.klik; },
  klik: function () {
    if (Pasang.evt) { var e = Pasang.evt; Pasang.evt = null; e.prompt(); e.userChoice.then(function () { Pasang.gambar(); }); return; }
    if (Pasang.ios()) UI.modal({ judul: 'Pasang di iPhone / iPad', lebar: 'sm', isi: '<ol style="margin-left:18px;line-height:28px"><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambahkan ke Layar Utama</b>.</li></ol>', tombol: [{ teks: 'Mengerti', kelas: 'pri' }] });
  }
};
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); Pasang.evt = e; Pasang.gambar(); });
window.addEventListener('appinstalled', function () { Pasang.evt = null; Pasang.gambar(); UI.toast('Aplikasi berhasil dipasang.'); });

/* ===================== LAYAR MASUK ===================== */
var Login = {
  cid: '', gisMuat: false,
  tampil: function (pesan) {
    var darurat = location.hash === '#darurat';
    Shell.lepas(); document.title = 'Masuk — Portal PPG Daerah Ketapang';
    $('#app').innerHTML = '<div class="login"><main class="box"><div style="text-align:center"><div class="logo">' + ik('bookopen', 'lg') + '</div><h1>Portal PPG Daerah Ketapang</h1><p class="s">Sistem Pembinaan Generus Terpadu</p></div>' +
      (pesan ? '<div class="note" style="margin-bottom:16px">' + ik('alert') + '<div>' + esc(pesan) + '</div></div>' : '') +
      '<div id="blokGoogle"><div class="gbtn" id="gbtn"><svg class="ik" viewBox="0 0 24 24" style="fill:#fff;stroke:none;width:20px;height:20px"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" opacity=".8"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" opacity=".65"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" opacity=".9"/></svg><span>Masuk dengan Akun Google</span><div class="gis" id="gis"></div></div></div>' +
      '<div id="infoCid" class="note info" hidden style="margin-top:12px">' + ik('info') + '<div>Login Google belum diaktifkan oleh Admin. Gunakan akses darurat di bawah.</div></div>' +
      '<div class="center" style="text-align:center;margin-top:14px"><button class="help" style="display:inline-flex;gap:6px;color:var(--pri);font-weight:500" id="bantuan">' + ik('help', 'sm') + 'Bantuan Akses &amp; Panduan</button></div>' +
      '<form id="fDar" class="mt16" ' + (darurat ? '' : 'hidden') + ' autocomplete="off"><div class="field"><label class="lb">Nama pengguna darurat</label><input class="inp" name="username" value="darurat" autocapitalize="none" autocomplete="username"></div><div class="field"><label class="lb">Kata sandi darurat</label><input class="inp" type="password" name="password" autocomplete="current-password"></div><button class="btn pri" style="width:100%" id="btnDar">Masuk sebagai Admin darurat</button></form>' +
      '<div class="foot">Gunakan akun Google yang terdaftar pada data Pengguna PPG Ketapang.<div style="margin-top:10px"><button id="togDar" style="color:var(--tx2);text-decoration:underline;font-size:12px">' + (darurat ? 'Sembunyikan' : 'Akses darurat Admin') + '</button></div></div></main><p class="copy">© ' + new Date().getFullYear() + ' PPG Daerah Ketapang. Seluruh hak cipta dilindungi.</p></div>';
    $('#togDar').onclick = function () { var f = $('#fDar'); f.hidden = !f.hidden; this.textContent = f.hidden ? 'Akses darurat Admin' : 'Sembunyikan'; if (!f.hidden) f.querySelector('[name=password]').focus(); };
    $('#bantuan').onclick = function () { UI.modal({ judul: 'Bantuan Akses & Panduan', lebar: 'sm', isi: '<p class="muted">Jika akun Google Anda belum terdaftar atau mengalami kendala masuk, hubungi Admin PPG Daerah Ketapang untuk aktivasi akses guru atau pengurus.</p><p class="muted mt8">Admin dapat memakai <b>akses darurat</b> bila login Google belum diaktifkan.</p>', tombol: [{ teks: 'Mengerti', kelas: 'pri' }] }); };
    $('#fDar').addEventListener('submit', function (e) {
      e.preventDefault(); var v = UI.nilai(this), btn = $('#btnDar');
      UI.tulis(btn, function () { return Login.masuk('auth.login.darurat', { username: v.username, password: v.password }); }).catch(function (er) { UI.galat(er); });
    });
    this.siapkanGoogle();
    API.hangatkan('admin');
  },
  siapkanGoogle: function () {
    var self = this, set = function (cid) {
      if (!cid) { var b = $('#blokGoogle'); if (b) b.hidden = true; var i = $('#infoCid'); if (i) i.hidden = false; var f = $('#fDar'); if (f) f.hidden = false; return; }
      self.cid = cid; self.muatGIS();
    };
    var cached = ''; try { cached = localStorage.getItem('ppg_cid') || ''; } catch (e) { }
    if (cached) set(cached);
    fetch(CFG.GAS_API_URL + '?config=1').then(function (r) { return r.json(); }).then(function (r) {
      var cid = r && r.data ? r.data.clientId : ''; try { localStorage.setItem('ppg_cid', cid || ''); } catch (e) { }
      if (cid !== cached) set(cid);
    }).catch(function () { if (!cached) { var i = $('#infoCid'); if (i) { i.hidden = false; i.lastChild.textContent = 'Tidak dapat menghubungi server. Periksa koneksi internet lalu muat ulang.'; } } });
  },
  muatGIS: function () {
    var self = this, mulai = function () {
      var host = $('#gis'); if (!host || !window.google || !google.accounts) return;
      google.accounts.id.initialize({ client_id: self.cid, callback: function (r) { Login.masuk('auth.login.google', { credential: r.credential }).catch(UI.galat); }, auto_select: false, ux_mode: 'popup' });
      host.innerHTML = ''; google.accounts.id.renderButton(host, { type: 'standard', theme: 'outline', size: 'large', width: Math.max(200, Math.min(400, host.offsetWidth || 360)) });
    };
    if (window.google && google.accounts) return mulai();
    if (self.gisMuat) return; self.gisMuat = true;
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true; s.onload = mulai; s.onerror = function () { self.gisMuat = false; UI.toast('Skrip Google Sign-In tidak dapat dimuat. Periksa koneksi atau gunakan akses darurat.', 'wn', 7000); }; document.head.appendChild(s);
  },
  /** Login → boot → data halaman awal dalam 1 panggilan (turbo2 §4.3 "Login 1 panggilan"). */
  masuk: function (aksi, payload) {
    Data.hapusSemua(); HST = {};
    var muat = Halaman.dashboard.muat({});
    return T(aksi, payload, { lengkap: true, sesudah: [['auth.boot', {}]].concat(muat) }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me);
      var boot = res.sesudah && res.sesudah[0];
      var lanjut = function (b) { Sesi.terapkanBoot(b); history.replaceState(null, '', '#/' + b.menu[0].id); Shell.pasang(); Router.tampilkan(); Shell.titik(); Aplikasi.prefetchMenu(); };
      if (boot && boot.ok) {
        (res.sesudah.slice(1)).forEach(function (r, i) { if (r && r.ok) Data.c[Data.kunci(muat[i][0], muat[i][1])] = { d: r.data, t: Date.now(), h: bandingHash(r.data) }; });
        return lanjut(boot.data);
      }
      return API.panggil('auth.boot', {}).then(lanjut);                // cadangan: server lama tanpa _sesudah
    });
  }
};

/* ===================== MULAI ===================== */
var Aplikasi = {
  prefetchMenu: function () {
    var daftar = Sesi.boot.menu.reduce(function (a, m) { var d = Halaman[m.id]; return d && d.muat ? a.concat(d.muat({})) : a; }, []);
    Data.prefetch(daftar);
  },
  mulai: function () {
    var punya = Sesi.muat();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').then(function (reg) {
        reg.addEventListener('updatefound', function () { var n = reg.installing; if (n) n.addEventListener('statechange', function () { if (n.state === 'installed' && navigator.serviceWorker.controller) UI.toast('Versi baru aplikasi tersedia. Muat ulang halaman untuk memakainya.', 'info', 9000); }); });
      }).catch(function () { });
    }
    if (!punya) return Login.tampil();
    API.hangatkan('admin');
    var lama = Sesi.bootTersimpan();
    if (lama) {                                                         // F5 / buka lagi: 0 menunggu — gambar dari boot tersimpan + cache SWR
      Sesi.terapkanBoot(lama); Data.pulihkanSesi(); Shell.pasang(); Router.tampilkan(); Shell.titik(); this.prefetchMenu();
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (bandingHash(b) !== bandingHash(lama)) { Sesi.terapkanBoot(b); Shell.pasang(); Router.tampilkan(true); }
      }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
    } else {
      $('#app').innerHTML = '<div style="padding:40px 24px;max-width:700px;margin:0 auto">' + Router.skeleton() + '</div>';
      API.panggil('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); Shell.pasang(); Router.tampilkan(); Shell.titik(); Aplikasi.prefetchMenu(); }).catch(function (er) { if (er.code !== 'AUTH_REQUIRED') { $('#app').innerHTML = '<div class="card" style="max-width:520px;margin:60px auto">' + kosong('alert', 'Tidak dapat terhubung', er.message) + '<div class="row" style="justify-content:center"><button class="btn pri" onclick="location.reload()">Coba lagi</button></div></div>'; } });
    }
  }
};
