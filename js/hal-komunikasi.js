/* Halaman Buku Penghubung (guru ⇄ wali) dan Buku Panduan KBM (teks Arab RTL, unduh/cetak). */
'use strict';
(function () {
  /* ===================== BUKU PENGHUBUNG ===================== */
  function jam(w) { return String(w).slice(11, 16); }
  Router.daftar('penghubung', {
    judul: 'Buku Penghubung', kerangka: 'tabel',
    muat: function () { var st = HST.penghubung || {}, o = [['generus.list', {}], ['penghubung.ringkas', {}]]; if (st.pilih) o.push(['penghubung.thread', { id_generus: st.pilih }]); return o; },
    render: function (ctx) {
      var st = ctx.st, S = Sesi.boot.setelan; if (st.q === undefined) { st.q = ''; st.f = 'semua'; st.pilih = ''; }
      return Promise.all([Q('generus.list', {}), Q('penghubung.ringkas', {})]).then(function (h) {
        var gen = h[0].filter(function (g) { return g.status === 'Aktif'; }), ring = h[1], pilihG = gen.filter(function (g) { return g.id === st.pilih; })[0];
        if (!pilihG) st.pilih = '';
        return (st.pilih ? Q('penghubung.thread', { id_generus: st.pilih }) : Promise.resolve([])).then(function (pesan) {
          if (ctx.basi()) return;
          var ada = Object.keys(ring).length;
          ctx.el.innerHTML = '<div class="pagehead"><div><h1>Buku Penghubung Guru &amp; Wali</h1><p>Komunikasi dua arah perkembangan belajar dan akhlak generus. Tanggapan wali dicatat oleh guru.</p></div><span class="badge b-ok" style="font-size:12px;padding:6px 14px">● ' + ada + ' percakapan</span></div>' +
            '<div class="card p0 split ' + (st.pilih ? 'dlm' : '') + '"><div class="lst"><div style="padding:16px"><div class="search">' + ik('search') + '<input class="inp" id="qCari" value="' + esc(st.q) + '" placeholder="Cari nama generus atau wali…" aria-label="Cari"></div><div class="row wrap mt8"><button class="chip ' + (st.f === 'semua' ? 'on' : '') + '" data-a="fil" data-f="semua">Semua (' + gen.length + ')</button><button class="chip ' + (st.f === 'ada' ? 'on' : '') + '" data-a="fil" data-f="ada">Ada Percakapan (' + ada + ')</button></div></div><div id="daftarT" style="overflow-y:auto;max-height:520px;flex:1"></div></div>' +
            '<div class="chatv">' + (pilihG ? '<div class="hd"><button class="btn gh ic sm" data-a="kembali" aria-label="Kembali" style="display:' + (window.innerWidth < 1024 ? 'inline-flex' : 'none') + '">' + ik('left') + '</button>' + avatar(pilihG.nama) + '<div class="grow"><div class="row wrap"><b style="font-size:16px">' + esc(pilihG.nama) + '</b>' + badge(pilihG.jenjang, 'ok') + '</div><div class="muted" style="font-size:12px">Wali: ' + esc(pilihG.nama_wali) + ' • ' + esc(pilihG.kelompok) + '</div></div><button class="btn sm" data-a="raport">' + ik('report', 'sm') + ' <span class="hide-sm">Lihat Raport</span></button></div>' +
              '<div class="msgs" id="msgs">' + (pesan.length ? (function () { var last = '', o = ''; pesan.forEach(function (m) { var d = String(m.waktu).slice(0, 10); if (d !== last) { last = d; o += '<div style="align-self:center"><span class="chip" style="height:26px;font-size:12px">' + (d === hariIniStr() ? 'Hari Ini, ' + tglPendek(d) : tglPanjang(d)) + '</span></div>'; } o += '<div class="msg ' + m.pengirim + '">' + esc(m.isi) + '</div><div class="mt ' + m.pengirim + '">' + esc(m.pengirim_nama) + ' • ' + jam(m.waktu) + ' WIB</div>'; }); return o; })() : kosong('chat', 'Belum ada pesan', 'Tulis catatan perkembangan pertama untuk wali ' + pilihG.nama + '.')) + '</div>' +
              '<div class="comp"><select class="inp" id="dari" style="width:auto" aria-label="Catat sebagai"><option value="guru">Pesan guru</option><option value="wali">Tanggapan wali</option></select><textarea class="inp grow" id="isiPesan" rows="1" maxlength="1000" placeholder="Tulis pesan untuk wali generus…" style="min-height:40px"></textarea><button class="btn pri" data-a="kirim">Kirim ' + ik('send', 'sm') + '</button></div>'
              : '<div style="display:grid;place-items:center;height:100%;min-height:360px">' + kosong('chat', 'Pilih generus', 'Pilih percakapan di sebelah kiri untuk melihat atau menulis catatan.') + '</div>') + '</div></div>';
          var gambarDaftar = function () {
            var q = st.q.toLowerCase(), L = gen.filter(function (g) { return (!q || (g.nama + ' ' + g.nama_wali).toLowerCase().indexOf(q) >= 0) && (st.f !== 'ada' || ring[g.id]); });
            L.sort(function (a, b) { var x = ring[a.id], y = ring[b.id]; if (x && y) return x.waktu < y.waktu ? 1 : -1; if (x) return -1; if (y) return 1; return a.nama < b.nama ? -1 : 1; });
            $('#daftarT', ctx.el).innerHTML = L.length ? L.slice(0, 60).map(function (g) { var r = ring[g.id]; return '<button class="thr ' + (g.id === st.pilih ? 'on' : '') + '" data-a="pilih" data-id="' + esc(g.id) + '">' + avatar(g.nama) + '<div class="grow"><div class="t"><span>' + esc(g.nama) + '</span><small style="max-width:none;font-weight:400">' + (r ? tglPendek(r.waktu.slice(0, 10)).replace(/ \d{4}$/, '') : '') + '</small></div><small>Wali: ' + esc(g.nama_wali) + '</small><small>' + (r ? esc((r.pengirim === 'wali' ? '↩ ' : '') + r.last) : 'Belum ada percakapan') + '</small></div></button>'; }).join('') : kosong('search', 'Tidak ditemukan');
          };
          gambarDaftar();
          ctx.on('input', '#qCari', debounce(function (e, t) { st.q = t.value; gambarDaftar(); }, 120));
          ctx.on('input', '#isiPesan', function (e, t) { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; });
          ctx.on('keydown', '#isiPesan', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ctx.el.querySelector('[data-a=kirim]').click(); });
          ctx.aksi({
            fil: function (e, t) { st.f = t.dataset.f; Router.tampilkan(true); },
            pilih: function (e, t) { st.pilih = t.dataset.id; Router.tampilkan(true); },
            kembali: function () { st.pilih = ''; Router.tampilkan(true); },
            raport: function () { HST.raport = HST.raport || {}; HST.raport.pilih = st.pilih; Router.buka('raport'); },
            kirim: function (e, t) {
              var isi = $('#isiPesan', ctx.el).value.trim(); if (!isi) { UI.toast('Tulis pesan terlebih dahulu.', 'err'); return; }
              UI.tulis(t, function () { return T('penghubung.kirim', { id_generus: st.pilih, isi: isi, pengirim: $('#dari', ctx.el).value }, { sesudah: [['penghubung.thread', { id_generus: st.pilih }], ['penghubung.ringkas', {}], ['generus.list', {}]] }); }).then(function () { Router.tampilkan(true); }, UI.galat);
            }
          });
          ctx.nanti(function () { var m = $('#msgs', ctx.el); if (m) m.scrollTop = m.scrollHeight; });
        });
      });
    }
  });

  /* ===================== BUKU PANDUAN KBM ===================== */
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>'); }
  function renderIsi(txt) {
    var o = '', ul = false;
    String(txt || '').split('\n').forEach(function (l) {
      l = l.replace(/\r/g, '');
      if (/^- /.test(l)) { if (!ul) { o += '<ul>'; ul = true; } o += '<li>' + inline(l.slice(2)) + '</li>'; return; }
      if (ul) { o += '</ul>'; ul = false; }
      if (/^## /.test(l)) o += '<h3>' + inline(l.slice(3)) + '</h3>';
      else if (/^@arab /.test(l)) { var p = l.slice(6).split('|'); o += '<div class="arab"><small><b>' + esc((p[0] || '').trim()) + '</b><span>Teks Arab (RTL • Amiri 20px)</span></small><span class="ar" lang="ar" dir="rtl">' + esc((p[1] || '').trim()) + '</span>' + (p[2] ? '<em>' + inline(p.slice(2).join('|').trim()) + '</em>' : '') + '</div>'; }
      else if (l.trim()) o += '<p>' + inline(l) + '</p>';
    });
    return o + (ul ? '</ul>' : '');
  }
  function dokKBM(b, n, total) {
    return '<div class="doc"><div class="row wrap">' + badge('Jenjang ' + b.jenjang, 'ok') + badge('Bab ' + b.bab + ' dari ' + total, 'wn') + '</div><h1>Bab ' + b.bab + ': ' + esc(b.judul) + '</h1>' + (b.deskripsi ? '<p class="muted" style="font-size:14px">' + esc(b.deskripsi) + '</p>' : '') + '<hr style="border:0;border-top:1px solid var(--bd);margin:16px 0">' + renderIsi(b.isi) + '</div>';
  }
  Router.daftar('kbm', {
    judul: 'Buku Panduan KBM', kerangka: 'tabel',
    muat: function () { return [['kbm.list', {}]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, st = ctx.st, adm = Sesi.me.peran === 'Admin';
      return Q('kbm.list', {}).then(function (semua) {
        if (ctx.basi()) return;
        if (!st.jenjang) { var p = semua[0]; st.jenjang = p ? p.jenjang : 'Caberawit'; st.mode = 'pratinjau'; }
        var bab = semua.filter(function (b) { return b.jenjang === st.jenjang; });
        if (!st.bab || !bab.some(function (b) { return b.id === st.bab; })) st.bab = bab[0] ? bab[0].id : '';
        var cur = bab.filter(function (b) { return b.id === st.bab; })[0], edit = adm && st.mode === 'editor' && (cur || st.baru);
        ctx.el.innerHTML = '<div class="pagehead"><div><div class="crumb">Kurikulum &amp; Pembelajaran ' + ik('right', 'sm') + ' <b>Buku Panduan KBM</b></div><h1>Buku Panduan KBM</h1></div><span class="badge b-ok" style="padding:6px 14px;font-size:12px">● Kurikulum Aktif ' + esc(S.tahunAjaranAktif) + '</span></div>' +
          '<div class="kbm"><div class="card p16" style="align-self:start"><label class="lb muted" style="font-size:12px">Pilih Jenjang Generus</label><select class="inp" data-s="jenjang">' + opsi(S.jenjang.map(function (j) { return { v: j, l: j + ' (' + (S.jenjangUsia[j] || '').replace(/^Usia /, '') + ')' }; }), st.jenjang) + '</select>' +
          '<div class="muted mt16" style="font-size:11px;font-weight:600;letter-spacing:.05em;margin-bottom:8px">DAFTAR BAB' + (bab.length ? ' (BAB 1 – BAB ' + bab.length + ')' : '') + '</div>' +
          (bab.length ? '<div class="col" style="gap:4px">' + bab.map(function (b) { return '<button class="babitem ' + (b.id === st.bab && !st.baru ? 'on' : '') + '" data-a="bab" data-id="' + esc(b.id) + '"><span class="nb">Bab ' + b.bab + '</span><span>' + esc(b.judul) + '</span></button>'; }).join('') + '</div>' : '<p class="muted">Belum ada bab untuk jenjang ini.</p>') +
          (adm ? '<button class="btn sm mt16" style="width:100%" data-a="baru">' + ik('plus', 'sm') + ' Tambah Bab</button>' : '') + '</div>' +
          '<div><div class="card p16 row sb wrap" style="margin-bottom:16px"><div class="seg">' + (adm ? '<button class="' + (st.mode === 'editor' ? 'on' : '') + '" data-a="mode" data-m="editor">' + ik('edit', 'sm') + ' Mode Editor</button>' : '') + '<button class="' + (st.mode !== 'editor' || !adm ? 'on' : '') + '" data-a="mode" data-m="pratinjau">' + ik('eye', 'sm') + ' Pratinjau Langsung</button></div>' +
          '<div class="row"><button class="btn" data-a="pdf"' + (cur ? '' : ' disabled') + '>' + ik('report', 'sm') + ' Unduh PDF</button><button class="btn pri" data-a="pdf"' + (cur ? '' : ' disabled') + '>' + ik('printer', 'sm') + ' Cetak</button></div></div>' +
          '<div class="card" style="padding:32px">' + (edit ? '<div class="grid2"><div class="field"><label class="lb">Judul bab <span class="req">*</span></label><input class="inp" name="judul" id="eJudul" value="' + esc(st.baru ? '' : cur.judul) + '" maxlength="120"></div><div class="field"><label class="lb">Deskripsi singkat</label><input class="inp" id="eDesk" value="' + esc(st.baru ? '' : cur.deskripsi) + '" maxlength="250"></div></div>' +
            '<div class="field"><label class="lb">Isi bab</label><textarea class="inp" id="eIsi" rows="14" maxlength="9000" style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;line-height:20px">' + esc(st.baru ? '' : cur.isi) + '</textarea></div>' +
            '<div class="note info"><div>' + ik('info') + '</div><div style="font-size:12px;line-height:20px"><b>Format penulisan:</b> <code>## Judul bagian</code> • <code>- poin</code> • <code>**tebal**</code> • <code>*miring*</code> • <code>@arab Judul | teks Arab | Artinya: …</code> untuk kotak teks Arab (font Amiri, kanan ke kiri).</div></div>' +
            '<div class="row mt16 wrap"><button class="btn pri" data-a="simpan">' + ik('check', 'sm') + ' Simpan Bab</button><button class="btn" data-a="mode" data-m="pratinjau">Batal</button>' + (!st.baru && cur ? '<button class="btn gh" style="color:#b91c1c;margin-left:auto" data-a="hapus">' + ik('trash', 'sm') + ' Hapus Bab</button>' : '') + '</div>' +
            '<div class="muted mt24" style="font-size:12px;font-weight:600;letter-spacing:.05em">PRATINJAU LANGSUNG</div><div class="doc mt8" id="live" style="border-top:1px solid var(--bd);padding-top:8px"></div>'
            : cur ? dokKBM(cur, st.bab, bab.length) : kosong('bookopen', 'Belum ada bab', adm ? 'Tekan "Tambah Bab" untuk menyusun buku panduan jenjang ini.' : 'Admin PPG belum menyusun buku panduan jenjang ini.')) + '</div></div></div>';
        var live = function () { var l = $('#live', ctx.el); if (l) l.innerHTML = renderIsi($('#eIsi', ctx.el).value); };
        if (edit) live();
        ctx.on('input', '#eIsi', debounce(live, 100));
        ctx.on('change', 'select[data-s]', function (e, t) { st.jenjang = t.value; st.bab = ''; st.baru = false; Router.tampilkan(true); });
        ctx.aksi({
          bab: function (e, t) { st.bab = t.dataset.id; st.baru = false; Router.tampilkan(true); },
          mode: function (e, t) { st.mode = t.dataset.m; if (st.mode !== 'editor') st.baru = false; Router.tampilkan(true); },
          baru: function () { st.baru = true; st.mode = 'editor'; Router.tampilkan(true); },
          pdf: function () { cetakDokumen('Buku Panduan KBM — ' + cur.judul, dokKBM(cur, cur.id, bab.length)); },
          simpan: function (e, t) {
            var v = { jenjang: st.jenjang, judul: $('#eJudul', ctx.el).value, deskripsi: $('#eDesk', ctx.el).value, isi: $('#eIsi', ctx.el).value }; if (!st.baru) v.id = cur.id;
            if (!v.judul.trim()) { UI.toast('Judul bab wajib diisi.', 'err'); $('#eJudul', ctx.el).focus(); return; }
            UI.tulis(t, function () { return T('kbm.simpan', v, { sesudah: [['kbm.list', {}]] }); }).then(function (r) { UI.toast('Bab tersimpan.'); st.bab = r.id; st.baru = false; st.mode = 'pratinjau'; Router.tampilkan(true); }, function (er) { if (er.fields) UI.toast(Object.keys(er.fields).map(function (k) { return er.fields[k]; })[0] || er.message, 'err'); else UI.galat(er); });
          },
          hapus: function () { UI.konfirmasi('Hapus bab ini?', '"' + cur.judul + '" akan dihapus permanen dari buku panduan.', 'Hapus', function () { return T('kbm.hapus', { id: cur.id }, { sesudah: [['kbm.list', {}]] }).then(function () { UI.toast('Bab dihapus.'); st.bab = ''; st.mode = 'pratinjau'; Router.tampilkan(true); }); }, true); }
        });
      });
    }
  });
})();
