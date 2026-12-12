/* Taraji Archives : Coupe du monde des clubs (coupe-du-monde-des-clubs.html). Données : assets/data/mondial.json (cdm_build.py, Wikipédia).
   Comparateur : chaque côté est un club (c:id), un pays (p:code) ou un continent (f:conf). */
(async () => {
  const $ = s => document.querySelector(s);
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = await fetch((window.TA_ROOT || '') + 'assets/data/mondial.json', { cache: 'no-cache' }).then(r => r.json());
  const EST = J.est;
  const PH = { barrage: ['Tour préliminaire', 'الدور التمهيدي', 8], r16: ['Huitièmes de finale', 'ثمن النهائي', 7], r2: ['Deuxième tour', 'الدور الثاني', 6.5], qf: ['Quarts de finale', 'ربع النهائي', 6.5],
    sf: ['Demi-finales', 'نصف النهائي', 4.5], p5: ['Match pour la 5e place', 'مباراة المركز الخامس', 6], p3: ['Match pour la 3e place', 'مباراة المركز الثالث', 4], final: ['Finale', 'النهائي', 1], poules: ['Phase de groupes', 'دور المجموعات', 9] };
  const ORDRE = ['poules', 'barrage', 'r16', 'r2', 'qf', 'p5', 'sf', 'p3', 'final'];
  // rang d'une participation (plus petit = mieux) et son libellé
  const RANG = { 1: ['Vainqueur', 'البطل'], 2: ['Finaliste', 'وصيف'], 3: ['3e', 'الثالث'], 4: ['4e', 'الرابع'], 4.5: ['Demi-finale', 'نصف النهائي'], 5: ['5e', 'الخامس'], 6: ['6e', 'السادس'], 6.5: ['Quarts', 'ربع النهائي'], 7: ['Huitièmes', 'ثمن النهائي'], 8: ['Tour préliminaire', 'الدور التمهيدي'], 9: ['Groupes', 'دور المجموعات'] };
  const nc = id => (J.c[id] ? J.c[id][AR ? 1 : 0] : id);
  const paysOf = id => (J.c[id] || [])[2] || '';
  const confOf = id => (J.p[paysOf(id)] || [])[2] || '';
  const np = p => (J.p[p] ? J.p[p][AR ? 1 : 0] : p), nf = f => (J.f[f] ? J.f[f][AR ? 1 : 0] : f);
  const COURT = { CAF: ['Afrique', 'إفريقيا'], AFC: ['Asie', 'آسيا'], UEFA: ['Europe', 'أوروبا'], CONMEBOL: ['Am. Sud', 'أم. الجنوبية'], CONCACAF: ['Am. Nord', 'أم. الشمالية'], OFC: ['Océanie', 'أوقيانوسيا'] };
  const nfc = f => (COURT[f] ? COURT[f][AR ? 1 : 0] : nf(f));
  const lab = k => k.startsWith('c:') ? nc(k.slice(2)) : k.startsWith('p:') ? np(k.slice(2)) : nf(k.slice(2));
  const inS = (k, id) => k.startsWith('c:') ? id === k.slice(2) : k.startsWith('p:') ? paysOf(id) === k.slice(2) : confOf(id) === k.slice(2);
  const sc = (a, b) => `${a}-${b}`;
  const fd = d => d ? d.split('-').reverse().join('/') : '';
  const pct = x => Math.round(100 * x) + ' %';
  const trio = (a, b, c) => AR ? `${a} · ${b} · ${c}` : `${a}-${b}-${c}`, duo = (a, b) => AR ? `${a} / ${b}` : `${a}-${b}`;
  // matchs : objet
  const MS = J.m.map((r, i) => ({ i, ed: r[0], d: r[1], ph: r[2], g: r[3], dom: r[4], ext: r[5], bd: r[6], be: r[7], prol: r[8], td: r[9], te: r[10], ville: r[11], vid: r[12], an: r[13] }));
  // vainqueur d'un match (tirs au but compris), '' = nul
  const win = m => m.bd > m.be ? m.dom : m.be > m.bd ? m.ext : (m.td != null && m.te != null && m.td !== m.te ? (m.td > m.te ? m.dom : m.ext) : '');
  const EDS = [...new Set(MS.map(m => m.ed))];
  let dep = EDS[0], fin = EDS[EDS.length - 1];
  const inP = m => m.ed >= dep && m.ed <= fin;
  // ---------------------------------------------------------------- rang de chaque club dans chaque édition
  const rangs = {};   // ed -> id -> rang
  EDS.forEach(ed => {
    const R = rangs[ed] = {};
    const E = MS.filter(m => m.ed === ed);
    const set = (id, r) => { if (R[id] == null || r < R[id]) R[id] = r; };
    E.forEach(m => [m.dom, m.ext].forEach(id => set(id, PH[m.ph] ? PH[m.ph][2] : 9)));
    E.forEach(m => { const w = win(m), l = w === m.dom ? m.ext : m.dom;
      if (m.ph === 'final' && w) { R[w] = 1; R[l] = 2; }
      if (m.ph === 'p3' && w) { R[w] = 3; R[l] = 4; }
      if (m.ph === 'p5' && w) { set(w, 5); } });
    E.filter(m => m.ph === 'final' && !win(m)).forEach(m => { R[m.dom] = Math.min(R[m.dom], 2); R[m.ext] = Math.min(R[m.ext], 2); });
  });
  // ---------------------------------------------------------------- statistiques d'un côté (club, pays ou continent)
  const stats = k => {
    const s = { pa: 0, j: 0, v: 0, n: 0, d: 0, bp: 0, bc: 0, t: 0, fi: 0, sf: 0, best: 99, bestEd: '', clubs: new Set() };
    MS.filter(inP).forEach(m => [[m.dom, m.bd, m.be], [m.ext, m.be, m.bd]].forEach(([id, a, b]) => {
      if (!inS(k, id)) return;
      s.j++; s.bp += a; s.bc += b; s.clubs.add(id);
      const w = win(m); if (w === id) s.v++; else if (!w) s.n++; else s.d++;
    }));
    EDS.filter(ed => ed >= dep && ed <= fin).forEach(ed => Object.entries(rangs[ed]).forEach(([id, r]) => {
      if (!inS(k, id)) return;
      s.pa++; if (r === 1) s.t++; if (r <= 2) s.fi++; if (r <= 4.5) s.sf++;
      if (r < s.best) { s.best = r; s.bestEd = ed; }
    }));
    return s;
  };
  // ---------------------------------------------------------------- sélecteurs de période
  const fillP = () => {
    $('#mdDep').innerHTML = EDS.map(e => `<option${e === dep ? ' selected' : ''}>${e}</option>`).join('');
    $('#mdFin').innerHTML = EDS.map(e => `<option${e === fin ? ' selected' : ''}>${e}</option>`).join('');
  };
  // ---------------------------------------------------------------- chiffres clés
  const kpi = () => {
    const M = MS.filter(inP), b = M.reduce((t, m) => t + m.bd + m.be, 0), c = new Set(M.flatMap(m => [m.dom, m.ext]));
    const eds = new Set(M.map(m => m.ed));
    $('#mdKpi').innerHTML = [[eds.size, L('éditions', 'نسخة')], [M.length, L('matchs', 'مباراة')], [b, L('buts', 'هدفًا')], [c.size, L('clubs', 'ناديًا')]]
      .map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
  };
  // ---------------------------------------------------------------- une ligne de match
  const row = (m, k, court) => {
    const flip = k && !inS(k, m.dom) && inS(k, m.ext);
    const [a, b, ga, gb, ta, tb] = flip ? [m.ext, m.dom, m.be, m.bd, m.te, m.td] : [m.dom, m.ext, m.bd, m.be, m.td, m.te];
    const w = win(m), r = !k ? '' : w === a ? 'w' : w ? 'l' : '';
    const extra = (m.prol ? ` <small>${L('a.p.', 'بعد التمديد')}</small>` : '') + (ta != null ? ` <small>(${L('t.a.b.', 'ترجيح')} ${sc(ta, tb)})</small>` : '');
    const liens = (m.vid ? `<a class="mv" href="mediatheque.html#v-${esc(m.vid)}" title="${L('Voir le match', 'شاهد المباراة')}">▶</a>` : '') + (m.an ? ` <a class="an" href="${esc(m.an)}" target="_blank" rel="noopener" title="${L('Analyse du match sur Taraji Analytics', 'تحليل المباراة على Taraji Analytics')}" aria-label="${L('Analyse du match', 'تحليل المباراة')}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M2 13h12v1.5H2zM3 8h2.4v4H3zm3.8-4h2.4v8H6.8zm3.8 2H13v6h-2.4z"/></svg></a>` : '');
    return `<tr>${court ? (m.g ? `<td>${m.g}</td>` : '') : `<td>${esc(m.ed)}</td><td>${esc(PH[m.ph] ? PH[m.ph][AR ? 1 : 0] : m.ph)}${m.g ? ' ' + m.g : ''}</td>`}<td>${esc(nc(a))}</td><td class="${r}"><b>${ga}-${gb}</b>${extra}</td><td>${esc(nc(b))}</td><td class="mv">${liens}</td></tr>`;
  };
  const table = (M, k, court) => M.length ? `<div class="afr-tw"><table class="afr-t mdl-l">${M.map(m => row(m, k, court)).join('')}</table></div>` : '';
  // ---------------------------------------------------------------- bloc symétrique (même style que le face-à-face)
  const hero = (na, nb, v, n, d, sub) => `<div class="vs-hero"><div class="vh-g"><div class="vh-n">${esc(na)}</div><div class="vh-vs">${L('VS', 'ضدّ')}</div><div class="vh-n">${esc(nb)}</div>
<div class="a"><b dir="ltr">${v}</b><span>${L('victoires', 'انتصارًا')}</span></div><div class="n"><b dir="ltr">${n}</b><span>${L('nuls', 'تعادلًا')}</span></div><div class="c"><b dir="ltr">${d}</b><span>${L('victoires', 'انتصارًا')}</span></div></div>
<div class="vh-bar"><i style="flex:${v};background:#D5AE55"></i><i style="flex:${n};background:#5a5250"></i><i style="flex:${d};background:#ff4b5c"></i></div><p class="vh-t">${v + n + d} ${L('matchs', 'مباراة')}${sub ? ' · ' + sub : ''}</p></div>`;
  // ---------------------------------------------------------------- l'Espérance
  const drawEst = () => {
    const k = 'c:' + EST, s = stats(k), M = MS.filter(m => inP(m) && (m.dom === EST || m.ext === EST));
    const eds = EDS.filter(ed => ed >= dep && ed <= fin && rangs[ed][EST] != null);
    const afr = Object.keys(J.c).filter(id => confOf(id) === 'CAF').map(id => [id, stats('c:' + id)]).filter(([, x]) => x.pa)
      .sort((a, b) => a[1].best - b[1].best || b[1].v - a[1].v || b[1].j - a[1].j);
    const ra = afr.findIndex(([id]) => id === EST) + 1;
    $('#mdEst').innerHTML = !M.length ? `<p>${L('Aucune participation sur cette période.', 'لا مشاركة في هذه الفترة.')}</p>` :
      `<div class="afr-kpi">${[[s.pa, L('participations', 'مشاركات')], [s.j, L('matchs', 'مباراة')], [trio(s.v, s.n, s.d), L('V-N-D', 'فوز · تعادل · هزيمة')], [duo(s.bp, s.bc), L('buts', 'أهداف له / عليه')], [RANG[s.best] ? RANG[s.best][AR ? 1 : 0] : '–', L('meilleur classement', 'أفضل ترتيب')], [ra ? ra + (AR ? '' : 'e') : '–', L('parmi les clubs africains', 'بين الأندية الإفريقية')]].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      <ul class="ext-rec mdl-eds">${eds.map(ed => `<li class="est"><span>${esc(ed)} · ${esc(J.e[ed] ? J.e[ed][AR ? 1 : 0] : '')}</span><b${RANG[rangs[ed][EST]][0].length > 6 ? ' class="long"' : ''}>${RANG[rangs[ed][EST]][AR ? 1 : 0]}</b><em>${M.filter(m => m.ed === ed).map(m => { const w = win(m); return w === EST ? L('V', 'ف') : w ? L('D', 'هـ') : L('N', 'ت'); }).join(' ')}</em></li>`).join('')}</ul>
      ${table(M, k)}<p class="src">${L('Classement parmi les clubs africains : meilleur résultat, puis victoires, puis matchs.', 'الترتيب بين الأندية الإفريقية: أفضل نتيجة، ثمّ الانتصارات، ثمّ المباريات.')}</p>`;
  };
  // ---------------------------------------------------------------- comparateur
  const opts = (sel) => {
    const g = (t, L2) => `<optgroup label="${esc(t)}">${L2.map(([v, l]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>`;
    const conf = Object.keys(J.f).map(f => ['f:' + f, nf(f)]);
    const pays = Object.keys(J.p).map(p => ['p:' + p, np(p)]).sort((a, b) => a[1].localeCompare(b[1]));
    const clubs = Object.keys(J.c).map(c => ['c:' + c, nc(c)]).sort((a, b) => a[1].localeCompare(b[1]));
    return g(L('Continents', 'القارّات'), conf) + g(L('Pays', 'البلدان'), pays) + g(L('Clubs', 'الأندية'), clubs);
  };
  const P = new URLSearchParams(location.search);
  let A = P.get('a') || 'f:CAF', Bk = P.get('b') || 'f:AFC';
  if (!/^[cpf]:/.test(A)) A = 'f:CAF'; if (!/^[cpf]:/.test(Bk)) Bk = 'f:AFC';
  const drawCmp = () => {
    $('#mdA').innerHTML = opts(A); $('#mdB').innerHTML = opts(Bk);
    const u = new URL(location); u.searchParams.set('a', A); u.searchParams.set('b', Bk); history.replaceState(null, '', u);
    if (A === Bk) { $('#mdCmp').innerHTML = `<p class="tool-sum">${L('Choisis deux côtés différents.', 'اختر جهتين مختلفتين.')}</p>`; return; }
    const H = MS.filter(m => inP(m) && ((inS(A, m.dom) && inS(Bk, m.ext)) || (inS(A, m.ext) && inS(Bk, m.dom))));
    let v = 0, n = 0, d = 0;
    H.forEach(m => { const w = win(m); if (!w) n++; else if (inS(A, w) && !inS(Bk, w)) v++; else d++; });
    const a = stats(A), b = stats(Bk);
    const lines = [[L('Participations', 'المشاركات'), a.pa, b.pa], [L('Matchs', 'المباريات'), a.j, b.j], [L('Victoires', 'الانتصارات'), a.v, b.v], [L('Nuls', 'التعادلات'), a.n, b.n, 0],
      [L('Défaites', 'الهزائم'), a.d, b.d, -1], [L('Buts marqués', 'الأهداف المسجّلة'), a.bp, b.bp], [L('Buts encaissés', 'الأهداف المقبولة'), a.bc, b.bc, -1],
      [L('% de victoires', 'نسبة الانتصارات'), a.j ? a.v / a.j : 0, b.j ? b.v / b.j : 0, 1, 1], [L('Titres', 'الألقاب'), a.t, b.t], [L('Finales', 'النهائيات'), a.fi, b.fi], [L('Demi-finales', 'أنصاف النهائي'), a.sf, b.sf],
      [L('Meilleur résultat', 'أفضل نتيجة'), a.best, b.best, -1, 2]].concat(A.startsWith('c:') && Bk.startsWith('c:') ? [] : [[L('Clubs', 'الأندية'), a.clubs.size, b.clubs.size]]);
    const fmt = (x, t, s) => t === 1 ? pct(x) : t === 2 ? (RANG[x] ? `${RANG[x][AR ? 1 : 0]}${s.bestEd ? ' (' + s.bestEd + ')' : ''}` : '–') : x;
    $('#mdCmp').innerHTML = (H.length ? hero(lab(A), lab(Bk), v, n, d, L('face à face', 'وجهًا لوجه')) : `<p class="tool-sum">${L('Jamais face à face sur cette période.', 'لم يلتقيا في هذه الفترة.')}</p>`)
      + `<div class="cmp-rows mdl-rows">${lines.map(([t, x, y, sens = 1, typ]) => { const wa = sens === 0 ? false : sens > 0 ? x > y : x < y, wb = sens === 0 ? false : sens > 0 ? y > x : y < x;
        return `<div class="cmp-row"><span class="a${wa ? ' win' : ''}">${fmt(x, typ, a)}</span><span class="lab">${t}</span><span class="b${wb ? ' win' : ''}">${fmt(y, typ, b)}</span></div>`; }).join('')}</div>`
      + (H.length ? `<h3>${L('Les matchs', 'المباريات')} (${H.length})</h3>` + table(H.slice().reverse(), A) : '');
  };
  // ---------------------------------------------------------------- continents
  const drawMx = () => {
    const F = Object.keys(J.f);
    const cell = (x, y) => { let v = 0, n = 0, d = 0; MS.filter(inP).forEach(m => { const cd = confOf(m.dom), ce = confOf(m.ext); if (!((cd === x && ce === y) || (cd === y && ce === x))) return; const w = win(m); if (!w) n++; else if (confOf(w) === x) v++; else d++; }); return [v, n, d]; };
    $('#mdMx').innerHTML = `<thead><tr><th></th>${F.map(f => `<th>${esc(nfc(f))}</th>`).join('')}</tr></thead><tbody>` + F.map(x => `<tr><th>${esc(nfc(x))}</th>${F.map(y => {
      if (x === y) return '<td class="mx-x">–</td>';
      const [v, n, d] = cell(x, y), t = v + n + d;
      if (!t) return '<td class="mx-0">·</td>';
      const p = v / t, h = p >= .5 ? `rgba(213,174,85,${.25 + .6 * (p - .5) * 2})` : `rgba(197,29,50,${.2 + .6 * (.5 - p) * 2})`;
      return `<td style="background:${h}"><a href="?a=f:${x}&b=f:${y}#comparer" data-a="f:${x}" data-b="f:${y}"><b>${pct(p)}</b><small>${trio(v, n, d)}</small></a></td>`; }).join('')}</tr>`).join('') + '</tbody>';
    // titres par continent
    const T = {}; EDS.filter(ed => ed >= dep && ed <= fin).forEach(ed => Object.entries(rangs[ed]).forEach(([id, r]) => { const f = confOf(id); T[f] = T[f] || [0, 0]; if (r === 1) T[f][0]++; if (r === 2) T[f][1]++; }));
    $('#mdTitres').innerHTML = `<h3>${L('Titres et finales par continent', 'الألقاب والنهائيات حسب القارّة')}</h3><div class="afr-kpi">${F.map(f => `<div><b dir="ltr">${(T[f] || [0])[0]}</b><span>${esc(nf(f))} · ${(T[f] || [0, 0])[1]} ${L('finales perdues', 'نهائي خاسر')}</span></div>`).join('')}</div>`;
  };
  // ---------------------------------------------------------------- classements
  const drawTab = () => {
    const niv = $('#mdNiv').value, cf = $('#mdConf').value, tri = $('#mdTri').value;
    let K = niv === 'c' ? Object.keys(J.c).map(c => 'c:' + c) : niv === 'p' ? Object.keys(J.p).map(p => 'p:' + p) : Object.keys(J.f).map(f => 'f:' + f);
    if (cf && niv !== 'f') K = K.filter(k => (k.startsWith('c:') ? confOf(k.slice(2)) : (J.p[k.slice(2)] || [])[2]) === cf);
    const R = K.map(k => [k, stats(k)]).filter(([, s]) => s.j).map(([k, s]) => [k, s, s.j ? s.v / s.j : 0]);
    R.sort((a, b) => (tri === 'pct' ? b[2] - a[2] : b[1][tri] - a[1][tri]) || b[1].t - a[1].t || a[1].best - b[1].best || b[1].v - a[1].v);
    $('#mdTab').innerHTML = `<thead><tr><th>#</th><th>${niv === 'c' ? L('Club', 'النادي') : niv === 'p' ? L('Pays', 'البلد') : L('Continent', 'القارّة')}</th><th>${L('Part.', 'مشاركات')}</th><th>${L('J', 'م')}</th><th>${L('V', 'ف')}</th><th>${L('N', 'ت')}</th><th>${L('D', 'هـ')}</th><th>${L('Buts', 'الأهداف')}</th><th>${L('Titres', 'الألقاب')}</th><th>${L('Meilleur', 'الأفضل')}</th></tr></thead><tbody>`
      + R.map(([k, s], i) => `<tr class="${k === 'c:' + EST ? 'est' : ''}"><td>${i + 1}</td><td><a href="?a=${encodeURIComponent(k)}&b=${encodeURIComponent(A === k ? Bk : A)}#comparer" data-k="${k}">${esc(lab(k))}</a></td><td>${s.pa}</td><td>${s.j}</td><td>${s.v}</td><td>${s.n}</td><td>${s.d}</td><td>${duo(s.bp, s.bc)}</td><td>${s.t}</td><td>${RANG[s.best] ? RANG[s.best][AR ? 1 : 0] : ''}</td></tr>`).join('') + '</tbody>';
  };
  // ---------------------------------------------------------------- édition par édition
  const drawEd = () => {
    const ed = $('#mdEd').value, M = MS.filter(m => m.ed === ed), R = rangs[ed];
    const pod = Object.entries(R).filter(([, r]) => r <= 4).sort((a, b) => a[1] - b[1]);
    const B = {}; J.b.forEach(g => { const m = MS[g[0]]; if (m.ed !== ed || g[4] === 'csc') return; const k = g[2] + '|' + g[1]; B[k] = (B[k] || 0) + 1; });
    const top = Object.entries(B).sort((a, b) => b[1] - a[1]); const tb = top.length ? top.filter(x => x[1] === top[0][1]) : [];
    let h = `<p>${L('Pays hôte', 'البلد المضيف')} : <b>${esc(J.e[ed] ? J.e[ed][AR ? 1 : 0] : '')}</b></p>`;
    h += `<ul class="ext-rec">${pod.map(([id, r]) => `<li class="${id === EST ? 'est' : ''}"><span>${RANG[r][AR ? 1 : 0]}</span><b class="long">${esc(nc(id))}</b><em>${esc(np(paysOf(id)))}</em></li>`).join('')}${tb.length ? `<li><span>${L('Meilleur buteur', 'الهدّاف')}</span><b>${tb[0][1]}</b><em>${tb.map(x => esc(x[0].split('|')[0]) + ' (' + esc(nc(x[0].split('|')[1])) + ')').join(', ')}</em></li>` : ''}</ul>`;
    ORDRE.forEach(ph => { const X = M.filter(m => m.ph === ph); if (X.length) h += `<h3>${PH[ph][AR ? 1 : 0]}</h3>` + table(X, null, 1); });
    $('#mdEdOut').innerHTML = h;
  };
  // ---------------------------------------------------------------- records (cartes sombres)
  const drawRec = () => {
    const M = MS.filter(inP); if (!M.length) { $('#mdRec').innerHTML = ''; return; }
    const card = (t, v, who, est) => `<li class="${est ? 'est' : ''}"><span>${t}</span><b${String(v).length > 7 ? ' class="long"' : ''}>${v}</b><em>${who}</em></li>`;
    const mx = (f) => { const b = Math.max(...M.map(f)); return [b, M.filter(m => f(m) === b)]; };
    const desc = m => `${esc(nc(m.dom))} ${m.bd}-${m.be} ${esc(nc(m.ext))} (${m.ed})`;
    const [ec, E1] = mx(m => Math.abs(m.bd - m.be)), [tt, E2] = mx(m => m.bd + m.be);
    const C = Object.keys(J.c).map(c => [c, stats('c:' + c)]);
    const best = (f) => { const b = Math.max(...C.map(([, s]) => f(s))); return [b, C.filter(([, s]) => f(s) === b).map(([c]) => c)]; };
    const [t1, T1] = best(s => s.t), [p1, P1] = best(s => s.pa), [j1, J1] = best(s => s.j), [v1, V1] = best(s => s.v);
    const B = {}; J.b.forEach(g => { const m = MS[g[0]]; if (!inP(m) || g[4] === 'csc') return; const k = g[2] + '|' + g[1]; B[k] = (B[k] || 0) + 1; });
    const top = Object.entries(B).sort((a, b) => b[1] - a[1]), tb = top.length ? top.filter(x => x[1] === top[0][1]) : [];
    const afr = C.filter(([c, s]) => confOf(c) === 'CAF' && s.pa).sort((a, b) => a[1].best - b[1].best || b[1].v - a[1].v)[0];
    const who = L2 => L2.map(c => esc(nc(c))).join(AR ? '، ' : ', ');
    $('#mdRec').innerHTML = [
      card(L('Plus large victoire', 'أكبر فوز'), `${ec} ${L('buts d\'écart', 'أهداف فارق')}`, E1.map(desc).join(' · ')),
      card(L('Match le plus prolifique', 'أغزر مباراة تهديفًا'), `${tt} ${L('buts', 'أهداف')}`, E2.map(desc).join(' · ')),
      card(L('Plus de titres', 'أكثر الألقاب'), t1, who(T1)),
      card(L('Plus de participations', 'أكثر المشاركات'), p1, who(P1), P1.includes(EST)),
      card(L('Plus de matchs', 'أكثر المباريات'), j1, who(J1), J1.includes(EST)),
      card(L('Plus de victoires', 'أكثر الانتصارات'), v1, who(V1), V1.includes(EST)),
      tb.length ? card(L('Meilleur buteur', 'الهدّاف التاريخي'), tb[0][1], tb.map(x => esc(x[0].split('|')[0]) + ' (' + esc(nc(x[0].split('|')[1])) + ')').join(', ')) : '',
      afr ? card(L('Meilleur club africain', 'أفضل نادٍ إفريقي'), RANG[afr[1].best][AR ? 1 : 0], esc(nc(afr[0])) + ' (' + afr[1].bestEd + ')', afr[0] === EST) : ''].join('');
  };
  // ---------------------------------------------------------------- tout
  const all = () => { kpi(); drawEst(); drawCmp(); drawMx(); drawTab(); drawRec(); };
  fillP();
  $('#mdConf').innerHTML = `<option value="">${L('Tous', 'الكلّ')}</option>` + Object.keys(J.f).map(f => `<option value="${f}">${esc(nf(f))}</option>`).join('');
  $('#mdEd').innerHTML = EDS.slice().reverse().map(e => `<option>${e}</option>`).join('');
  $('#mdDep').onchange = () => { dep = $('#mdDep').value; if (dep > fin) fin = dep; fillP(); all(); };
  $('#mdFin').onchange = () => { fin = $('#mdFin').value; if (fin < dep) dep = fin; fillP(); all(); };
  $('#mdA').onchange = () => { A = $('#mdA').value; drawCmp(); };
  $('#mdB').onchange = () => { Bk = $('#mdB').value; drawCmp(); };
  $('#mdSwap').onclick = () => { [A, Bk] = [Bk, A]; drawCmp(); };
  ['#mdNiv', '#mdConf', '#mdTri'].forEach(s => { $(s).onchange = drawTab; });
  $('#mdEd').onchange = drawEd;
  const go = (a, b) => { A = a; Bk = b; drawCmp(); $('#comparer').scrollIntoView({ behavior: 'smooth' }); };
  $('#mdMx').onclick = e => { const x = e.target.closest('a[data-a]'); if (!x) return; e.preventDefault(); go(x.dataset.a, x.dataset.b); };
  $('#mdTab').onclick = e => { const x = e.target.closest('a[data-k]'); if (!x) return; e.preventDefault(); go(x.dataset.k, x.dataset.k === Bk ? A : Bk); };
  all(); drawEd();
})();
