/* Halaman Data Generus — daftar (cari/filter di sisi klien, instan), panel detail, tambah/ubah. */
'use strict';
(function () {
  var UKURAN = 10;
  function formGenerus(g, S) {
    g = g || {};
    return '<div class="field"><label class="lb">Nama lengkap <span class="req">*</span></label><input class="inp" name="nama" value="' + esc(g.nama) + '" maxlength="100"></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Jenjang <span class="req">*</span></label><select class="inp" name="jenjang">' + opsi(S.jenjang, g.jenjang, 'Pilih jenjang…') + '</select></div>' +
      '<div class="field"><label class="lb">Kelompok <span class="req">*</span></label><select class="inp" name="kelompok">' + opsi(S.kelompok, g.kelompok, 'Pilih kelompok…') + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Tempat lahir</label><input class="inp" name="tempat_lahir" value="' + esc(g.tempat_lahir) + '"></div>' +
      '<div class="field"><label class="lb">Tanggal lahir</label><input class="inp" type="date" name="tgl_lahir" value="' + esc(String(g.tgl_lahir || '').slice(0, 10)) + '"></div></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Jenis kelamin</label><select class="inp" name="jk">' + opsi(['Laki-laki', 'Perempuan'], g.jk || 'Laki-laki') + '</select></div>' +
      (g.id ? '<div class="field"><label class="lb">Status</label><select class="inp" name="status">' + opsi(['Aktif', 'Nonaktif', 'Lulus'], g.status || 'Aktif') + '</select></div>' : '<div></div>') + '</div>' +
      '<div class="grid2"><div class="field"><label class="lb">Nama wali <span class="req">*</span></label><input class="inp" name="nama_wali" value="' + esc(g.nama_wali) + '"></div>' +
      '<div class="field"><label class="lb">Kontak wali (WhatsApp) <span class="req">*</span></label><input class="inp" type="tel" inputmode="tel" name="kontak_wali" value="' + esc(g.kontak_wali) + '" placeholder="08xxxxxxxxxx"></div></div>' +
      '<div class="field"><label class="lb">Alamat</label><input class="inp" name="alamat" value="' + esc(g.alamat) + '"></div>' +
      (g.id ? '<div class="field"><label class="lb">Catatan perpindahan jenjang/kelompok <span class="muted" style="font-weight:400">(opsional)</span></label><input class="inp" name="catatan_pindah" placeholder="Mis. naik jenjang semester ini"></div>' : '');
  }
  function bukaForm(g, ctx) {
    var S = Sesi.boot.setelan;
    UI.modal({ judul: g ? 'Ubah Data Generus' : 'Tambah Generus', lebar: 'lg', isi: formGenerus(g, S), tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Simpan', kelas: 'pri', aksi: function (ov) {
      var v = UI.nilai(ov); if (g) v.id = g.id;
      return T('generus.simpan', v, { sesudah: [['generus.list', {}]] }).then(function () { UI.toast(g ? 'Data generus diperbarui.' : 'Generus baru ditambahkan.'); UI.tutupDrawer(); ctx.muatUlang(); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); UI.toast(er.message, 'err'); return false; } throw er; });
    } }] });
  }
  function drawer(g, ctx) {
    var d = UI.drawer('<div class="row sb" style="padding:20px 20px 16px;align-items:flex-start"><div class="row" style="gap:14px">' + avatar(g.nama, 'lg pri') + '<div><div class="row wrap"><b style="font-size:18px">' + esc(g.nama) + '</b>' + badgeStatus(g.status) + '</div><div class="muted">' + esc(g.kode) + ' • ' + esc(g.jenjang) + '</div></div></div><button class="btn gh ic sm" data-tutup aria-label="Tutup">' + ik('x') + '</button></div>' +
      '<div class="tabs"><button class="on" data-tab="p">Profil</button><button data-tab="r">Riwayat Jenjang</button><button data-tab="c">Capaian</button></div><div id="dBody" style="padding:20px;overflow-y:auto;flex:1"></div>' +
      '<div class="row" style="padding:16px 20px;border-top:1px solid var(--bd)"><button class="btn grow" id="dEdit">Edit Profil</button><button class="btn pri grow" id="dRaport">Lihat Raport</button></div>');
    var body = $('#dBody', d), u = umur(g.tgl_lahir);
    var profil = function () {
      body.innerHTML = '<div class="kv"><div><small>Kelompok</small><b>' + esc(g.kelompok) + '</b></div><div><small>Usia</small><b>' + (u === '' ? '–' : u + ' Tahun') + '</b></div>' +
        '<div><small>Tempat, Tgl Lahir</small><b>' + esc(g.tempat_lahir || '–') + (g.tgl_lahir ? ', ' + tglPendek(g.tgl_lahir) : '') + '</b></div><div><small>Jenis Kelamin</small><b>' + esc(g.jk || '–') + '</b></div></div>' +
        '<div class="mt24" style="font-size:11px;font-weight:600;letter-spacing:.04em;color:var(--tx2)">INFORMASI WALI</div><div class="card p16 mt8" style="background:var(--bg);box-shadow:none"><div class="col" style="gap:10px"><div class="row sb"><span class="muted">Nama Wali</span><b>' + esc(g.nama_wali) + '</b></div><div class="row sb"><span class="muted">Kontak / WA</span><a href="https://wa.me/' + esc(waNomor(g.kontak_wali)) + '" target="_blank" rel="noopener"><b>' + esc(g.kontak_wali) + '</b></a></div><div class="row sb"><span class="muted">Alamat</span><b style="text-align:right">' + esc(g.alamat || '–') + '</b></div></div></div>';
    };
    var detail = function (jenis) {
      body.innerHTML = '<div class="skel h" style="width:70%"></div><div class="skel h"></div>';
      Q('generus.get', { id: g.id }).then(function (x) {
        if (jenis === 'r') body.innerHTML = x.riwayat.length ? '<div class="col" style="gap:14px">' + x.riwayat.map(function (r) { return '<div class="card p16" style="box-shadow:none"><div class="muted" style="font-size:12px">' + tglPendek(r.tanggal) + '</div><div class="mt8">' + esc(r.dari) + ' <b>→</b> ' + esc(r.ke) + '</div>' + (r.catatan ? '<div class="muted mt8">' + esc(r.catatan) + '</div>' : '') + '</div>'; }).join('') + '</div>' : kosong('clock', 'Belum ada perpindahan', 'Riwayat tercatat saat jenjang atau kelompok diubah.');
        else body.innerHTML = x.capaian.length ? '<div class="col" style="gap:14px">' + x.capaian.map(function (c) { return '<div><div class="row sb"><b>' + esc(c.periode) + '</b><span>' + angkaID(c.rata, 1) + '% <span class="muted">(' + c.n + ' materi)</span></span></div><div class="bar mt8"><i style="width:' + Math.min(100, c.rata) + '%"></i></div></div>'; }).join('') + '</div>' : kosong('trend', 'Belum ada capaian', 'Isi nilai lewat menu Input Capaian.');
      }, function (er) { body.innerHTML = kosong('alert', 'Gagal memuat', er.message); });
    };
    d.addEventListener('click', function (e) { var t = e.target.closest('[data-tab]'); if (!t) return; $$('.tabs button', d).forEach(function (b) { b.classList.toggle('on', b === t); }); t.dataset.tab === 'p' ? profil() : detail(t.dataset.tab); });
    profil();
    $('#dEdit', d).onclick = function () { bukaForm(g, ctx); };
    $('#dRaport', d).onclick = function () { UI.tutupDrawer(); HST.raport = HST.raport || {}; HST.raport.pilih = g.id; Router.buka('raport'); };
  }
  function waNomor(s) { var n = String(s || '').replace(/\D/g, ''); return n.indexOf('0') === 0 ? '62' + n.slice(1) : n; }

  Router.daftar('generus', {
    judul: 'Data Generus', kerangka: 'tabel',
    muat: function () { return [['generus.list', {}]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st; if (st.hal === undefined) { st.q = ''; st.jenjang = ''; st.kelompok = ''; st.status = 'Aktif'; st.hal = 1; }
      return Q('generus.list', {}).then(function (semua) {
        if (ctx.basi()) return;
        var saring = function () {
          var q = st.q.toLowerCase();
          return semua.filter(function (g) { return (!st.jenjang || g.jenjang === st.jenjang) && (!st.kelompok || g.kelompok === st.kelompok) && (!st.status || g.status === st.status) && (!q || (g.nama + ' ' + g.kode + ' ' + g.nama_wali + ' ' + g.kontak_wali).toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
        };
        ctx.el.innerHTML = '<div class="pagehead"><div><h1>Data Generus</h1><p>Direktori peserta didik generus ' + (Sesi.me.peran === 'Admin' ? 'seluruh kelompok di Daerah Ketapang' : 'di kelompok binaan Anda') + '.</p></div><div class="row"><div class="card p16 row" style="padding:10px 16px">' + ik('users') + '<span class="muted">Total:</span><b id="total">0</b> Generus</div><button class="btn pri" data-a="tambah">' + ik('plus', 'sm') + ' Tambah Generus</button></div></div>' +
          '<div class="card p16"><div class="row wrap"><div class="search">' + ik('search') + '<input class="inp" data-f="q" value="' + esc(st.q) + '" placeholder="Cari nama, ID, atau wali…" aria-label="Cari generus"></div>' +
          '<select class="inp" style="width:auto" data-f="jenjang">' + opsi(S.jenjang, st.jenjang, 'Semua Jenjang') + '</select><select class="inp" style="width:auto" data-f="kelompok">' + opsi(S.kelompok, st.kelompok, 'Semua Kelompok') + '</select>' +
          '<select class="inp" style="width:auto" data-f="status">' + opsi(['Aktif', 'Nonaktif', 'Lulus'], st.status, 'Semua Status') + '</select><button class="btn" data-a="xls">' + ik('download', 'sm') + ' Ekspor Data</button></div></div>' +
          '<div class="card p0 mt16"><div id="tbl"></div></div>';
        var gambar = function () {
          var rows = saring(), hal = Math.max(1, Math.min(st.hal, Math.ceil(rows.length / UKURAN) || 1)); st.hal = hal;
          var tampil = rows.slice((hal - 1) * UKURAN, hal * UKURAN), n = Math.ceil(rows.length / UKURAN);
          $('#total', ctx.el).textContent = angkaID(rows.length);
          $('#tbl', ctx.el).innerHTML = !rows.length ? kosong('users', semua.length ? 'Tidak ada hasil' : 'Belum ada data generus', semua.length ? 'Ubah kata kunci atau filter pencarian.' : 'Tekan "Tambah Generus" untuk memulai.') :
            '<div class="tblwrap"><table class="tbl resp"><thead><tr><th>Nama Generus</th><th>Jenjang</th><th>Kelompok</th><th>Nama Wali</th><th>Kontak Wali</th><th>Status</th></tr></thead><tbody>' + tampil.map(function (g) {
              return '<tr class="klik" data-a="buka" data-id="' + esc(g.id) + '"><td class="first"><div class="row" style="gap:12px">' + avatar(g.nama) + '<div><b>' + esc(g.nama) + '</b><div class="muted" style="font-size:12px">' + esc(g.kode) + '</div></div></div></td><td data-l="Jenjang">' + esc(g.jenjang) + '</td><td data-l="Kelompok" class="muted">' + esc(g.kelompok) + '</td><td data-l="Wali">' + esc(g.nama_wali) + '</td><td data-l="Kontak" class="muted nowrap">' + esc(g.kontak_wali) + '</td><td data-l="Status">' + badgeStatus(g.status) + '</td></tr>';
            }).join('') + '</tbody></table></div><div class="pager"><span>Menampilkan <b>' + ((hal - 1) * UKURAN + 1) + '–' + Math.min(hal * UKURAN, rows.length) + '</b> dari <b>' + rows.length + '</b> generus</span><div class="pg"><button class="btn" data-a="hal" data-h="' + (hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + '>Sebelumnya</button>' +
            pagerAngka(hal, n) + '<button class="btn" data-a="hal" data-h="' + (hal + 1) + '"' + (hal >= n ? ' disabled' : '') + '>Berikutnya</button></div></div>';
        };
        gambar();
        ctx.on('input', '[data-f=q]', debounce(function (e, t) { st.q = t.value; st.hal = 1; gambar(); }, 120));
        ctx.on('change', 'select[data-f]', function (e, t) { st[t.dataset.f] = t.value; st.hal = 1; gambar(); });
        ctx.aksi({
          tambah: function () { bukaForm(null, ctx); },
          buka: function (e, t) { var g = semua.filter(function (x) { return x.id === t.dataset.id; })[0]; $$('tr.sel', ctx.el).forEach(function (r) { r.classList.remove('sel'); }); t.classList.add('sel'); drawer(g, ctx); },
          hal: function (e, t) { st.hal = +t.dataset.h; gambar(); },
          xls: function () { var r = saring(); unduhCSV('data-generus', [['ID', 'Nama', 'Jenjang', 'Kelompok', 'Tanggal Lahir', 'Jenis Kelamin', 'Nama Wali', 'Kontak Wali', 'Alamat', 'Status']].concat(r.map(function (g) { return [g.kode, g.nama, g.jenjang, g.kelompok, g.tgl_lahir, g.jk, g.nama_wali, g.kontak_wali, g.alamat, g.status]; }))); }
        });
        ctx.nanti(function () { if (ctx.q.id) { var g = semua.filter(function (x) { return x.id === ctx.q.id; })[0]; if (g) drawer(g, ctx); } });
      });
    }
  });
  function pagerAngka(h, n) { var o = '', a = Math.max(1, h - 1), b = Math.min(n, a + 2); a = Math.max(1, b - 2); for (var i = a; i <= b; i++) o += '<button class="btn' + (i === h ? ' on' : '') + '" data-a="hal" data-h="' + i + '">' + i + '</button>'; return o; }
})();
