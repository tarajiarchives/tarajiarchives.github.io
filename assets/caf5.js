/* Taraji Archives — Classement CAF sur 5 ans : carte, barres, « qui porte son pays », saisons, historique, simulateur */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  if (!$('#c5Bars')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const pc = x => Math.round(100 * x) + (AR ? '%' : ' %');
  const ord = r => AR ? String(r) : r + (r === 1 ? '<sup>re</sup>' : '<sup>e</sup>');
  const ordT = r => AR ? String(r) : r + (r === 1 ? 're' : 'e');
  const sa = x => AR ? '\u2066' + x + '\u2069' : x;   // saison isolée en arabe
  const isEst = n => /^Espérance/.test(n);
  const sy = s => +s.slice(0, 4), sNext = (s, k = 1) => { const y = sy(s) + k; return y + '-' + String((y + 1) % 100).padStart(2, '0'); };
  const SVG = (w, h, inner, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" dir="ltr" style="direction:ltr" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

  fetch((window.TA_ROOT || '') + 'assets/data/caf5.json', { cache: 'no-cache' }).then(r => r.json()).then(J => {
    const P = J.pays, CUR = J.cur, NXT = J.nxt;
    const pn = c => P[c] ? (AR ? P[c][1] : P[c][0]) : c;
    const kn = k => AR ? k[1] : k[0];
    const keys = Object.keys(J.cycles).sort((a, b) => sy(b) - sy(a));
    // points bruts par saison et par pays (cycle le plus récent qui contient la saison)
    const SP = {}, EP = {};
    keys.slice().reverse().forEach(c => {
      const C = J.cycles[c];
      C.f.forEach(f => {
        SP[f.c] = SP[f.c] || {};
        C.s.forEach((s, i) => { SP[f.c][s] = { cl: f.cl[i], cc: f.cc[i], v: f.cl[i] + f.cc[i] }; });
        if (f.c === 'TUN') { const e = f.k.find(k => isEst(k[0])); if (e) C.s.forEach((s, i) => { EP[s] = e[2][i]; }); }
      });
    });
    const raw = (c, s) => (SP[c] && SP[c][s]) ? SP[c][s].v : 0;
    let cyc = new URLSearchParams(location.search).get('cycle');
    if (!J.cycles[cyc]) cyc = CUR;

    // ---------------------------------------------------------------- sélecteur de cycle
    const lab = c => c === CUR ? L('En vigueur', 'المعتمد حاليًا') : c === NXT ? L('En direct', 'مباشر') : L('Précédent', 'السابق');
    const nav = $('#cycles');
    nav.innerHTML = `<span>${L('Classement pour la saison', 'الترتيب الخاصّ بموسم')}</span>` + keys.map(c =>
      `<button type="button" data-c="${c}" class="${c === NXT ? 'live' : ''}"><b>${sa(c)}</b><small>${lab(c)}</small></button>`).join('');
    nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; cyc = b.dataset.c; const u = new URL(location);
      cyc === CUR ? u.searchParams.delete('cycle') : u.searchParams.set('cycle', cyc); history.replaceState(null, '', u); draw(); };

    // ---------------------------------------------------------------- carte
    const map = $('#c5Map');
    map.innerHTML = SVG(J.carte.w, J.carte.h, Object.entries(J.carte.p).map(([c, d]) =>
      `<path d="${d}" data-c="${c}" class="${c === 'ESH' ? 'esh' : ''}"><title>${esc(pn(c))}</title></path>`).join('') + '<g class="lbl"></g>', 'c5-svgmap');
    const showPays = (f, C) => {
      const box = $('#c5Pays');
      if (!f) { box.innerHTML = `<p class="c5-hint">${L('Touche un pays sur la carte.', 'المس دولة على الخريطة.')}</p>`; return; }
      const sum = f.k.reduce((a, k) => a + k[3], 0), rest = Math.max(0, f.t - sum);
      box.innerHTML = `<h3>${esc(pn(f.c))}</h3><p class="big">${ord(f.r)} · <b>${nf(f.t)}</b> ${L('pts', 'نقطة')}</p>
        <p class="slot ${f.r <= 12 ? 'ok' : ''}">${f.r <= 12 ? L('2 clubs par compétition', 'ناديان في كلّ مسابقة') : L('1 club par compétition', 'نادٍ واحد في كلّ مسابقة')}</p>
        <ul>${f.k.map(k => `<li class="${isEst(k[0]) ? 'est' : ''}"><span>${esc(kn(k))}</span><b>${nf(k[3])}</b><i style="width:${(100 * k[3] / f.t).toFixed(1)}%"></i></li>`).join('')}
        ${rest > 0.01 ? `<li class="oth"><span>${L('autres clubs', 'أندية أخرى')}</span><b>${nf(rest)}</b><i style="width:${(100 * rest / f.t).toFixed(1)}%"></i></li>` : ''}</ul>`;
    };
    map.onclick = e => { const p = e.target.closest('path'); if (!p) return; const f = J.cycles[cyc].f.find(x => x.c === p.dataset.c);
      $$('#c5Map path.sel').forEach(x => x.classList.remove('sel')); p.classList.add('sel'); showPays(f || { c: p.dataset.c, r: '–', t: 0, k: [] }); };
    const drawMap = C => {
      const R = Object.fromEntries(C.f.map(f => [f.c, f]));
      const g = map.querySelector('.lbl'); let lbl = '';
      map.querySelectorAll('path').forEach(p => {
        const f = R[p.dataset.c]; p.removeAttribute('style'); p.classList.remove('q', 'tun', 'lo');
        if (!f || p.dataset.c === 'ESH') return;
        if (f.c === 'TUN') p.classList.add('tun');
        else if (f.r <= 12) { p.classList.add('q'); p.style.setProperty('--t', (1 - (f.r - 1) / 14).toFixed(2)); }
        else if (f.t > 0) p.classList.add('lo');
        if (f.r <= 12) { const b = p.getBBox(); lbl += `<text x="${b.x + b.width / 2}" y="${b.y + b.height / 2 + 6}" class="${f.c === 'TUN' ? 'tun' : ''}">${f.r}</text>`; }
      });
      g.innerHTML = lbl;
      const s = map.querySelector('path.sel'); showPays(s ? R[s.dataset.c] : R.TUN);
      if (!s) map.querySelector('path[data-c="TUN"]').classList.add('sel');
    };

    // ---------------------------------------------------------------- barres des fédérations
    let tout = false;
    const segs = (f, mx) => {
      const w = v => (100 * v / mx).toFixed(2) + '%';
      if (f.c === 'TUN') { const e = f.k.find(k => isEst(k[0])); const ev = e ? e[3] : 0;
        return `<i class="seg est" style="width:${w(ev)}" title="${esc(e ? kn(e) : '')}"></i><i class="seg tn" style="width:${w(f.t - ev)}"></i>`; }
      const top = f.k.slice(0, 3), s = top.reduce((a, k) => a + k[3], 0);
      return top.map((k, i) => `<i class="seg s${i + 1}" style="width:${w(k[3])}" title="${esc(kn(k))} : ${nf(k[3])}"></i>`).join('') + (f.t - s > 0.01 ? `<i class="seg s4" style="width:${w(f.t - s)}"></i>` : '');
    };
    const drawBars = C => {
      const F = C.f.slice().sort((a, b) => a.r - b.r), mx = F[0].t, n = tout ? F.length : Math.min(20, F.length);
      let h = '';
      F.slice(0, n).forEach((f, i) => {
        const mv = f.p == null ? '' : f.p > f.r ? `<em class="up">▲${f.p - f.r}</em>` : f.p < f.r ? `<em class="dn">▼${f.r - f.p}</em>` : '<em>=</em>';
        const c1 = f.k[0];
        h += `<details class="c5-row ${f.c === 'TUN' ? 'tun' : ''} ${f.r <= 12 ? 'q' : ''}"><summary><span class="rk">${f.r}</span><span class="mv">${mv}</span><span class="nm">${esc(pn(f.c))}<small>${c1 ? esc(kn(c1)) + ' ' + pc(c1[3] / f.t) : ''}</small></span><span class="tr">${segs(f, mx)}</span><b class="pt">${nf(f.t)}</b></summary>
          <div class="c5-det"><table><thead><tr><th>${L('Club', 'النادي')}</th>${C.s.map((s, j) => `<th>${sa(s)}<small>×${j + 1}</small></th>`).join('')}<th>${L('Total', 'المجموع')}</th></tr></thead><tbody>
          ${f.k.map(k => `<tr class="${isEst(k[0]) ? 'est' : ''}"><td>${esc(kn(k))}</td>${k[2].map(v => `<td>${nf(v)}</td>`).join('')}<td><b>${nf(k[3])}</b></td></tr>`).join('')}
          <tr class="fed"><td>${esc(pn(f.c))}</td>${C.s.map((s, j) => `<td>${nf(f.cl[j] + f.cc[j])}</td>`).join('')}<td><b>${nf(f.t)}</b></td></tr></tbody></table></div></details>`;
        if (f.r <= 12 && (F[i + 1] && F[i + 1].r > 12)) h += `<div class="c5-cut"><span>▲ ${L('2 clubs par compétition', 'ناديان في كلّ مسابقة')}</span><span>▼ ${L('1 club', 'نادٍ واحد')}</span></div>`;
      });
      if (F.length > 20) h += `<button type="button" class="btn ghost c5-more">${tout ? L('Réduire', 'إخفاء') : L('Voir toutes les fédérations', 'كلّ الاتحادات') + ' (' + F.length + ')'}</button>`;
      h += `<p class="c5-leg"><span><i class="seg est"></i>${L('Espérance', 'الترجي')}</span><span><i class="seg tn"></i>${L('autres clubs tunisiens', 'بقية الأندية التونسية')}</span><span><i class="seg s1"></i><i class="seg s2"></i><i class="seg s3"></i>${L('clubs n° 1, 2, 3 des autres pays', 'الأندية 1 و2 و3 في الدول الأخرى')}</span><span><i class="seg s4"></i>${L('autres clubs', 'أندية أخرى')}</span></p>`;
      $('#c5Bars').innerHTML = h;
      const m = $('#c5Bars .c5-more'); if (m) m.onclick = () => { tout = !tout; drawBars(C); };
    };

    // ---------------------------------------------------------------- qui porte son pays ?
    const drawPorte = C => {
      const Q = C.f.filter(f => f.r <= 12 && f.k.length && f.t > 0).map(f => ({ c: f.c, k: f.k[0], pts: f.k[0][3], part: f.k[0][3] / f.t, t: f.t })).sort((a, b) => b.part - a.part);
      $('#c5Porte').innerHTML = Q.map((q, i) => `<div class="c5-p ${q.c === 'TUN' ? 'tun' : ''}"><span class="rk">${i + 1}</span><span class="nm">${esc(pn(q.c))}<small>${esc(kn(q.k))} · ${nf(q.pts)} ${L('pts sur', 'من')} ${nf(q.t)}</small></span><span class="tr"><i style="width:${(100 * q.part).toFixed(1)}%"></i></span><b>${pc(q.part)}</b></div>`).join('');
      // nuage de points
      const W = 360, H = 270, x0 = 44, y0 = 18, x1 = W - 16, y1 = H - 36, my = Math.ceil(Math.max(...Q.map(q => q.pts)) / 10) * 10 + 5;
      const lo = Math.max(0, Math.floor(Math.min(...Q.map(q => q.part)) * 10) / 10 - .05);
      const X = p => x0 + (p - lo) / (1 - lo) * (x1 - x0), Y = v => y1 - v / my * (y1 - y0);
      let s = `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" class="ax"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" class="ax"/>`;
      for (let p = Math.ceil(lo * 10) / 10; p <= 1.001; p += .1) s += `<text x="${X(p)}" y="${y1 + 16}" class="tk" text-anchor="middle">${Math.round(p * 100)}%</text>`;
      for (let v = 0; v <= my; v += 20) s += `<text x="${x0 - 6}" y="${Y(v) + 4}" class="tk" text-anchor="end">${v}</text><line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" class="gd"/>`;
      Q.forEach(q => { const t = q.c === 'TUN'; s += `<circle cx="${X(q.part)}" cy="${Y(q.pts)}" r="${t ? 8 : 5}" class="${t ? 'tun' : 'pt'}"/><text x="${X(q.part) + (q.part > .7 ? -10 : 10)}" y="${Y(q.pts) + 4}" class="${t ? 'lt' : 'lb'}" text-anchor="${q.part > .7 ? 'end' : 'start'}">${esc(t ? kn(q.k) : pn(q.c))}</text>`; });
      s += `<text x="${(x0 + x1) / 2}" y="${H - 4}" class="at" text-anchor="middle">${L('part du club n° 1', 'نصيب النادي الأوّل')}</text>`;
      $('#c5Scatter').innerHTML = SVG(W, H, s, 'c5-sc-svg');
      const t = Q.findIndex(q => q.c === 'TUN'), tq = Q[t];
      const solos = Q.filter(q => q.part >= .7), best = solos.slice().sort((a, b) => b.pts - a.pts)[0];
      let txt = tq ? L(`La Tunisie est ${ordT(t + 1)} de ce classement : l'Espérance pèse ${pc(tq.part)} de ses points.`, `تونس في المرتبة ${t + 1} في هذا الترتيب: الترجي يمثّل ${pc(tq.part)} من نقاطها.`) : '';
      if (best && best.c === 'TUN') txt += ' ' + L(`Parmi les clubs qui apportent plus de 70 % des points de leur pays, c'est l'Espérance qui en a le plus (${nf(best.pts)}).`, `ومن بين الأندية التي تجلب أكثر من 70% من نقاط بلدانها، الترجي هو صاحب أكبر رصيد (${nf(best.pts)} نقطة).`);
      $('#c5PorteTxt').innerHTML = txt;
    };

    // ---------------------------------------------------------------- saisons de la Tunisie
    const drawSaisons = () => {
      const S = Object.keys(SP.TUN).sort((a, b) => sy(a) - sy(b));
      const W = 640, H = 260, x0 = 30, y1 = H - 40, y0 = 20, bw = (W - x0 - 10) / S.length;
      const my = Math.ceil(Math.max(...S.map(s => raw('TUN', s))) + 1);
      const Y = v => y1 - v / my * (y1 - y0);
      let g = '';
      for (let v = 0; v <= my; v += 2) g += `<line x1="${x0}" x2="${W - 6}" y1="${Y(v)}" y2="${Y(v)}" class="gd"/><text x="${x0 - 6}" y="${Y(v) + 4}" class="tk" text-anchor="end">${v}</text>`;
      S.forEach((s, i) => {
        const t = raw('TUN', s), e = Math.min(EP[s] || 0, t), x = x0 + i * bw + bw * .18, w = bw * .64, live = s === CUR;
        g += `<rect x="${x}" y="${Y(e)}" width="${w}" height="${y1 - Y(e)}" class="est${live ? ' live' : ''}"/><rect x="${x}" y="${Y(t)}" width="${w}" height="${Y(e) - Y(t)}" class="tn${live ? ' live' : ''}"/>`;
        g += `<text x="${x + w / 2}" y="${Y(t) - 6}" class="vl" text-anchor="middle">${nf(t)}${live ? '+' : ''}</text>`;
        if (e > .4) g += `<text x="${x + w / 2}" y="${Y(e / 2) + 4}" class="vi" text-anchor="middle">${nf(e)}</text>`;
        g += `<text x="${x + w / 2}" y="${y1 + 16}" class="tk" text-anchor="middle">${sa(s)}</text>${live ? `<text x="${x + w / 2}" y="${y1 + 30}" class="tk live" text-anchor="middle">${L('en cours', 'جارٍ')}</text>` : ''}`;
      });
      $('#c5Saisons').innerHTML = SVG(W, H, g, 'c5-col') + `<p class="c5-leg"><span><i class="seg est"></i>${L('Espérance', 'الترجي')}</span><span><i class="seg tn"></i>${L('autres clubs tunisiens', 'بقية الأندية التونسية')}</span></p>`;
    };

    // ---------------------------------------------------------------- historique des rangs
    const CMP = ['EGY', 'MAR', 'ALG', 'RSA'], on = new Set(['EGY', 'MAR']);
    const drawHist = () => {
      const S = J.hist.saisons, H0 = J.hist.pays;
      $('#c5Chips').innerHTML = CMP.filter(c => H0[c]).map(c => `<button type="button" data-c="${c}" class="${on.has(c) ? 'on' : ''} k${CMP.indexOf(c)}">${esc(pn(c))}</button>`).join('');
      $('#c5Chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; on.has(b.dataset.c) ? on.delete(b.dataset.c) : on.add(b.dataset.c); drawHist(); };
      const W = 680, H = 290, x0 = 34, x1 = W - 14, y0 = 18, y1 = H - 44, mr = 14;
      const X = i => x0 + i * (x1 - x0) / (S.length - 1), Y = r => y0 + (Math.min(r, mr) - 1) / (mr - 1) * (y1 - y0);
      let g = `<rect x="${x0}" y="${Y(12.5)}" width="${x1 - x0}" height="${y1 - Y(12.5) + 4}" class="out"/><text x="${x1 - 4}" y="${Y(13.4)}" class="tk" text-anchor="end">${L('hors des 12 premiers', 'خارج المراتب 12 الأولى')}</text>`;
      [1, 4, 8, 12].forEach(r => g += `<line x1="${x0}" x2="${x1}" y1="${Y(r)}" y2="${Y(r)}" class="gd"/><text x="${x0 - 6}" y="${Y(r) + 4}" class="tk" text-anchor="end">${r}</text>`);
      S.forEach((s, i) => { if (i % 2 === 0 || i === S.length - 1) g += `<text x="${X(i)}" y="${y1 + 18}" class="tk" text-anchor="middle">${sa(s.length > 4 ? s.slice(2) : s)}</text>`; });
      const line = (c, cls) => { const pts = (H0[c] || []).map((h, i) => h[1] ? [X(i), Y(h[1]), h[1]] : null);
        let d = '', st = false; pts.forEach(p => { if (!p) { st = false; return; } d += (st ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); st = true; });
        return `<path d="${d}" class="ln ${cls}"/>` + (c === 'TUN' ? pts.map(p => p ? `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" class="tun"/><text x="${p[0]}" y="${p[1] - 9}" class="vl" text-anchor="middle">${p[2]}</text>` : '').join('') : ''); };
      CMP.forEach((c, k) => { if (on.has(c)) g += line(c, 'k' + k); });
      g += line('TUN', 'tun');
      $('#c5Hist').innerHTML = SVG(W, H, g, 'c5-hist');
    };

    // ---------------------------------------------------------------- coefficients
    const drawCoef = C => { $('#c5Coef').dir = 'ltr'; $('#c5Coef').innerHTML = C.s.map((s, i) => `<div style="--k:${i + 1}"><b>×${i + 1}</b><span>${sa(s)}</span></div>`).join(''); };

    // ---------------------------------------------------------------- tableau complet
    const drawTable = C => {
      const F = C.f.slice().sort((a, b) => a.r - b.r);
      $('#c5Table').innerHTML = `<table class="a-table c5-t"><thead><tr><th>#</th><th class="l">${L('Fédération', 'الاتحاد')}</th>${C.s.map((s, j) => `<th>${sa(s)}<small>${L('LdC + CC', 'أبطال + كنفدرالية')} ×${j + 1}</small></th>`).join('')}<th>${L('Total', 'المجموع')}</th><th class="l">${L('Club n° 1', 'النادي الأوّل')}</th></tr></thead><tbody>` +
        F.map(f => `<tr class="${f.c === 'TUN' ? 'est' : ''} ${f.r <= 12 ? 'q' : ''}"><td>${f.r}</td><td class="l">${esc(pn(f.c))}</td>${C.s.map((s, j) => `<td>${nf(f.cl[j])} + ${nf(f.cc[j])}</td>`).join('')}<td><b>${nf(f.t)}</b></td><td class="l">${f.k[0] ? esc(kn(f.k[0])) + ' (' + nf(f.k[0][3]) + ')' : ''}</td></tr>`).join('') + '</tbody></table>';
    };

    // ---------------------------------------------------------------- simulateur
    const FUT = [0, 1, 2, 3, 4].map(k => sNext(CUR, k));
    const DONE = Object.keys(SP.TUN).filter(s => sy(s) < sy(CUR)).sort((a, b) => sy(b) - sy(a)).slice(0, 3);
    const avg = f => DONE.reduce((a, s) => a + f(s), 0) / DONE.length;
    const LDC = [[6, L('Titre', 'اللقب')], [5, L('Finale', 'النهائي')], [4, L('Demi-finale', 'نصف النهائي')], [3, L('Quart', 'ربع النهائي')], [2, L('3e de groupe', 'ثالث المجموعة')], [1, L('4e de groupe', 'رابع المجموعة')], [0, L('Éliminé avant', 'إقصاء مبكّر')]];
    const CC = [[5, L('Titre', 'اللقب')], [4, L('Finale', 'النهائي')], [3, L('Demi-finale', 'نصف النهائي')], [2, L('Quart', 'ربع النهائي')], [1, L('3e de groupe', 'ثالث المجموعة')], [0.5, L('4e de groupe', 'رابع المجموعة')], [0, L('Rien', 'لا شيء')]];
    const near = (opts, v) => opts.reduce((b, o) => Math.abs(o[0] - v) < Math.abs(b[0] - v) ? o : b)[0];
    const estCl = s => EP[s] || 0, tnCl = s => Math.max(0, (SP.TUN[s] ? SP.TUN[s].cl : 0) - estCl(s)), tnCc = s => SP.TUN[s] ? SP.TUN[s].cc : 0;
    const AV = { e: avg(estCl), t: avg(tnCl), c: avg(tnCc) };
    const cur0 = { e: estCl(CUR), t: tnCl(CUR), c: tnCc(CUR) };   // points déjà acquis cette saison
    const ROWS = [['e', L("Espérance (Ligue des champions)", 'الترجي (رابطة الأبطال)'), LDC], ['t', L('2e club tunisien (Ligue des champions)', 'النادي التونسي الثاني (رابطة الأبطال)'), LDC], ['c', L('Clubs tunisiens en Coupe de la Confédération', 'الأندية التونسية في كأس الكنفدرالية'), CC]];
    const PRE = {
      continue: [L("L'Espérance continue", 'الترجي يواصل'), () => ({ e: near(LDC, AV.e), t: near(LDC, AV.t), c: near(CC, AV.c) })],
      mou: [L('Coup de mou', 'تراجع'), () => ({ e: 0, t: near(LDC, AV.t), c: near(CC, AV.c) })],
      titres: [L("L'Espérance gagne tout", 'الترجي يفوز بكلّ شيء'), () => ({ e: 6, t: near(LDC, AV.t), c: near(CC, AV.c) })],
      rien: [L('Personne ne marque', 'لا أحد يسجّل'), () => ({ e: 0, t: 0, c: 0 })],
    };
    const opt = (o, sel, min) => o.map(([v, l]) => `<option value="${v}" ${v === sel ? 'selected' : ''} ${v < min - 1e-9 ? 'disabled' : ''}>${l} (${nf(v)})</option>`).join('');
    const setPreset = k => {
      const v = PRE[k][1]();
      $('#c5Inputs').innerHTML = `<div class="c5-ins">` + FUT.map(s => `<div class="c5-in"><h3>${sa(s)}${s === CUR ? `<small>${L('en cours', 'جارٍ')}</small>` : ''}</h3>` +
        ROWS.map(([id, label, o]) => { const min = s === CUR ? cur0[id] : 0, val = Math.max(v[id], min);
          return `<label>${label}</label><select data-r="${id}" data-s="${s}" aria-label="${esc(label)} ${s}">${opt(o, o.some(x => x[0] === val) ? val : near(o, val), min)}</select>`; }).join('') + '</div>').join('') + '</div>';
      $$('#c5Pre button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
      sim();
    };
    $('#c5Pre').innerHTML = Object.entries(PRE).map(([k, p]) => `<button type="button" data-k="${k}">${p[0]}</button>`).join('');
    $('#c5Pre').onclick = e => { const b = e.target.closest('button'); if (b) setPreset(b.dataset.k); };
    $('#c5Inputs').onchange = () => { $$('#c5Pre button').forEach(b => b.classList.remove('on')); sim(); };
    $$('input[name=c5o]').forEach(i => i.onchange = sim);
    function sim() {
      const mode = $('input[name=c5o]:checked').value;
      const tun = {}; FUT.forEach(s => { tun[s] = { e: 0, t: 0, c: 0 }; });
      $$('#c5Inputs select').forEach(x => { tun[x.dataset.s][x.dataset.r] = +x.value; });
      const codes = Object.keys(SP);
      const pts = (c, s) => {
        if (c === 'TUN' && tun[s]) return tun[s].e + tun[s].t + tun[s].c;
        if (!FUT.includes(s)) return raw(c, s);
        const base = s === CUR ? raw(c, s) : 0;
        return mode === 'zero' ? base : Math.max(base, DONE.reduce((a, d) => a + raw(c, d), 0) / DONE.length);
      };
      const out = FUT.map(s => {
        const cy = sNext(s), seas = [-4, -3, -2, -1, 0].map(k => sNext(s, k));
        const T = codes.map(c => ({ c, t: seas.reduce((a, x, i) => a + pts(c, x) * (i + 1), 0) })).sort((a, b) => b.t - a.t);
        const i = T.findIndex(x => x.c === 'TUN'), r = 1 + T.filter(x => x.t > T[i].t + 1e-9).length;
        const est = seas.reduce((a, x, k) => a + (tun[x] ? tun[x].e : estCl(x)) * (k + 1), 0);
        return { cy, r, t: T[i].t, est, T };
      });
      const lost = out.find(o => o.r > 12);
      $('#c5Out').innerHTML = `<p class="c5-verdict ${lost ? 'bad' : 'good'}">${lost
        ? L(`Avec ce scénario, la Tunisie perd sa deuxième place en Ligue des champions pour la saison <b>${sa(lost.cy)}</b> (${ordT(lost.r)}).`, `في هذا السيناريو، تفقد تونس مقعدها الثاني في رابطة الأبطال بداية من موسم <b>${sa(lost.cy)}</b> (المرتبة ${lost.r}).`)
        : L(`Avec ce scénario, la Tunisie garde ses deux clubs jusqu'en <b>${sa(out[out.length - 1].cy)}</b>.`, `في هذا السيناريو، تحافظ تونس على ناديين حتى موسم <b>${sa(out[out.length - 1].cy)}</b>.`)}</p>` +
        `<div class="c5-cards">${out.map(o => {
          const lo = Math.max(0, Math.min(o.r - 3, o.T.length - 7)), rows = o.T.slice(lo, lo + 7), mx = o.T[0].t;
          return `<div class="c5-card ${o.r <= 12 ? 'ok' : 'ko'}"><h3>${L('Classement', 'ترتيب')} ${sa(o.cy)}</h3><p class="big">${ord(o.r)}<small>${nf(o.t)} ${L('pts', 'نقطة')}</small></p>
          <p class="slot">${o.r <= 12 ? L('2 clubs ✓', 'ناديان ✓') : L('1 seul club ✗', 'نادٍ واحد فقط ✗')}</p>
          <p class="sh">${L("part de l'Espérance", 'نصيب الترجي')} : <b>${o.t > 0 ? pc(o.est / o.t) : '–'}</b></p>
          <ol class="lad" start="${lo + 1}">${rows.map((x, k) => `<li class="${x.c === 'TUN' ? 'tun' : ''} ${lo + k + 1 === 12 ? 'cut' : ''}"><span>${esc(pn(x.c))}</span><i style="width:${(100 * x.t / mx).toFixed(1)}%"></i><b>${nf(x.t)}</b></li>`).join('')}</ol></div>`;
        }).join('')}</div>`;
    }
    setPreset('continue');

    // ---------------------------------------------------------------- tout dessiner
    function draw() {
      const C = J.cycles[cyc];
      $$('#cycles button').forEach(b => b.classList.toggle('on', b.dataset.c === cyc));
      drawMap(C); drawBars(C); drawPorte(C); drawCoef(C); drawTable(C);
    }
    draw(); drawSaisons(); drawHist();
  });
})();
