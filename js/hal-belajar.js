/* Halaman Kurikulum & Target dan Input Capaian. */
'use strict';
(function () {
  var KATEGORI = ["Al-Qur'an", 'Al-Hadist', 'Fiqih', 'Akhlak', 'Tahfidz', 'Kemandirian'];

  /* ===================== KURIKULUM & TARGET ===================== */
  function formMateri(m, jenjang, S) {
    m = m || {};
    return '<div class="grid2"><div class="field"><label class="lb">Jenjang <span class="req">*</span></label><select class="inp" name="jenjang">' + opsi(S.jenjang, m.jenjang || jenjang) + '</select></div>' +
      '<div class="field"><label class="lb">Kategori <span class="req">*</span></label><input class="inp" name="kategori" list="dlKat" value="' + esc(m.kategori) + '"><datalist id="dlKat">' + KATEGORI.map(function (k) { return '<option value="' + esc(k) + '">'; }).join('') + '</datalist></div></div>' +
      '<div class="field"><label class="lb">Nama materi <span class="req">*</span></label><input class="inp" name="nama" value="' + esc(m.nama) + '" maxlength="120"></div>' +
      '<div class="field"><label class="lb">Target belajar</label><textarea class="inp" name="target" maxlength="200" rows="3">' + esc(m.target) + '</textarea></div>';
  }
  Router.daftar('kurikulum', {
    judul: 'Kurikulum & Target', kerangka: 'tabel',
    muat: function () { return [['kurikulum.list', {}], ['target.list', {}]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st, adm = Sesi.me.peran === 'Admin'; if (!st.jenjang) st.jenjang = S.jenjang[0];
      return Promise.all([Q('kurikulum.list', {}), Q('target.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var materi = h[0].materi, rata = h[0].rata, target = h[1], per = S.periodeAktif;
        var hitung = {}; S.jenjang.forEach(function (j) { hitung[j] = 0; }); materi.forEach(function (m) { hitung[m.jenjang] = (hitung[m.jenjang] || 0) + 1; });
        var daftar = materi.filter(function (m) { return m.jenjang === st.jenjang; }), rs = daftar.map(function (m) { return rata[m.id]; }).filter(function (x) { return x !== undefined && x !== null; });
        var rj = rs.length ? Math.round(rs.reduce(function (a, b) { return a + b; }, 0) / rs.length) : null;
        var tg = {}; target.forEach(function (t) { tg[t.kelompok] = t; });
        ctx.el.innerHTML = '<div class="pagehead"><div><h1>Kurikulum &amp; Target</h1><p>Kelola daftar materi pembelajaran, target hafalan, dan capaian kompetensi per jenjang usia generus.</p></div>' + (adm ? '<button class="btn pri" data-a="tambah">' + ik('plus', 'sm') + ' Tambah Materi</button>' : '') + '</div>' +
          '<div class="kurgrid"><div class="card p16" style="align-self:start"><div class="muted" style="font-size:11px;font-weight:600;letter-spacing:.05em;margin:4px 4px 12px">PILIHAN JENJANG</div><div class="jenjang-list">' +
          S.jenjang.map(function (j) { return '<button data-a="jenjang" data-j="' + esc(j) + '" class="' + (j === st.jenjang ? 'on' : '') + '">' + esc(j) + '<span>' + (hitung[j] || 0) + '</span></button>'; }).join('') + '</div></div>' +
          '<div><div class="card row sb" style="margin-bottom:16px"><div><div class="row wrap"><h2 style="font-size:22px">Jenjang ' + esc(st.jenjang) + '</h2>' + badge('Aktif', 'ok') + '</div><div class="muted mt8">' + esc(S.jenjangUsia[st.jenjang] || '') + ' • ' + daftar.length + ' materi</div></div><div class="right"><div class="muted" style="font-size:12px">Rata-rata Capaian</div><b style="font-size:28px;color:var(--pri)">' + (rj === null ? '–' : rj + '%') + '</b></div></div>' +
          (daftar.length ? daftar.map(function (m, i) {
            var r = rata[m.id], p = r === undefined || r === null ? null : Math.round(r);
            return '<div class="card matitem"><div class="no">' + (i + 1) + '</div><div class="grow"><div class="row wrap"><b style="font-size:16px">' + esc(m.nama) + '</b>' + badge(m.kategori, 'pri') + '</div><div class="muted mt8">' + esc(m.target) + '</div></div>' +
              '<div style="width:230px;max-width:40%" class="mbar"><div class="row sb muted" style="font-size:12px;margin-bottom:6px"><span>Capaian</span><b style="color:var(--tx)">' + (p === null ? '–' : p + '%') + '</b></div><div class="bar"><i style="width:' + (p || 0) + '%"></i></div></div>' +
              (adm ? '<div class="row" style="gap:2px"><button class="btn gh ic sm" data-a="ubah" data-id="' + esc(m.id) + '" aria-label="Ubah materi">' + ik('edit', 'sm') + '</button><button class="btn gh ic sm" data-a="hapus" data-id="' + esc(m.id) + '" aria-label="Hapus materi">' + ik('trash', 'sm') + '</button></div>' : '') + '</div>';
          }).join('') : '<div class="card">' + kosong('book', 'Belum ada materi untuk jenjang ini', adm ? 'Tekan "Tambah Materi" untuk menyusun kurikulum.' : 'Admin PPG belum menyusun kurikulum jenjang ini.') + '</div>') + '</div></div>' +
          '<div class="card mt24"><div class="charthead"><div><h2>Target Pencapaian Kelompok</h2><p>' + esc(per) + ' — target persentase capaian yang ingin dicapai tiap kelompok.</p></div></div><div class="tblwrap"><table class="tbl resp"><thead><tr><th>Kelompok</th><th>Target</th><th>Catatan</th><th></th></tr></thead><tbody>' +
          (S.kelompok.length ? S.kelompok.map(function (k) { var t = tg[k]; return '<tr><td class="first"><b>' + esc(k) + '</b></td><td data-l="Target">' + (t ? badge(angkaID(t.target) + '%', 'pri') : '<span class="muted">Belum diatur</span>') + '</td><td data-l="Catatan" class="muted">' + esc(t ? t.catatan : '') + '</td><td class="right"><button class="btn sm" data-a="target" data-k="' + esc(k) + '">' + ik('edit', 'sm') + ' ' + (t ? 'Ubah' : 'Atur') + ' Target</button></td></tr>'; }).join('') : '<tr><td colspan="4">' + kosong('building', 'Belum ada kelompok binaan') + '</td></tr>') + '</tbody></table></div></div>';
        var bukaMateri = function (m) {
          UI.modal({ judul: m ? 'Ubah Materi' : 'Tambah Materi', isi: formMateri(m, st.jenjang, S), tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Simpan', kelas: 'pri', aksi: function (ov) {
            var v = UI.nilai(ov); if (m) v.id = m.id;
            return T('kurikulum.simpan', v, { sesudah: [['kurikulum.list', {}], ['target.list', {}]] }).then(function () { st.jenjang = v.jenjang; UI.toast('Materi disimpan.'); ctx.muatUlang(); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); return false; } throw er; });
          } }] });
        };
        ctx.aksi({
          jenjang: function (e, t) { st.jenjang = t.dataset.j; Router.tampilkan(true); },
          tambah: function () { bukaMateri(null); },
          ubah: function (e, t) { bukaMateri(materi.filter(function (m) { return m.id === t.dataset.id; })[0]); },
          hapus: function (e, t) { var m = materi.filter(function (x) { return x.id === t.dataset.id; })[0]; UI.konfirmasi('Hapus materi?', '"' + m.nama + '" akan dihapus dari kurikulum.', 'Hapus', function () { return T('kurikulum.hapus', { id: m.id }, { sesudah: [['kurikulum.list', {}], ['target.list', {}]] }).then(function () { UI.toast('Materi dihapus.'); ctx.muatUlang(); }); }, true); },
          target: function (e, t) {
            var k = t.dataset.k, cur = tg[k] || {};
            UI.modal({ judul: 'Target Capaian — ' + k, lebar: 'sm', isi: '<div class="field"><label class="lb">Periode</label><input class="inp" readonly value="' + esc(per) + '"></div><div class="field"><label class="lb">Target capaian (%) <span class="req">*</span></label><input class="inp" type="number" inputmode="numeric" min="0" max="100" name="target" value="' + esc(cur.target === undefined ? S.targetMinimal : cur.target) + '"></div><div class="field"><label class="lb">Catatan</label><textarea class="inp" name="catatan" rows="3" maxlength="200">' + esc(cur.catatan) + '</textarea></div>',
              tombol: [{ teks: 'Batal', kelas: 'gh' }, { teks: 'Simpan', kelas: 'pri', aksi: function (ov) { var v = UI.nilai(ov); v.kelompok = k; v.periode = per; return T('target.simpan', v, { sesudah: [['kurikulum.list', {}], ['target.list', {}]] }).then(function () { UI.toast('Target kelompok disimpan.'); ctx.muatUlang(); }, function (er) { if (er.fields) { UI.salah(ov, er.fields); return false; } throw er; }); } }] });
          }
        });
      });
    }
  });

  /* ===================== INPUT CAPAIAN ===================== */
  function pay(st) { return st.gid ? { id_generus: st.gid, periode: st.periode } : null; }
  Router.daftar('capaian', {
    judul: 'Input Capaian', kerangka: 'tabel',
    muat: function () { var st = HST.capaian || {}, o = [['generus.list', {}]]; if (st.gid && st.periode) o.push(['capaian.materi', pay(st)]); return o; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st;
      if (st.periode === undefined) { st.periode = S.periodeAktif; st.kelompok = S.kelompok.length === 1 ? S.kelompok[0] : ''; st.gid = ''; }
      return Q('generus.list', {}).then(function (semua) {
        var daftar = semua.filter(function (g) { return g.status === 'Aktif' && st.kelompok && g.kelompok === st.kelompok; }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
        if (st.gid && !daftar.some(function (g) { return g.id === st.gid; })) st.gid = '';
        var gen = daftar.filter(function (g) { return g.id === st.gid; })[0];
        return (gen && st.periode ? Q('capaian.materi', pay(st)) : Promise.resolve(null)).then(function (cm) {
          if (ctx.basi()) return;
          var tercapai = function () { return $$('.tog.ya', ctx.el).length; };
          ctx.el.innerHTML = '<div class="pagehead"><div><div class="crumb">Dashboard ' + ik('right', 'sm') + ' <b>Input Capaian</b></div><h1>Input Capaian Belajar Generus</h1><p>Catat perkembangan materi kurikulum dan status ketuntasan belajar generus secara bertahap.</p></div>' +
            '<div class="card p16 row" style="padding:10px 16px"><span class="avatar i-g" style="border-radius:8px">' + ik('list') + '</span><div><div class="muted" style="font-size:11px;font-weight:600;letter-spacing:.04em">TOTAL TERCAPAI</div><b id="totTerc">' + (cm ? cm.materi.filter(function (m) { return m.status === 'Tercapai'; }).length + ' / ' + cm.materi.length + ' Materi' : '– / – Materi') + '</b></div></div></div>' +
            '<div class="card p0"><div class="stepper"><div><b>1</b>Kelompok &amp; Periode</div><div><b>2</b>Pilih Generus</div><div><b>3</b>Penilaian Materi Kurikulum</div></div>' +
            '<div class="sect"><h3>' + ik('building') + ' Langkah 1: Pilih Kelompok dan Periode</h3><div class="grid2"><div><label class="lb">Kelompok <span class="req">*</span></label><select class="inp" data-s="kelompok">' + opsi(S.kelompok, st.kelompok, '-- Pilih Kelompok --') + '</select></div>' +
            '<div><label class="lb">Periode Evaluasi <span class="req">*</span></label><select class="inp ' + (st.periode ? '' : 'bad') + '" data-s="periode">' + opsi(S.periode, st.periode, '-- Pilih Periode --') + '</select>' + (st.periode ? '' : '<div class="err-t">' + ik('alert', 'sm') + 'Periode evaluasi wajib dipilih sebelum menyimpan capaian.</div>') + '</div></div></div>' +
            '<div class="sect"><h3>' + ik('user') + ' Langkah 2: Pilih Generus</h3><div class="grid2"><div><label class="lb">Nama Generus <span class="req">*</span></label><select class="inp" data-s="gid"' + (st.kelompok ? '' : ' disabled') + '>' + opsi(daftar.map(function (g) { return { v: g.id, l: g.nama + ' (Jenjang: ' + g.jenjang + ')' }; }), st.gid, st.kelompok ? (daftar.length ? '-- Pilih Generus --' : 'Belum ada generus aktif di kelompok ini') : 'Pilih kelompok terlebih dahulu') + '</select></div>' +
            '<div><label class="lb">Jenjang Kurikulum</label><input class="inp" readonly value="' + esc(gen ? gen.jenjang + ' — ' + (S.jenjangUsia[gen.jenjang] || '') : '') + '" placeholder="Terisi otomatis"></div></div></div>' +
            '<div class="sect"><div class="row sb wrap"><h3 style="margin:0">' + ik('list') + ' Langkah 3: Daftar Materi Kurikulum</h3><span class="muted" style="font-size:12px">Masukkan skor 0–100 dan tentukan status ketuntasan</span></div><div class="mt16">' +
            (!gen ? kosong('user', 'Pilih generus terlebih dahulu', 'Daftar materi akan tampil sesuai jenjang generus.') : !cm.materi.length ? kosong('book', 'Belum ada materi untuk jenjang ' + gen.jenjang, 'Minta Admin PPG menyusun kurikulum di menu Kurikulum & Target.') :
              '<div class="mats">' + cm.materi.map(function (m) {
                var ya = m.status === 'Tercapai';
                return '<div class="mat" data-m="' + esc(m.id) + '">' + badge(m.kategori, 'pri') + '<div style="font-weight:600;font-size:16px;margin-top:8px">' + esc(m.nama) + '</div><div class="muted" style="font-size:12px;margin-top:2px">Target: ' + esc(m.target) + '</div><div class="sc"><div><label class="lb" style="margin-bottom:4px">Skor (0–100)</label><input class="inp" type="number" inputmode="numeric" min="0" max="100" data-skor value="' + esc(m.skor) + '"></div><div class="right"><label class="lb" style="margin-bottom:4px">Status</label><button type="button" class="tog ' + (ya ? 'ya' : 'tdk') + '" data-a="tog">' + ik(ya ? 'checkc' : 'circle', 'sm') + '<span>' + (ya ? 'Tercapai' : 'Belum') + '</span></button></div></div></div>';
              }).join('') + '</div>') + '</div></div>' +
            '<div class="savebar"><span class="muted" style="font-size:12px">Pastikan seluruh data bertanda <span class="req">*</span> telah terisi dengan benar. KKM saat ini: <b>' + S.kkm + '</b>.</span><div class="row"><button class="btn" data-a="batal">Batal</button>' + (gen && cm && cm.materi.length ? '<button class="btn" data-a="simpan" data-next="1">Simpan &amp; Berikutnya</button><button class="btn pri" data-a="simpan">' + ik('check', 'sm') + ' Simpan Capaian</button>' : '') + '</div></div></div>';
          ctx.on('change', 'select[data-s]', function (e, t) {
            st[t.dataset.s] = t.value; if (t.dataset.s === 'kelompok') st.gid = '';
            Router.tampilkan(true);
          });
          ctx.on('input', '[data-skor]', function (e, t) {
            var v = t.value === '' ? null : Math.max(0, Math.min(100, Number(t.value))), card = t.closest('.mat'), b = $('.tog', card);
            if (v !== null) { var ya = v >= S.kkm; b.className = 'tog ' + (ya ? 'ya' : 'tdk'); b.innerHTML = ik(ya ? 'checkc' : 'circle', 'sm') + '<span>' + (ya ? 'Tercapai' : 'Belum') + '</span>'; }
            $('#totTerc', ctx.el).textContent = tercapai() + ' / ' + $$('.mat', ctx.el).length + ' Materi';
          });
          ctx.aksi({
            tog: function (e, t) { var ya = !t.classList.contains('ya'); t.className = 'tog ' + (ya ? 'ya' : 'tdk'); t.innerHTML = ik(ya ? 'checkc' : 'circle', 'sm') + '<span>' + (ya ? 'Tercapai' : 'Belum') + '</span>'; $('#totTerc', ctx.el).textContent = tercapai() + ' / ' + $$('.mat', ctx.el).length + ' Materi'; },
            batal: function () { Router.tampilkan(true); },
            simpan: function (e, t) {
              if (!st.periode) { UI.toast('Periode evaluasi wajib dipilih sebelum menyimpan capaian.', 'err'); return; }
              var items = $$('.mat', ctx.el).map(function (c) { return { id_materi: c.dataset.m, skor: $('[data-skor]', c).value, status: $('.tog', c).classList.contains('ya') ? 'Tercapai' : 'Belum' }; });
              if (!items.some(function (i) { return i.skor !== ''; })) { UI.toast('Isi minimal satu skor (0–100) sebelum menyimpan.', 'err'); return; }
              var idx = daftar.indexOf(gen), berikut = t.dataset.next ? daftar[idx + 1] : null;
              UI.tulis(t, function () { return T('capaian.simpan', { id_generus: gen.id, periode: st.periode, items: items }, { sesudah: [['capaian.materi', pay(st)], ['generus.list', {}]] }); }).then(function (r) {
                UI.toast('Capaian ' + gen.nama + ' tersimpan (' + r.tersimpan + ' materi).');
                if (t.dataset.next) { if (berikut) st.gid = berikut.id; else UI.toast('Ini generus terakhir di kelompok ini.', 'info'); }
                Router.tampilkan(true);
              }, UI.galat);
            }
          });
        });
      });
    }
  });
})();
