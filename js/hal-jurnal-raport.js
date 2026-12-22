/* Halaman Jurnal Kegiatan Belajar dan Raport. */
'use strict';
(function () {
  /* ===================== JURNAL ===================== */
  function jPay(st) { var p = { hari: st.hari === undefined ? 30 : st.hari }; if (st.kelompok) p.kelompok = st.kelompok; if (st.status) p.status = st.status; return p; }
  function formJurnal(j, S, me) {
    j = j || {}; var kel = S.kelompok, jam = function (v) { return esc(String(v || '').slice(0, 5)); };
    return '<div class="grid2"><div class="field"><label class="lb">Tanggal <span class="req">*</span></label><input class="inp" type="date" name="tanggal" value="' + esc(String(j.tanggal || hariIniStr()).slice(0, 10)) + '"></div>' +
      '<div class="field"><label class="lb">Kelompok <span class="req">*</span></label><select class="inp" name="kelompok">' + opsi(kel, j.kelompok || (kel.length === 1 ? kel[0] : ''), 'Pilih kelompok…') + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Jenjang <span class="req">*</span></label><select class="inp" name="jenjang">' + opsi(S.jenjang, j.jenjang, 'Pilih jenjang…') + '</select></div>' +
      '<div class="grid2" style="gap:10px"><div class="field"><label class="lb">Mulai</label><input class="inp" type="time" name="jam_mulai" value="' + jam(j.jam_mulai) + '"></div><div class="field"><label class="lb">Selesai</label><input class="inp" type="time" name="jam_selesai" value="' + jam(j.jam_selesai) + '"></div></div></div>' +
      '<div class="field"><label class="lb">Topik / materi <span class="req">*</span></label><input class="inp" name="topik" maxlength="150" value="' + esc(j.topik) + '"></div>' +
      '<div class="field"><label class="lb">Ringkasan kegiatan <span class="req">*</span></label><textarea class="inp" name="ringkasan" rows="3" maxlength="1500">' + esc(j.ringkasan) + '</textarea></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Jumlah hadir</label><input class="inp" type="number" inputmode="numeric" min="0" name="hadir" value="' + esc(j.hadir === undefined ? '' : j.hadir) + '"></div><div class="field"><label class="lb">Jumlah generus kelompok</label><input class="inp" type="number" inputmode="numeric" min="0" name="total" value="' + esc(j.total === undefined ? '' : j.total) + '"></div></div>' +
      '<div class="field"><label class="lb">Kendala</label><textarea class="inp" name="kendala" rows="2" maxlength="600">' + esc(j.kendala) + '</textarea></div><div class="field"><label class="lb">Tindak lanjut</label><textarea class="inp" name="tindak_lanjut" rows="2" maxlength="600">' + esc(j.tindak_lanjut) + '</textarea></div>';
  }
  Router.daftar('jurnal', {
    judul: 'Jurnal Kegiatan', kerangka: 'tabel',
    muat: function () { return [['jurnal.list', jPay(HST.jurnal || {})]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st, me = Sesi.me, adm = me.peran === 'Admin';
      return Q('jurnal.list', jPay(st)).then(function (rows) {
        if (ctx.basi()) return;
        var grup = {}, tgl = []; rows.forEach(function (j) { var k = String(j.tanggal).slice(0, 10); if (!grup[k]) { grup[k] = []; tgl.push(k); } grup[k].push(j); });
        ctx.el.innerHTML = '<div class="pagehead"><div><h1>Jurnal Kegiatan Belajar</h1><p>Catatan pelaksanaan KBM, kehadiran generus, kendala lapangan, dan tindak lanjut per pertemuan.</p></div><button class="btn pri" data-a="tulis">' + ik('plus', 'sm') + ' Tulis Jurnal</button></div>' +
          '<div class="card filterbar" style="padding:16px 24px;margin-top:0"><div class="f"><label>Kelompok</label><select class="inp" data-f="kelompok">' + opsi(S.kelompok, st.kelompok, 'Semua Kelompok') + '</select></div><div class="f"><label>Status Jurnal</label><select class="inp" data-f="status">' + opsi(['Tersimpan', 'Dikoreksi'], st.status, 'Semua Status') + '</select></div>' +
          '<div class="f"><label>Rentang Waktu</label><select class="inp" data-f="hari">' + opsi([{ v: 7, l: '7 Hari Terakhir' }, { v: 30, l: '30 Hari Terakhir' }, { v: 90, l: '90 Hari Terakhir' }, { v: 0, l: 'Semua' }], st.hari === undefined ? 30 : st.hari) + '</select></div><div class="f" style="flex:none"><button class="btn" data-a="xls" style="width:100%">' + ik('download', 'sm') + ' Ekspor Rekap</button></div></div>' +
          (rows.length ? tgl.map(function (k) {
            return '<div class="datepill"><span class="p">' + ik('calendar', 'sm') + tglPanjang(k) + '</span><hr><span class="muted" style="font-size:12px">' + grup[k].length + ' Jurnal</span></div><div class="tl">' + grup[k].map(function (j) {
              var kor = j.status === 'Dikoreksi', milik = j.guru_email === me.email;
              return '<div class="dot ' + (kor ? 'g' : '') + '"></div><article class="card jcard"><div class="row sb wrap" style="align-items:flex-start"><div><div class="row wrap"><h3>' + esc(j.topik) + '</h3>' + badgeStatus(j.status) + '</div><div class="jmeta"><span>' + ik('users', 'sm') + esc(j.jenjang) + ' • ' + esc(j.kelompok) + '</span><span>' + ik('user', 'sm') + esc(j.guru_nama) + '</span>' + (j.jam_mulai ? '<span>' + ik('clock', 'sm') + esc(j.jam_mulai) + (j.jam_selesai ? ' – ' + esc(j.jam_selesai) : '') + ' WIB</span>' : '') + '</div></div>' + (j.total ? badge(ik('checkc', 'sm').replace(/<[^>]+>/g, '') + j.hadir + '/' + j.total + ' Hadir', 'ok') : '') + '</div>' +
                '<hr style="border:0;border-top:1px solid var(--bd);margin:14px 0"><div class="muted" style="font-size:12px">Ringkasan Kegiatan</div><p style="margin-top:4px;line-height:24px">' + esc(j.ringkasan) + '</p>' +
                (j.kendala || j.tindak_lanjut ? '<div class="jgrid"><div class="jbox"><small>Kendala</small>' + esc(j.kendala || '–') + '</div><div class="jbox"><small>Tindak Lanjut</small>' + esc(j.tindak_lanjut || '–') + '</div></div>' : '') +
                (j.koreksi ? '<div class="kor">' + ik('info') + '<div><b>Catatan Koreksi ' + esc(j.koreksi_oleh || 'Admin PPG') + '</b><div>' + esc(j.koreksi) + '</div></div></div>' : '') +
                '<div class="row mt16 noprint">' + (adm ? '<button class="btn sm" data-a="koreksi" data-id="' + esc(j.id) + '">' + ik('edit', 'sm') + ' ' + (j.koreksi ? 'Ubah' : 'Beri') + ' Koreksi</button>' : '') + (kor && milik ? '<button class="btn sm pri" data-a="perbaiki" data-id="' + esc(j.id) + '">' + ik('edit', 'sm') + ' Perbaiki Jurnal</button>' : '') + '</div></article>';
            }).join('') + '</div>';
          }).join('') : '<div class="card mt16">' + kosong('journal', 'Belum ada jurnal pada rentang ini', 'Tekan "Tulis Jurnal" untuk mencatat kegiatan belajar.') + '</div>');
        ctx.on('change', '[data-f]', function (e, t) { st[t.dataset.f] = t.dataset.f === 'hari' ? Number(t.value) : t.value; ctx.muatUlang(); });
        var bukaForm = function (j) {
          UI.modal({ judul: j ? 'Perbaiki Jurnal' : 'Tulis Jurnal Kegiatan', lebar: 'lg', isi: (j && j.koreksi ? '<div class="kor" style="margin:0 0 16px">' + ik('info') + '<div><b>Catatan koreksi:</b> ' + esc(j.koreksi) + '</div></div>' : '') + formJurnal(j, S, me), tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Simpan Jurnal', kelas: 'pri', aksi: function (ov) {
            var v = UI.nilai(ov); if (j) v.id = j.id;
            return T('jurnal.simpan', v, { sesudah: [['jurnal.list', jPay(st)]] }).then(function () { UI.toast('Jurnal tersimpan.'); ctx.muatUlang(); Shell.titik(); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); return false; } throw er; });
          } }] });
        };
        ctx.aksi({
          tulis: function () { bukaForm(null); },
          perbaiki: function (e, t) { bukaForm(rows.filter(function (j) { return j.id === t.dataset.id; })[0]); },
          koreksi: function (e, t) {
            var j = rows.filter(function (x) { return x.id === t.dataset.id; })[0];
            UI.modal({ judul: 'Catatan Koreksi Jurnal', lebar: 'sm', isi: '<p class="muted" style="margin-bottom:12px">' + esc(j.topik) + ' — ' + esc(j.guru_nama) + '</p><div class="field"><label class="lb">Catatan koreksi <span class="req">*</span></label><textarea class="inp" name="koreksi" rows="4" maxlength="500">' + esc(j.koreksi) + '</textarea></div><p class="muted" style="font-size:12px">Jurnal tidak diubah oleh Admin. Guru akan diminta memperbaikinya sendiri.</p>', tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Kirim Koreksi', kelas: 'pri', aksi: function (ov) { return T('jurnal.koreksi', { id: j.id, koreksi: UI.nilai(ov).koreksi }, { sesudah: [['jurnal.list', jPay(st)]] }).then(function () { UI.toast('Koreksi dikirim ke guru.'); ctx.muatUlang(); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); return false; } throw er; }); } }] });
          },
          xls: function () { unduhCSV('rekap-jurnal', [['Tanggal', 'Kelompok', 'Jenjang', 'Guru', 'Topik', 'Ringkasan', 'Hadir', 'Total', 'Kendala', 'Tindak Lanjut', 'Status', 'Koreksi']].concat(rows.map(function (j) { return [j.tanggal, j.kelompok, j.jenjang, j.guru_nama, j.topik, j.ringkasan, j.hadir, j.total, j.kendala, j.tindak_lanjut, j.status, j.koreksi]; }))); }
        });
      });
    }
  });

  /* ===================== RAPORT ===================== */
  function rPay(st) { var p = {}; if (st.periode) p.periode = st.periode; if (st.jenjang) p.jenjang = st.jenjang; if (st.status) p.status = st.status; return p; }
  function dokRaport(r, hanyaDok) {
    var kelas = hanyaDok ? '' : '';
    return '<div class="a4"><div class="bis" lang="ar">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div><h2>Laporan Capaian Hasil Belajar Generus</h2><div class="sub">Portal ' + esc(r.instansi) + ' • Kalimantan Barat</div>' +
      '<div class="info"><div><small>Nama Generus</small><b>' + esc(r.generus.nama) + '</b></div><div><small>Periode</small><b>' + esc(r.periode) + '</b></div><div><small>Jenjang</small><b>' + esc(r.generus.jenjang) + '</b></div><div><small>Kelompok</small><b>' + esc(r.generus.kelompok) + '</b></div></div>' +
      '<b style="font-size:13px">Ringkasan Nilai Capaian</b><table><thead><tr><th>Aspek Penilaian</th><th class="n">Nilai</th><th class="n">Predikat</th></tr></thead><tbody>' +
      (r.aspek.length ? r.aspek.map(function (a) { return '<tr><td>' + esc(a.aspek) + '</td><td class="n">' + a.nilai + '</td><td class="n"><b>' + esc(a.predikat) + '</b></td></tr>'; }).join('') + '<tr><td><b>Rata-rata</b></td><td class="n"><b>' + angkaID(r.rata, 1) + '</b></td><td class="n"><b>' + esc(r.predikat) + '</b></td></tr>' : '<tr><td colspan="3" style="text-align:center;color:#777">Belum ada nilai pada periode ini.</td></tr>') + '</tbody></table>' +
      '<div class="cat"><b>Catatan Wali Kelas / Guru Generus</b><div style="margin-top:4px;color:#444;white-space:pre-wrap">' + esc(r.catatan || '–') + '</div></div>' +
      '<div class="ttd"><div>Mengetahui,<div class="sp"></div><b>Orang Tua / Wali</b></div><div style="text-align:right">Ketapang, ' + tglPendek(r.tanggal) + '<div class="sp"></div><b>Wali Kelas Generus</b></div></div></div>';
  }
  Router.daftar('raport', {
    judul: 'Raport', kerangka: 'tabel',
    muat: function () { return [['raport.list', rPay(HST.raport || {})]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st; if (st.periode === undefined) st.periode = S.periodeAktif;
      return Q('raport.list', rPay(st)).then(function (L) {
        if (ctx.basi()) return;
        var rows = L.rows, pilih = st.pilih && rows.some(function (r) { return r.id_generus === st.pilih; }) ? st.pilih : '';
        var pdok = pilih ? Q('raport.get', { id_generus: pilih, periode: st.periode }) : Promise.resolve(null);
        return pdok.then(function (R) {
          if (ctx.basi()) return;
          ctx.el.innerHTML = '<div class="card" style="margin-bottom:20px"><div class="row sb wrap" style="gap:20px;align-items:flex-end"><div style="max-width:420px"><h1 style="font-size:26px;line-height:34px;font-weight:700">Raport Capaian Generus</h1><p class="muted mt8">Kelola, pratinjau, dan unduh dokumen raport semesteran ' + (Sesi.me.peran === 'Admin' ? 'seluruh generus Daerah Ketapang' : 'generus kelompok binaan Anda') + '.</p></div>' +
            '<div class="filterbar" style="margin:0;flex:1;min-width:280px"><div class="f"><label>Periode</label><select class="inp" data-f="periode">' + opsi(S.periode, st.periode) + '</select></div><div class="f"><label>Jenjang</label><select class="inp" data-f="jenjang">' + opsi(S.jenjang, st.jenjang, 'Semua Jenjang') + '</select></div><div class="f"><label>Status</label><select class="inp" data-f="status">' + opsi(['Aktif', 'Draft'], st.status, 'Semua Status') + '</select></div></div></div></div>' +
            '<div class="rpgrid"><div><div class="row sb muted" style="margin-bottom:10px"><span>Menampilkan <b style="color:var(--tx)">' + rows.length + '</b> raport generus</span><span style="font-size:12px">Klik Pratinjau untuk melihat detail A4</span></div>' +
            (rows.length ? '<div class="rcards">' + rows.slice(0, 40).map(function (r) {
              return '<div class="card rc ' + (r.id_generus === pilih ? 'on' : '') + '"><div class="row sb" style="align-items:flex-start"><div><b style="font-size:16px">' + esc(r.nama) + '</b><div class="muted" style="font-size:12px;margin-top:2px">' + esc(r.jenjang) + ' • ' + esc(r.kelompok) + '</div></div>' + badgeStatus(r.status) + '</div><div class="sum"><span class="muted">' + esc(L.periode.replace('Semester ', 'Sem. ')) + '</span><span>Rata-rata: <b>' + (r.rata === null ? '–' : angkaID(r.rata, 1)) + '</b></span></div><div class="row mt8"><button class="btn sm grow" data-a="lihat" data-id="' + esc(r.id_generus) + '">' + ik('eye', 'sm') + ' Pratinjau</button><button class="btn sm pri grow" data-a="pdf" data-id="' + esc(r.id_generus) + '">' + ik('download', 'sm') + ' Unduh PDF</button></div></div>';
            }).join('') + '</div>' + (rows.length > 40 ? '<p class="muted mt16">Menampilkan 40 pertama. Persempit dengan filter jenjang atau status.</p>' : '') : '<div class="card">' + kosong('report', 'Tidak ada generus', 'Ubah filter, atau tambahkan generus aktif terlebih dahulu.') + '</div>') + '</div>' +
            '<aside class="card p16" style="position:sticky;top:80px"><div class="row sb" style="margin-bottom:12px"><b class="row">' + ik('report') + ' Pratinjau Dokumen Raport</b><span class="muted" style="font-size:11px;letter-spacing:.05em">FORMAT A4</span></div>' +
            (R ? dokRaport(R) + '<div class="mt16 noprint"><label class="lb">Catatan wali kelas / guru</label><textarea class="inp" id="rpCat" rows="3" maxlength="800" placeholder="Tulis catatan perkembangan generus…">' + esc(R.catatan) + '</textarea><div class="row mt8 wrap"><button class="btn sm" data-a="simpanCat" data-s="Draft">Simpan Draft</button><button class="btn sm pri" data-a="simpanCat" data-s="Aktif">' + ik('checkc', 'sm') + ' Simpan &amp; Aktifkan</button><button class="btn sm" data-a="cetak">' + ik('printer', 'sm') + ' Cetak / PDF</button></div></div>' : kosong('eye', 'Belum ada yang dipilih', 'Tekan Pratinjau pada salah satu kartu raport.')) + '</aside></div>';
          ctx.on('change', '[data-f]', function (e, t) { st[t.dataset.f] = t.value; st.pilih = ''; ctx.muatUlang(); });
          var buka = function (id) { st.pilih = id; Router.tampilkan(true); if (window.innerWidth < 1180) setTimeout(function () { var a = $('aside.card', ctx.el); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); };
          ctx.aksi({
            lihat: function (e, t) { buka(t.dataset.id); },
            pdf: function (e, t) { UI.tulis(t, function () { return Q('raport.get', { id_generus: t.dataset.id, periode: st.periode }); }).then(function (r) { cetakDokumen('Raport ' + r.generus.nama, dokRaport(r, true)); }, UI.galat); },
            cetak: function () { cetakDokumen('Raport ' + R.generus.nama, dokRaport(R, true)); },
            simpanCat: function (e, t) {
              UI.tulis(t, function () { return T('raport.simpan', { id_generus: pilih, periode: st.periode, catatan: $('#rpCat', ctx.el).value, status: t.dataset.s }, { sesudah: [['raport.list', rPay(st)], ['raport.get', { id_generus: pilih, periode: st.periode }]] }); }).then(function () { UI.toast(t.dataset.s === 'Aktif' ? 'Raport diaktifkan.' : 'Draft raport tersimpan.'); Router.tampilkan(true); }, UI.galat);
            }
          });
          if (st.pilih && !pilih) st.pilih = '';
        });
      });
    }
  });
})();
