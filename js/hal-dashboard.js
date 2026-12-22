/* Halaman Dashboard — KPI, filter, grafik batang/donat/garis/bertumpuk. */
'use strict';
(function () {
  function payload() { var st = HST.dashboard || {}, p = {}; if (st.ta) p.tahunAjaran = st.ta; if (st.jenjang) p.jenjang = st.jenjang; if (st.kelompok) p.kelompok = st.kelompok; return p; }
  Router.daftar('dashboard', {
    judul: 'Dashboard', kerangka: 'dash',
    muat: function () { return [['dash.data', payload()]]; },
    render: function (ctx) {
      var S = Sesi.boot.setelan, me = Sesi.me, st = ctx.st;
      return Q('dash.data', payload()).then(function (d) {
        if (ctx.basi()) return;
        var tot = d.proporsi.reduce(function (a, b) { return a + b.n; }, 0), adm = me.peran === 'Admin';
        var kpi = [
          ['users', 'i-g', angkaID(d.kpi.generus), 'Total Generus'], ['trend', 'i-y', d.kpi.rata === null ? '–' : angkaID(d.kpi.rata, 1) + '%', 'Rata-rata Capaian'],
          ['journal', 'i-b', angkaID(d.kpi.jurnalAktif), 'Jurnal 30 Hari Terakhir'], adm ? ['calendar', 'i-m', angkaID(d.kpi.prokerAktif), 'Program Kerja Berjalan'] : ['building', 'i-m', angkaID(me.kelompok.length), 'Kelompok Binaan']];
        var punyaCap = d.capaianJenjang.some(function (r) { return r.aktual !== null; });
        ctx.el.innerHTML =
          '<div class="pagehead"><div><h1>Ringkasan Dashboard</h1><p>Pantau perkembangan capaian kurikulum, jurnal kegiatan, dan sebaran generus ' + (adm ? 'Daerah Ketapang' : 'kelompok binaan Anda') + '.</p></div>' +
          '<div class="row noprint"><button class="btn sm" data-a="xls">' + ik('table', 'sm') + ' Unduh Excel</button><button class="btn sm" data-a="pdf">' + ik('report', 'sm') + ' Unduh PDF</button></div></div>' +
          '<div class="grid4">' + kpi.map(function (k) { return '<div class="card kpi"><span class="ico ' + k[1] + '">' + ik(k[0], 'lg') + '</span><div><b>' + k[2] + '</b><span class="muted">' + k[3] + '</span></div></div>'; }).join('') + '</div>' +
          '<div class="card filterbar" style="padding:16px 24px"><div class="row" style="font-weight:600;margin-right:8px;padding-bottom:8px">' + ik('filter') + ' Filter Data</div>' +
          '<div class="f"><label>Tahun Ajaran</label><select class="inp" data-f="ta">' + opsi(S.tahunAjaran, st.ta || S.tahunAjaranAktif) + '</select></div>' +
          '<div class="f"><label>Jenjang</label><select class="inp" data-f="jenjang">' + opsi(S.jenjang, st.jenjang, 'Semua Jenjang') + '</select></div>' +
          '<div class="f"><label>Kelompok</label><select class="inp" data-f="kelompok">' + opsi(S.kelompok, st.kelompok, 'Semua Kelompok') + '</select></div></div>' +
          '<div class="cols"><div class="card"><div class="charthead"><div><h2>Capaian per Jenjang</h2><p>Persentase ketuntasan target kurikulum vs target minimal</p></div><div class="legend"><span><i class="lg-a"></i>Capaian Aktual</span><span><i class="lg-b"></i>Target Minimal</span></div></div>' + (punyaCap ? Grafik.batang(d.capaianJenjang.map(function (r) { return { label: r.jenjang, a: r.aktual, b: r.target }; })) : kosong('trend', 'Belum ada data capaian', 'Nilai muncul setelah guru mengisi menu Input Capaian.')) + '</div>' +
          '<div class="card"><div class="charthead"><div><h2>Proporsi Sebaran Generus per Jenjang</h2><p>Distribusi total ' + angkaID(tot) + ' generus aktif</p></div></div><div class="col" style="gap:18px">' + Grafik.donat(d.proporsi, tot) + Grafik.legendaDonat(d.proporsi, tot) + '</div></div></div>' +
          '<div class="card mt24"><div class="charthead"><div><h2>Tren Capaian per Periode</h2><p>Rata-rata capaian bulanan, tahun ajaran ' + esc(d.tahunAjaran) + '</p></div><div class="legend"><span><i class="lg-a"></i>Capaian rata-rata (%)</span><span><i class="lg-b"></i>Target daerah (' + S.targetMinimal + '%)</span></div></div>' +
          Grafik.garis({ labels: d.tren.map(function (x) { return x.bulan; }), data: d.tren.map(function (x) { return x.nilai; }), target: S.targetMinimal, min: 0, max: 100, nama: 'Tren capaian per bulan', w: 1100, h: 250 }) + '</div>' +
          '<div class="' + (adm ? 'cols' : '') + ' mt24" style="' + (adm ? 'grid-template-columns:1fr 1fr' : '') + '"><div class="card"><div class="charthead"><div><h2>Kehadiran Jurnal Kegiatan</h2><p>Rata-rata kehadiran generus per bulan</p></div></div>' +
          Grafik.garis({ labels: d.kehadiran.map(function (x) { return x.bulan; }), data: d.kehadiran.map(function (x) { return x.nilai; }), min: 0, max: 100, kelas: 'c', nama: 'Kehadiran per bulan', w: adm ? 540 : 1100, h: adm ? 260 : 250 }) + '</div>' +
          (adm && d.prokerBulan ? '<div class="card"><div class="charthead"><div><h2>Status Program Kerja ' + d.prokerBulan.tahun + '</h2><p>Rencana, berjalan, dan selesai per bulan</p></div><div class="legend"><span><i class="lg-g"></i>Rencana</span><span><i class="lg-b"></i>Berjalan</span><span><i class="lg-a"></i>Selesai</span></div></div>' + Grafik.tumpuk(d.prokerBulan.bulan) + '</div>' : '') + '</div>';
        ctx.on('change', '[data-f]', function (e, t) { st[t.dataset.f] = t.value; ctx.muatUlang(); });
        ctx.aksi({
          pdf: function () { window.print(); },
          xls: function () {
            var r = [['Capaian per Jenjang — ' + d.tahunAjaran], ['Jenjang', 'Capaian aktual (%)', 'Target minimal (%)']].concat(d.capaianJenjang.map(function (x) { return [x.jenjang, x.aktual === null ? '' : x.aktual, x.target]; }));
            r.push([], ['Tren bulanan'], ['Bulan', 'Capaian rata-rata (%)', 'Kehadiran (%)']); d.tren.forEach(function (x, i) { r.push([x.bulan, x.nilai === null ? '' : x.nilai, d.kehadiran[i].nilai === null ? '' : d.kehadiran[i].nilai]); });
            r.push([], ['Sebaran generus'], ['Jenjang', 'Jumlah']); d.proporsi.forEach(function (x) { r.push([x.jenjang, x.n]); });
            unduhCSV('dashboard-ppg-' + d.tahunAjaran.replace('/', '-'), r);
          }
        });
      });
    }
  });
})();
