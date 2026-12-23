/* Halaman FGD (Forum Grup Diskusi) dan Sarana Prasarana (rekap daerah). v1.1 */
'use strict';
(function () {
  function waktu(w) { var s = String(w || ''); return tglPendek(s.slice(0, 10)) + (s.length > 10 ? ', ' + s.slice(11, 16) : ''); }
  var KELAS_STATUS = { 'Terbuka': 'wn', 'Ada Solusi': 'ok', 'Selesai': 'dr' };

  /* ===================== FGD ===================== */
  function formTopik(t, S, adm) {
    t = t || {}; var kel = S.kelompok.slice(); if (adm) kel.push('Umum');
    return '<div class="note info" style="margin-bottom:14px"><div>' + ik('info') + '</div><div style="font-size:13px">Tulis <b>inisial</b> (mis. A.F.), jangan nama lengkap atau data pribadi generus. Pilih <b>Kelompok</b> bila topik bersifat sensitif.</div></div>' +
      '<div class="field"><label class="lb">Judul permasalahan <span class="req">*</span></label><input class="inp" name="judul" maxlength="120" value="' + esc(t.judul) + '" placeholder="Mis. Generus sering terlambat dan kurang bersemangat"></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Kategori <span class="req">*</span></label><select class="inp" name="kategori">' + opsi(S.fgdKategori, t.kategori) + '</select></div><div class="field"><label class="lb">Jenjang terkait</label><select class="inp" name="jenjang">' + opsi(['Semua'].concat(S.jenjang), t.jenjang || 'Semua') + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Kelompok asal <span class="req">*</span></label><select class="inp" name="kelompok">' + opsi(kel.map(function (k) { return { v: k, l: k === 'Umum' ? 'Umum (tingkat daerah)' : k }; }), t.kelompok || (kel[0] || ''), 'Pilih kelompok…') + '</select></div>' +
      '<div class="field"><label class="lb">Siapa yang dapat melihat</label><select class="inp" name="lingkup">' + opsi([{ v: 'Daerah', l: 'Semua guru & Admin (daerah)' }, { v: 'Kelompok', l: 'Kelompok saya & Admin saja' }], t.lingkup || 'Daerah') + '</select></div></div>' +
      '<div class="field"><label class="lb">Uraian masalah <span class="req">*</span></label><textarea class="inp" name="deskripsi" rows="6" maxlength="2000" placeholder="Apa yang terjadi, sejak kapan, dan apa yang sudah dicoba?">' + esc(t.deskripsi) + '</textarea></div>';
  }
  Router.daftar('fgd', {
    judul: 'Forum Diskusi (FGD)', kerangka: 'tabel',
    muat: function () { var st = HST.fgd || {}, o = [['fgd.list', {}]]; if (st.pilih) o.push(['fgd.thread', { id: st.pilih }]); return o; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st, me = Sesi.me, adm = me.peran === 'Admin'; if (st.q === undefined) { st.q = ''; st.f = 'semua'; st.kat = ''; st.pilih = ''; }
      return Q('fgd.list', {}).then(function (semua) {
        if (!semua.some(function (t) { return t.id === st.pilih; })) st.pilih = '';
        return (st.pilih ? Q('fgd.thread', { id: st.pilih }) : Promise.resolve(null)).then(function (th) {
          if (ctx.basi()) return;
          var hit = function (s) { return semua.filter(function (t) { return t.status === s; }).length; }, T = th && th.topik, B = th ? th.balasan : [];
          var bolehKelola = T && (adm || T.penulis_email === me.email);
          ctx.el.innerHTML = '<div class="pagehead"><div><h1>Forum Grup Diskusi (FGD)</h1><p>Ruang bersama guru dan pengurus untuk membahas permasalahan generus dan menemukan solusinya.</p></div><button class="btn pri" data-a="baru">' + ik('plus', 'sm') + ' Topik Baru</button></div>' +
            '<div class="card p0 split ' + (st.pilih ? 'dlm' : '') + '"><div class="lst"><div style="padding:16px"><div class="search">' + ik('search') + '<input class="inp" id="qFgd" value="' + esc(st.q) + '" placeholder="Cari topik…" aria-label="Cari topik"></div>' +
            '<div class="row wrap mt8">' + [['semua', 'Semua (' + semua.length + ')'], ['Terbuka', 'Terbuka (' + hit('Terbuka') + ')'], ['Ada Solusi', 'Ada Solusi (' + hit('Ada Solusi') + ')'], ['Selesai', 'Selesai (' + hit('Selesai') + ')']].map(function (c) { return '<button class="chip ' + (st.f === c[0] ? 'on' : '') + '" data-a="fil" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
            '<select class="inp mt8" data-k="kat" aria-label="Kategori">' + opsi(S.fgdKategori, st.kat, 'Semua kategori') + '</select></div><div id="dFgd" style="overflow-y:auto;max-height:560px;flex:1"></div></div>' +
            '<div class="chatv">' + (T ? '<div class="hd" style="align-items:flex-start"><button class="btn gh ic sm" data-a="kembali" aria-label="Kembali" style="display:' + (window.innerWidth < 1024 ? 'inline-flex' : 'none') + '">' + ik('left') + '</button><div class="grow"><div class="row wrap"><b style="font-size:17px;line-height:24px">' + esc(T.judul) + '</b></div>' +
              '<div class="row wrap mt8">' + badge(T.status, KELAS_STATUS[T.status]) + badge(T.kategori, 'pri') + (T.jenjang !== 'Semua' ? badge(T.jenjang, 'dr') : '') + (T.lingkup === 'Kelompok' ? '<span class="badge b-wn">' + ik('lock', 'sm') + ' Kelompok</span>' : '') + '</div>' +
              '<div class="muted sm mt8">Diajukan ' + esc(T.penulis_nama) + ' • ' + esc(T.kelompok === 'Umum' ? 'Tingkat daerah' : T.kelompok) + ' • ' + waktu(T.dibuat) + '</div></div></div>' +
              '<div class="msgs" id="msgs" style="max-height:540px;gap:14px"><div class="fgdesc">' + esc(T.deskripsi) + '</div>' +
              (T.status === 'Selesai' ? '<div class="fgdhasil"><b>' + ik('checkc', 'sm') + ' Diskusi ditutup.</b><div style="margin-top:4px;white-space:pre-wrap">' + esc(T.hasil || 'Tidak ada ringkasan hasil.') + '</div></div>' : '') +
              '<div class="row sb muted sm"><b>' + B.length + ' tanggapan</b><span class="row" style="gap:6px">' + (bolehKelola ? (T.status === 'Selesai' ? '<button class="btn sm" data-a="buka">Buka kembali</button>' : '<button class="btn sm" data-a="tutup">' + ik('check', 'sm') + ' Tutup diskusi</button>') + '<button class="btn sm" data-a="ubah">' + ik('edit', 'sm') + ' Ubah topik</button>' : '') + (adm ? '<button class="btn sm gh" style="color:#b91c1c" data-a="hapusT">' + ik('trash', 'sm') + '</button>' : '') + '</span></div>' +
              (B.length ? B.map(function (b) {
                return '<div class="fgdr ' + (b.ditandai === '1' ? 'sol' : '') + '">' + avatar(b.penulis_nama) + '<div class="grow"><div class="row wrap" style="gap:6px"><b>' + esc(b.penulis_nama) + '</b><span class="muted sm">' + esc(b.peran === 'Admin' ? 'Admin PPG' : b.kelompok) + ' • ' + waktu(b.dibuat) + '</span>' + badge(b.jenis === 'Solusi' ? 'Usulan solusi' : 'Tanggapan', b.jenis === 'Solusi' ? 'ok' : 'dr') + (b.ditandai === '1' ? '<span class="badge b-ok">' + ik('checkc', 'sm') + ' Solusi terpilih</span>' : '') + '</div><div class="isi">' + esc(b.isi) + '</div>' +
                  ((bolehKelola || adm) ? '<div class="row mt8" style="gap:6px">' + (bolehKelola ? '<button class="btn sm" data-a="sol" data-id="' + esc(b.id) + '" data-v="' + (b.ditandai === '1' ? '' : '1') + '">' + (b.ditandai === '1' ? 'Batalkan tanda solusi' : ik('checkc', 'sm') + ' Tandai sebagai solusi') + '</button>' : '') + (adm ? '<button class="btn sm gh" style="color:#b91c1c" data-a="hapusB" data-id="' + esc(b.id) + '" aria-label="Hapus tanggapan">' + ik('trash', 'sm') + '</button>' : '') + '</div>' : '') + '</div></div>';
              }).join('') : '<div class="empty" style="padding:24px 8px">' + ik('chat') + '<b>Belum ada tanggapan</b>Jadilah yang pertama memberi masukan atau usulan solusi.</div>') + '</div>' +
              (T.status === 'Selesai' ? '<div class="comp muted" style="font-size:13px">Diskusi sudah ditutup. Buka kembali untuk menambah tanggapan.</div>' : '<div class="comp"><select class="inp" id="jns" style="width:auto" aria-label="Jenis"><option value="Tanggapan">Tanggapan</option><option value="Solusi">Usulan solusi</option></select><textarea class="inp grow" id="isiBalas" rows="2" maxlength="1500" placeholder="Tulis tanggapan atau usulan solusi…" style="min-height:44px"></textarea><button class="btn pri" data-a="kirim">Kirim ' + ik('send', 'sm') + '</button></div>')
              : '<div style="display:grid;place-items:center;height:100%;min-height:380px">' + kosong('lightbulb', 'Pilih atau buat topik', 'Bahas permasalahan generus bersama dan catat solusi yang berhasil.') + '</div>') + '</div></div>';
          var gambar = function () {
            var q = st.q.toLowerCase(), L = semua.filter(function (t) { return (st.f === 'semua' || t.status === st.f) && (!st.kat || t.kategori === st.kat) && (!q || (t.judul + ' ' + t.ringkas + ' ' + t.penulis_nama).toLowerCase().indexOf(q) >= 0); });
            $('#dFgd', ctx.el).innerHTML = L.length ? L.map(function (t) {
              return '<button class="thr fg ' + (t.id === st.pilih ? 'on' : '') + '" data-a="pilih" data-id="' + esc(t.id) + '"><div class="grow"><span class="t">' + esc(t.judul) + '</span><small>' + esc(t.kategori) + ' • ' + esc(t.kelompok === 'Umum' ? 'Daerah' : t.kelompok) + ' • ' + waktu(t.aktivitas) + '</small><div class="row wrap mt4" style="gap:6px">' + badge(t.status, KELAS_STATUS[t.status]) + '<span class="muted sm row" style="gap:4px">' + ik('chat', 'sm') + t.n + '</span>' + (t.lingkup === 'Kelompok' ? '<span class="muted sm row" style="gap:4px">' + ik('lock', 'sm') + 'Kelompok</span>' : '') + '</div></div></button>';
            }).join('') : kosong('lightbulb', semua.length ? 'Tidak ada hasil' : 'Belum ada topik', semua.length ? 'Ubah kata kunci atau filter.' : 'Tekan "Topik Baru" untuk memulai diskusi pertama.');
          };
          gambar();
          ctx.on('input', '#qFgd', debounce(function (e, t) { st.q = t.value; gambar(); }, 120));
          ctx.on('change', 'select[data-k]', function (e, t) { st[t.dataset.k] = t.value; gambar(); });
          var sesudah = function () { var o = [['fgd.list', {}]]; if (st.pilih) o.push(['fgd.thread', { id: st.pilih }]); return o; };
          var formulir = function (t) {
            UI.modal({ judul: t ? 'Ubah Topik' : 'Topik Diskusi Baru', lebar: 'lg', isi: formTopik(t, S, adm), tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: t ? 'Simpan' : 'Terbitkan Topik', kelas: 'pri', aksi: function (ov) {
              var v = UI.nilai(ov); if (t) v.id = t.id;
              return T_('fgd.simpan', v, t ? sesudah() : [['fgd.list', {}]]).then(function (r) { UI.toast(t ? 'Topik diperbarui.' : 'Topik diterbitkan.'); if (!t) st.pilih = r.id; Router.tampilkan(true); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); return false; } throw er; });
            } }] });
          };
          function T_(a, p, s) { return window.T(a, p, { sesudah: s }); }
          ctx.aksi({
            baru: function () { formulir(null); }, ubah: function () { formulir(T); },
            fil: function (e, t) { st.f = t.dataset.f; Router.tampilkan(true); },
            pilih: function (e, t) { st.pilih = t.dataset.id; Router.tampilkan(true); }, kembali: function () { st.pilih = ''; Router.tampilkan(true); },
            kirim: function (e, t) {
              var isi = $('#isiBalas', ctx.el).value.trim(); if (!isi) { UI.toast('Tulis tanggapan terlebih dahulu.', 'err'); return; }
              UI.tulis(t, function () { return T_('fgd.balas', { id_topik: st.pilih, isi: isi, jenis: $('#jns', ctx.el).value }, sesudah()); }).then(function () { st.bawah = true; Router.tampilkan(true); }, UI.galat);
            },
            sol: function (e, t) { UI.tulis(t, function () { return T_('fgd.solusi', { id_balasan: t.dataset.id, ditandai: !!t.dataset.v }, sesudah()); }).then(function () { UI.toast(t.dataset.v ? 'Ditandai sebagai solusi.' : 'Tanda solusi dibatalkan.'); Router.tampilkan(true); }, UI.galat); },
            tutup: function () { UI.modal({ judul: 'Tutup Diskusi', lebar: 'sm', isi: '<p class="muted" style="margin-bottom:12px">Tulis ringkasan hasil atau tindak lanjut yang disepakati (opsional).</p><div class="field"><textarea class="inp" name="hasil" rows="4" maxlength="800" placeholder="Mis. Dilakukan kunjungan rumah; wali sepakat mengantar tepat waktu."></textarea></div>', tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Tutup Diskusi', kelas: 'pri', aksi: function (ov) { return T_('fgd.tutup', { id: st.pilih, hasil: UI.nilai(ov).hasil }, sesudah()).then(function () { UI.toast('Diskusi ditutup.'); Router.tampilkan(true); }); } }] }); },
            buka: function (e, t) { UI.tulis(t, function () { return T_('fgd.buka', { id: st.pilih }, sesudah()); }).then(function () { UI.toast('Diskusi dibuka kembali.'); Router.tampilkan(true); }, UI.galat); },
            hapusT: function () { UI.konfirmasi('Hapus topik?', 'Topik dan seluruh tanggapannya akan dihapus permanen.', 'Hapus', function () { var id = st.pilih; st.pilih = ''; return T_('fgd.hapus', { id: id, jenis: 'topik' }, [['fgd.list', {}]]).then(function () { UI.toast('Topik dihapus.'); Router.tampilkan(true); }); }, true); },
            hapusB: function (e, t) { UI.konfirmasi('Hapus tanggapan?', 'Tanggapan ini akan dihapus permanen.', 'Hapus', function () { return T_('fgd.hapus', { id: t.dataset.id, jenis: 'balasan' }, sesudah()).then(function () { UI.toast('Tanggapan dihapus.'); Router.tampilkan(true); }); }, true); }
          });
          ctx.nanti(function () { var m = $('#msgs', ctx.el); if (m) m.scrollTop = st.bawah ? m.scrollHeight : 0; st.bawah = false; });
        });
      });
    }
  });

  /* ===================== SARPRAS ===================== */
  var PRIO = { Tinggi: 0, Sedang: 1, Rendah: 2 }, PRIO_K = { Tinggi: 'er', Sedang: 'wn', Rendah: 'dr' };
  function agr(rows) { var o = { jenis: rows.length, unit: 0, baik: 0, rr: 0, rb: 0, butuh: 0, tinggi: 0 }; rows.forEach(function (r) { o.unit += +r.jumlah || 0; o.baik += +r.baik || 0; o.rr += +r.rusak_ringan || 0; o.rb += +r.rusak_berat || 0; o.butuh += +r.butuh || 0; if (+r.butuh > 0 && r.prioritas === 'Tinggi') o.tinggi++; }); return o; }
  function bar(a) { var t = a.unit || 1; return '<div class="sbar" title="Baik ' + a.baik + ' • Rusak ringan ' + a.rr + ' • Rusak berat ' + a.rb + '">' + (a.unit ? '<i class="b" style="width:' + a.baik / t * 100 + '%"></i><i class="r" style="width:' + a.rr / t * 100 + '%"></i><i class="x" style="width:' + a.rb / t * 100 + '%"></i>' : '') + '</div>'; }
  function pct(a) { return a.unit ? Math.round(a.baik / a.unit * 100) + '%' : '–'; }
  function formSarpras(r, S, kelDef) {
    r = r || {};
    return '<div class="grid2"><div class="field"><label class="lb">Kelompok <span class="req">*</span></label><select class="inp" name="kelompok">' + opsi(S.kelompok, r.kelompok || kelDef, 'Pilih kelompok…') + '</select></div><div class="field"><label class="lb">Kategori <span class="req">*</span></label><select class="inp" name="kategori">' + opsi(S.sarprasKategori, r.kategori) + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Nama barang / fasilitas <span class="req">*</span></label><input class="inp" name="nama" maxlength="100" value="' + esc(r.nama) + '" placeholder="Mis. Papan tulis"></div><div class="field"><label class="lb">Satuan</label><input class="inp" name="satuan" maxlength="20" value="' + esc(r.satuan || 'buah') + '"></div></div>' +
      '<div class="grid3"><div class="field"><label class="lb">Kondisi baik</label><input class="inp" type="number" inputmode="numeric" min="0" name="baik" value="' + esc(r.baik === undefined ? 0 : r.baik) + '"></div><div class="field"><label class="lb">Rusak ringan</label><input class="inp" type="number" inputmode="numeric" min="0" name="rusak_ringan" value="' + esc(r.rusak_ringan === undefined ? 0 : r.rusak_ringan) + '"></div><div class="field"><label class="lb">Rusak berat</label><input class="inp" type="number" inputmode="numeric" min="0" name="rusak_berat" value="' + esc(r.rusak_berat === undefined ? 0 : r.rusak_berat) + '"></div></div>' +
      '<div class="muted sm" style="margin:-6px 0 14px">Jumlah seluruhnya: <b id="jmlTot" style="color:var(--tx)">' + ((+r.jumlah) || 0) + '</b> (dihitung otomatis)</div>' +
      '<div class="grid3"><div class="field"><label class="lb">Perlu tambahan</label><input class="inp" type="number" inputmode="numeric" min="0" name="butuh" value="' + esc(r.butuh || 0) + '"></div><div class="field"><label class="lb">Prioritas</label><select class="inp" name="prioritas">' + opsi(['Tinggi', 'Sedang', 'Rendah'], r.prioritas || 'Sedang') + '</select></div><div class="field"><label class="lb">Tahun perolehan</label><input class="inp" name="tahun" inputmode="numeric" maxlength="4" value="' + esc(r.tahun) + '" placeholder="2021"></div></div>' +
      '<div class="grid2"><div class="field"><label class="lb">Kepemilikan</label><select class="inp" name="kepemilikan">' + opsi(S.sarprasKepemilikan, r.kepemilikan || 'Milik kelompok') + '</select></div><div class="field"><label class="lb">Keterangan</label><input class="inp" name="keterangan" maxlength="200" value="' + esc(r.keterangan) + '"></div></div>';
  }
  function dokSarpras(rows, S) {
    var th = 'border:1px solid #ccc;padding:6px 8px;background:#f3f5f4;text-align:left', td = 'border:1px solid #ccc;padding:6px 8px', kel = {};
    rows.forEach(function (r) { (kel[r.kelompok] = kel[r.kelompok] || []).push(r); });
    var tot = agr(rows);
    return '<div class="doc"><h1>Rekap Sarana & Prasarana</h1><p class="muted">PPG Daerah Ketapang • dicetak ' + tglPendek(hariIniStr()) + '</p><table style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr>' + ['Kelompok', 'Jenis', 'Unit', 'Baik', 'R. Ringan', 'R. Berat', '% Baik', 'Perlu Tambah'].map(function (h) { return '<th style="' + th + '">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      Object.keys(kel).sort().map(function (k) { var a = agr(kel[k]); return '<tr>' + [k, a.jenis, a.unit, a.baik, a.rr, a.rb, pct(a), a.butuh].map(function (c) { return '<td style="' + td + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '<tr>' + ['TOTAL', tot.jenis, tot.unit, tot.baik, tot.rr, tot.rb, pct(tot), tot.butuh].map(function (c) { return '<td style="' + td + ';font-weight:700">' + esc(c) + '</td>'; }).join('') + '</tr></tbody></table>' +
      '<h3 style="margin-top:22px">Kebutuhan Pengadaan (urut prioritas)</h3><table style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr>' + ['Kelompok', 'Barang', 'Perlu Tambah', 'Prioritas', 'Keterangan'].map(function (h) { return '<th style="' + th + '">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.filter(function (r) { return +r.butuh > 0; }).sort(function (a, b) { return PRIO[a.prioritas] - PRIO[b.prioritas] || b.butuh - a.butuh; }).map(function (r) { return '<tr>' + [r.kelompok, r.nama, r.butuh + ' ' + r.satuan, r.prioritas, r.keterangan].map(function (c) { return '<td style="' + td + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  Router.daftar('sarpras', {
    judul: 'Sarana Prasarana', kerangka: 'tabel',
    muat: function () { return [['sarpras.list', {}]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st, adm = Sesi.me.peran === 'Admin'; if (st.tab === undefined) { st.tab = 'rekap'; st.kelompok = ''; st.kategori = ''; st.kond = ''; st.q = ''; }
      return Q('sarpras.list', {}).then(function (semua) {
        if (ctx.basi()) return;
        var tot = agr(semua), kelList = S.kelompok, sesudah = [['sarpras.list', {}]];
        var saring = function () { var q = st.q.toLowerCase(); return semua.filter(function (r) { return (!st.kelompok || r.kelompok === st.kelompok) && (!st.kategori || r.kategori === st.kategori) && (st.kond !== 'rusak' || +r.rusak_ringan + +r.rusak_berat > 0) && (st.kond !== 'butuh' || +r.butuh > 0) && (!q || (r.nama + ' ' + r.keterangan).toLowerCase().indexOf(q) >= 0); }); };
        var kpi = [['package', 'i-m', angkaID(tot.jenis), 'Jenis Barang Tercatat'], ['list', 'i-b', angkaID(tot.unit), 'Total Unit'], ['checkc', 'i-g', pct(tot), 'Kondisi Baik'], ['alert', 'i-y', angkaID(tot.butuh), 'Perlu Pengadaan (unit) • ' + tot.tinggi + ' prioritas tinggi']];
        ctx.el.innerHTML = '<div class="pagehead"><div><h1>Sarana &amp; Prasarana</h1><p>' + (adm ? 'Rekap sarana prasarana seluruh kelompok se-daerah: jumlah, kondisi, dan kebutuhan pengadaan.' : 'Catat sarana prasarana kelompok binaan Anda: jumlah, kondisi, dan kebutuhan.') + '</p></div><div class="row wrap noprint"><button class="btn" data-a="standar">' + ik('list', 'sm') + ' Isi dari Daftar Standar</button><button class="btn" data-a="xls">' + ik('table', 'sm') + ' Excel</button><button class="btn" data-a="pdf">' + ik('report', 'sm') + ' Cetak Rekap</button><button class="btn pri" data-a="tambah">' + ik('plus', 'sm') + ' Tambah Sarpras</button></div></div>' +
          '<div class="grid4">' + kpi.map(function (k) { return '<div class="card kpi"><span class="ico ' + k[1] + '">' + ik(k[0], 'lg') + '</span><div><b>' + k[2] + '</b><span class="muted" style="font-size:12px;line-height:16px;display:block">' + k[3] + '</span></div></div>'; }).join('') + '</div>' +
          '<div class="row sb wrap mt24"><div class="seg"><button class="' + (st.tab === 'rekap' ? 'on' : '') + '" data-a="tab" data-t="rekap">' + ik('trend', 'sm') + ' Rekap</button><button class="' + (st.tab === 'daftar' ? 'on' : '') + '" data-a="tab" data-t="daftar">' + ik('table', 'sm') + ' Daftar Inventaris</button></div><div class="legend"><span><i class="lg-a"></i>Baik</span><span><i class="lg-b"></i>Rusak ringan</span><span><i style="background:#dc2626"></i>Rusak berat</span></div></div><div class="mt16" id="isiSp"></div>';
        var rekap = function () {
          var per = kelList.map(function (k) { return { k: k, a: agr(semua.filter(function (r) { return r.kelompok === k; })) }; });
          var kat = S.sarprasKategori.map(function (k) { return { k: k, a: agr(semua.filter(function (r) { return r.kategori === k; })) }; }).filter(function (x) { return x.a.jenis; });
          var prio = semua.filter(function (r) { return +r.butuh > 0; }).sort(function (a, b) { return PRIO[a.prioritas] - PRIO[b.prioritas] || b.butuh - a.butuh; }).slice(0, 12);
          return '<div class="card p0"><div style="padding:18px 20px 6px"><h2>Rekap per Kelompok</h2><p class="muted sm mt4">Klik baris untuk melihat inventaris kelompok.</p></div><div class="tblwrap"><table class="tbl resp"><thead><tr><th>Kelompok</th><th class="num">Jenis</th><th class="num">Unit</th><th class="num">Baik</th><th class="num">R. Ringan</th><th class="num">R. Berat</th><th style="min-width:140px">Kondisi</th><th class="num">Perlu Tambah</th></tr></thead><tbody>' +
            per.map(function (x) { var a = x.a; return '<tr class="klik" data-a="lihatK" data-k="' + esc(x.k) + '"><td class="first"><b>' + esc(x.k) + '</b>' + (a.jenis ? '' : ' ' + badge('Belum diisi', 'wn')) + '</td><td data-l="Jenis" class="num">' + a.jenis + '</td><td data-l="Unit" class="num">' + a.unit + '</td><td data-l="Baik" class="num">' + a.baik + '</td><td data-l="R. Ringan" class="num">' + a.rr + '</td><td data-l="R. Berat" class="num">' + a.rb + '</td><td data-l="Kondisi">' + bar(a) + '<div class="muted sm mt4">' + pct(a) + ' baik</div></td><td data-l="Perlu Tambah" class="num">' + (a.butuh ? '<b>' + a.butuh + '</b>' : '–') + '</td></tr>'; }).join('') +
            '</tbody>' + (kelList.length > 1 ? '<tfoot><tr><td><b>Total</b></td><td class="num"><b>' + tot.jenis + '</b></td><td class="num"><b>' + tot.unit + '</b></td><td class="num"><b>' + tot.baik + '</b></td><td class="num"><b>' + tot.rr + '</b></td><td class="num"><b>' + tot.rb + '</b></td><td>' + bar(tot) + '</td><td class="num"><b>' + tot.butuh + '</b></td></tr></tfoot>' : '') + '</table></div></div>' +
            '<div class="cols" style="grid-template-columns:1fr 1fr"><div class="card p0"><div style="padding:18px 20px 6px"><h2>Rekap per Kategori</h2></div><div class="tblwrap"><table class="tbl resp"><thead><tr><th>Kategori</th><th class="num">Jenis</th><th class="num">Unit</th><th style="min-width:120px">Kondisi</th></tr></thead><tbody>' +
            (kat.length ? kat.map(function (x) { return '<tr><td class="first"><b>' + esc(x.k) + '</b></td><td data-l="Jenis" class="num">' + x.a.jenis + '</td><td data-l="Unit" class="num">' + x.a.unit + '</td><td data-l="Kondisi">' + bar(x.a) + '<div class="muted sm mt4">' + pct(x.a) + ' baik</div></td></tr>'; }).join('') : '<tr><td colspan="4">' + kosong('package', 'Belum ada data') + '</td></tr>') + '</tbody></table></div></div>' +
            '<div class="card p0"><div style="padding:18px 20px 6px"><h2>Prioritas Pengadaan</h2><p class="muted sm mt4">Barang yang perlu ditambah, urut prioritas.</p></div><div class="tblwrap"><table class="tbl resp"><thead><tr><th>Barang</th><th>Kelompok</th><th class="num">Tambah</th><th>Prioritas</th></tr></thead><tbody>' +
            (prio.length ? prio.map(function (r) { return '<tr><td class="first"><b>' + esc(r.nama) + '</b></td><td data-l="Kelompok" class="muted">' + esc(r.kelompok) + '</td><td data-l="Tambah" class="num nowrap">' + r.butuh + ' ' + esc(r.satuan) + '</td><td data-l="Prioritas">' + badge(r.prioritas, PRIO_K[r.prioritas]) + '</td></tr>'; }).join('') : '<tr><td colspan="4">' + kosong('checkc', 'Tidak ada kebutuhan tercatat') + '</td></tr>') + '</tbody></table></div></div></div>';
        };
        var daftar = function () {
          var rows = saring();
          return '<div class="card p16"><div class="row wrap"><div class="search">' + ik('search') + '<input class="inp" id="qSp" value="' + esc(st.q) + '" placeholder="Cari nama barang…" aria-label="Cari"></div><select class="inp" style="width:auto" data-f="kelompok">' + opsi(S.kelompok, st.kelompok, 'Semua Kelompok') + '</select><select class="inp" style="width:auto" data-f="kategori">' + opsi(S.sarprasKategori, st.kategori, 'Semua Kategori') + '</select><select class="inp" style="width:auto" data-f="kond">' + opsi([{ v: 'rusak', l: 'Ada yang rusak' }, { v: 'butuh', l: 'Perlu tambahan' }], st.kond, 'Semua Kondisi') + '</select></div></div>' +
            '<div class="card p0 mt16">' + (rows.length ? '<div class="tblwrap"><table class="tbl resp"><thead><tr><th>Barang</th><th>Kelompok</th><th class="num">Jumlah</th><th>Kondisi (baik / ringan / berat)</th><th class="num">Perlu Tambah</th><th>Kepemilikan</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
              return '<tr><td class="first"><b>' + esc(r.nama) + '</b><div class="muted sm">' + esc(r.kategori) + (r.tahun ? ' • ' + esc(r.tahun) : '') + '</div></td><td data-l="Kelompok" class="muted">' + esc(r.kelompok) + '</td><td data-l="Jumlah" class="num nowrap">' + r.jumlah + ' ' + esc(r.satuan) + '</td><td data-l="Kondisi"><span class="kond"><b class="b">' + r.baik + '</b><b class="r">' + r.rusak_ringan + '</b><b class="x">' + r.rusak_berat + '</b></span></td><td data-l="Perlu Tambah" class="num nowrap">' + (+r.butuh ? r.butuh + ' ' + badge(r.prioritas, PRIO_K[r.prioritas]) : '–') + '</td><td data-l="Milik" class="muted">' + esc(r.kepemilikan) + '</td><td class="right nowrap"><button class="btn gh ic sm" data-a="ubah" data-id="' + esc(r.id) + '" aria-label="Ubah">' + ik('edit', 'sm') + '</button><button class="btn gh ic sm" data-a="hapus" data-id="' + esc(r.id) + '" aria-label="Hapus">' + ik('trash', 'sm') + '</button></td></tr>';
            }).join('') + '</tbody></table></div>' : kosong('package', semua.length ? 'Tidak ada hasil' : 'Belum ada data sarpras', semua.length ? 'Ubah filter pencarian.' : 'Tekan "Isi dari Daftar Standar" untuk memulai dengan daftar barang umum.')) + '</div>';
        };
        var gambar = function () { $('#isiSp', ctx.el).innerHTML = st.tab === 'rekap' ? rekap() : daftar(); };
        gambar();
        ctx.on('change', 'select[data-f]', function (e, t) { st[t.dataset.f] = t.value; gambar(); });
        ctx.on('input', '#qSp', debounce(function (e, t) { st.q = t.value; gambar(); var i = $('#qSp', ctx.el); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 150));
        var form = function (r) {
          UI.modal({ judul: r ? 'Ubah Sarpras' : 'Tambah Sarpras', lebar: 'lg', isi: formSarpras(r, S, st.kelompok || (S.kelompok.length === 1 ? S.kelompok[0] : '')), buka: function (ov) {
            var hit = function () { var n = 0; ['baik', 'rusak_ringan', 'rusak_berat'].forEach(function (k) { n += Math.max(0, Number($('[name=' + k + ']', ov).value) || 0); }); $('#jmlTot', ov).textContent = n; }; ov.addEventListener('input', hit); },
            tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Simpan', kelas: 'pri', aksi: function (ov) { var v = UI.nilai(ov); if (r) v.id = r.id; return T('sarpras.simpan', v, { sesudah: sesudah }).then(function () { UI.toast('Data sarpras tersimpan.'); ctx.muatUlang(); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); return false; } throw er; }); } }] });
        };
        ctx.aksi({
          tab: function (e, t) { st.tab = t.dataset.t; Router.tampilkan(true); }, tambah: function () { form(null); },
          ubah: function (e, t) { form(semua.filter(function (r) { return r.id === t.dataset.id; })[0]); },
          hapus: function (e, t) { var r = semua.filter(function (x) { return x.id === t.dataset.id; })[0]; UI.konfirmasi('Hapus data sarpras?', '"' + r.nama + '" di ' + r.kelompok + ' akan dihapus.', 'Hapus', function () { return T('sarpras.hapus', { id: r.id }, { sesudah: sesudah }).then(function () { UI.toast('Data dihapus.'); ctx.muatUlang(); }); }, true); },
          lihatK: function (e, t) { st.kelompok = t.dataset.k; st.tab = 'daftar'; Router.tampilkan(true); },
          standar: function () {
            UI.modal({ judul: 'Isi dari Daftar Standar', lebar: 'sm', isi: '<p class="muted" style="margin-bottom:14px">Menambahkan ±22 barang umum (ruang, papan tulis, mushaf, sound system, dll.) dengan jumlah 0 agar tinggal Anda isi. Data yang sudah ada tidak diubah.</p><div class="field"><label class="lb">Kelompok <span class="req">*</span></label><select class="inp" name="kelompok">' + opsi(S.kelompok, st.kelompok || (S.kelompok.length === 1 ? S.kelompok[0] : ''), 'Pilih kelompok…') + '</select></div>', tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Tambahkan', kelas: 'pri', aksi: function (ov) { var k = UI.nilai(ov).kelompok; if (!k) { UI.salah(ov, { kelompok: 'Pilih kelompok.' }); return false; } return T('sarpras.standar', { kelompok: k }, { sesudah: sesudah }).then(function (r) { UI.toast(r.ditambah ? r.ditambah + ' barang ditambahkan. Silakan isi jumlahnya.' : 'Semua barang standar sudah ada.', r.ditambah ? 'ok' : 'info'); st.kelompok = k; st.tab = 'daftar'; ctx.muatUlang(); }); } }] });
          },
          pdf: function () { cetakDokumen('Rekap Sarpras PPG Ketapang', dokSarpras(semua, S)); },
          xls: function () { unduhCSV('sarpras-ppg-ketapang', [['Kelompok', 'Kategori', 'Nama', 'Satuan', 'Jumlah', 'Baik', 'Rusak ringan', 'Rusak berat', 'Perlu tambah', 'Prioritas', 'Kepemilikan', 'Tahun', 'Keterangan', 'Diubah', 'Diubah oleh']].concat(semua.map(function (r) { return [r.kelompok, r.kategori, r.nama, r.satuan, r.jumlah, r.baik, r.rusak_ringan, r.rusak_berat, r.butuh, r.prioritas, r.kepemilikan, r.tahun, r.keterangan, r.diubah, r.diubah_oleh]; }))); }
        });
      });
    }
  });
})();
