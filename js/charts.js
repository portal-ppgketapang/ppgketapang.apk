/* charts.js — Grafik SVG buatan sendiri (tanpa pustaka): batang berkelompok, garis+area, donat, batang bertumpuk. */
'use strict';
var PALET_DONAT = ['#1B4332', '#3f6653', '#FFC641', '#86AF99', '#795900', '#A5D0B9'];
var Grafik = {
  W: function (w) { return window.innerWidth < 700 ? 360 : (w || 640); },
  _sumbu: function (W, H, L, B, T, R, ymax, langkah) {
    var s = '';
    for (var v = 0; v <= ymax; v += langkah) {
      var y = T + (H - T - B) * (1 - v / ymax);
      s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + v + '%</text>';
    }
    return s;
  },
  /** rows:[{label,a,b}] — a=aktual, b=target; null → tanpa batang */
  batang: function (rows, w) {
    var W = this.W(w || 700), H = 290, L = 40, R = 10, T = 12, B = 34, n = rows.length, gw = (W - L - R) / n, bw = Math.min(22, gw / 3.2), s = this._sumbu(W, H, L, B, T, R, 100, 25);
    rows.forEach(function (r, i) {
      var cx = L + gw * i + gw / 2;
      [['a', -bw - 2, 'c-a'], ['b', 2, 'c-b']].forEach(function (x) {
        var v = r[x[0]]; if (v === null || v === undefined) return;
        var h = (H - T - B) * Math.min(100, v) / 100, y = H - B - h;
        s += '<rect class="' + x[2] + '" x="' + (cx + x[1]) + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="3"><title>' + esc(r.label) + ' — ' + (x[0] === 'a' ? 'Capaian aktual' : 'Target minimal') + ': ' + v + '%</title></rect>';
      });
      s += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(r.label) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagram batang capaian per jenjang">' + s + '</svg>';
  },
  /** o:{labels, data:[..|null], target, nama, kelas, min, max, fmt} */
  garis: function (o) {
    var W = this.W(o.w), H = window.innerWidth < 700 ? 270 : (o.h || 270), L = 42, R = 14, T = 14, B = 34, n = o.labels.length, min = o.min === undefined ? 0 : o.min, max = o.max || 100, rg = max - min, st = rg > 60 ? 25 : rg > 30 ? 15 : 10, s = '';
    for (var v = min; v <= max + 0.01; v += st) { var y = T + (H - T - B) * (1 - (v - min) / rg); s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + v + '%</text>'; }
    var xs = function (i) { return n === 1 ? (L + W - R) / 2 : L + (W - L - R) * i / (n - 1); }, ys = function (v) { return T + (H - T - B) * (1 - (Math.max(min, Math.min(max, v)) - min) / rg); };
    if (o.target != null) s += '<line class="ln-b" x1="' + L + '" x2="' + (W - R) + '" y1="' + ys(o.target) + '" y2="' + ys(o.target) + '"><title>Target ' + o.target + '%</title></line>';
    var pts = [], seg = [];
    o.data.forEach(function (v, i) { if (v === null || v === undefined) { if (seg.length) pts.push(seg); seg = []; } else seg.push([xs(i), ys(v), v, i]); }); if (seg.length) pts.push(seg);
    var kl = o.kelas || 'a';
    pts.forEach(function (sg) {
      if (sg.length > 1) { s += '<path class="ar-a" d="M' + sg[0][0] + ' ' + (H - B) + ' L' + sg.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L') + ' L' + sg[sg.length - 1][0] + ' ' + (H - B) + 'Z"/>'; s += '<path class="ln-' + kl + '" d="M' + sg.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L') + '"/>'; }
      sg.forEach(function (p) { s += '<circle class="dot-a" cx="' + p[0] + '" cy="' + p[1] + '" r="4.5"><title>' + esc(o.labels[p[3]]) + ': ' + p[2] + '%</title></circle>'; });
    });
    var skip = n > 8 && W < 500 ? 2 : 1;
    o.labels.forEach(function (l, i) { if (i % skip === 0) s += '<text x="' + xs(i) + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(l) + '</text>'; });
    if (!pts.length) s += '<text x="' + W / 2 + '" y="' + H / 2 + '" text-anchor="middle">Belum ada data pada periode ini</text>';
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.nama || 'Grafik garis') + '">' + s + '</svg>';
  },
  /** rows:[{jenjang,n}] */
  donat: function (rows, total) {
    var R = 90, r = 60, cx = 110, cy = 110, s = '', a0 = -Math.PI / 2;
    if (!total) return '<svg class="chart" viewBox="0 0 220 220" style="max-width:220px"><circle cx="110" cy="110" r="75" fill="none" stroke="var(--bd)" stroke-width="30"/><text x="110" y="115" text-anchor="middle">Belum ada data</text></svg>';
    rows.forEach(function (d, i) {
      if (!d.n) return; var f = d.n / total, a1 = a0 + f * Math.PI * 2 - (f === 1 ? 0.0001 : 0), big = a1 - a0 > Math.PI ? 1 : 0;
      var p = function (rad, a) { return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; }, A = p(R, a0), B = p(R, a1), C = p(r, a1), D = p(r, a0);
      s += '<path d="M' + A + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + B + ' L' + C + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + D + 'Z" fill="' + PALET_DONAT[i % 6] + '"><title>' + esc(d.jenjang) + ': ' + d.n + ' (' + Math.round(f * 100) + '%)</title></path>'; a0 = a1;
    });
    s += '<text x="110" y="112" text-anchor="middle" style="font-size:24px;font-weight:700;fill:var(--tx)">' + angkaID(total) + '</text><text x="110" y="132" text-anchor="middle" style="font-size:12px">Generus</text>';
    return '<svg class="chart" viewBox="0 0 220 220" style="max-width:220px;margin:0 auto" role="img" aria-label="Diagram donat sebaran generus">' + s + '</svg>';
  },
  legendaDonat: function (rows, total) {
    return '<div class="col" style="gap:10px;font-size:13px">' + rows.map(function (d, i) {
      return '<div class="row sb"><span class="row"><i style="width:12px;height:12px;border-radius:50%;background:' + PALET_DONAT[i % 6] + '"></i>' + esc(d.jenjang) + '</span><b>' + (total ? Math.round(d.n / total * 100) : 0) + '% <span class="muted" style="font-weight:400">(' + d.n + ')</span></b></div>';
    }).join('') + '</div>';
  },
  /** rows:[{bulan,Rencana,Berjalan,Selesai}] */
  tumpuk: function (rows, w) {
    var W = this.W(w || 540), H = 250, L = 30, R = 10, T = 12, B = 32, n = rows.length, gw = (W - L - R) / n, bw = Math.min(26, gw * .6), mx = Math.max(2, Math.max.apply(null, rows.map(function (r) { return r.Rencana + r.Berjalan + r.Selesai; }))), s = '';
    for (var v = 0; v <= mx; v += Math.ceil(mx / 4)) { var y = T + (H - T - B) * (1 - v / mx); s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + v + '</text>'; }
    var kl = [['Selesai', 'c-a'], ['Berjalan', 'c-b'], ['Rencana', 'c-g']];
    rows.forEach(function (r, i) {
      var cx = L + gw * i + gw / 2, yb = H - B;
      kl.forEach(function (k) { var v = r[k[0]]; if (!v) return; var h = (H - T - B) * v / mx; yb -= h; s += '<rect class="' + k[1] + '" x="' + (cx - bw / 2) + '" y="' + yb + '" width="' + bw + '" height="' + h + '" rx="2"><title>' + r.bulan + ' — ' + k[0] + ': ' + v + '</title></rect>'; });
      s += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle">' + r.bulan + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagram batang bertumpuk status program kerja">' + s + '</svg>';
  }
};
