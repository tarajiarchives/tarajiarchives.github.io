/* Taraji Archives — « Les rois de l'extérieur » : LdC à l'extérieur depuis 1964-65 (sans terrain neutre), tous les clubs.
   Données : assets/data/exterieur.json (build_exterieur.py). Paramètres d'adresse : ?c=club1,club2&dep=&fin= */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#exKpi')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  const pc = x => isFinite(x) ? (Math.round(1000 * x) / 10).toString().replace('.', AR ? '.' : ',') + (AR ? '%' : ' %') : '–';
  const dec = x => (Math.round(100 * x) / 100).toFixed(2).replace('.', AR ? '.' : ',');
  const COL = ['#B5121B', '#1f6feb', '#2e7d32', '#8e44ad'];
  const PALIERS = [10, 20, 30, 40, 50];
  fetch((window.TA_ROOT || '') + 'assets/data/exterieur.json', { cache: 'no-cache' }).then(r => r.json()).then(J => {
    const nom = c => (J.noms[c] || [c, c])[AR ? 1 : 0];
    const pays = c => (J.pays[c] || ['', ''])[AR ? 1 : 0];
    const ed = i => sa(J.eds[i]);
    const tour = i => (J.tours[i] || ['', ''])[AR ? 1 : 0];
    const dt = (x) => {
      if (!x[1]) return ed(x[0]);
      const [y, m, d] = x[1].split('-');
      return sa(`${d}/${m}/${y}`);
    };
    const score = (x, c) => AR ? `${esc(nom(x[3]))} ${x[4]} – ${x[5]} ${esc(nom(c))}` : `${esc(nom(x[3]))} ${x[4]}-${x[5]} ${esc(nom(c))}`;
    const ids = Object.keys(J.m);
    const tri = ids.slice().sort((a, b) => (J.top.indexOf(a) + 1 || 99) - (J.top.indexOf(b) + 1 || 99) || nom(a).localeCompare(nom(b)));
    const q = new URLSearchParams(location.search);
    const sDep = $('#exDep'), sFin = $('#exFin');
    sDep.innerHTML = sFin.innerHTML = J.eds.map((e, i) => `<option value="${i}">${esc(sa(e))}</option>`).join('');
    const qi = k => { const i = J.eds.indexOf(q.get(k)); return i >= 0 ? i : null; };
    sDep.value = qi('dep') ?? 0; sFin.value = qi('fin') ?? J.eds.length - 1;

    // ---------------------------------------------------------------- calcul d'un club sur la période
    const stats = c => {
      const d0 = +sDep.value, d1 = +sFin.value;
      const M = (J.m[c] || []).filter(x => x[0] >= d0 && x[0] <= d1);
      const s = { c, m: M.length, v: 0, n: 0, d: 0, bp: 0, bc: 0, pays: new Set(), paysV: new Set(), cum: [0], pal: {},
        best: null, worst: null, inv: 0, invA: null, invB: null, ser: 0, serA: null, serB: null, cur: 0, last: null, wins: [] };
      let inv = 0, ia = null, ser = 0, sa_ = null;
      M.forEach((x, i) => {
        const g = x[5] > x[4], nul = x[5] === x[4], p0 = pays(x[3]), p = p0 && p0 !== pays(c) ? p0 : '';
        s.bp += x[5]; s.bc += x[4]; if (p) s.pays.add(p);
        if (g) { s.v++; if (p) s.paysV.add(p); s.last = x; s.wins.push(x); if (PALIERS.includes(s.v)) s.pal[s.v] = [i + 1, x]; }
        else if (nul) s.n++; else s.d++;
        s.cum.push(s.v);
        const diff = x[5] - x[4];
        if (g && (!s.best || diff > s.best[5] - s.best[4] || (diff === s.best[5] - s.best[4] && x[5] > s.best[5]))) s.best = x;
        if (diff < 0 && (!s.worst || diff < s.worst[5] - s.worst[4] || (diff === s.worst[5] - s.worst[4] && x[4] > s.worst[4]))) s.worst = x;
        if (diff >= 0) { if (!inv) ia = x; inv++; if (inv > s.inv) { s.inv = inv; s.invA = ia; s.invB = x; } } else inv = 0;
        if (g) { if (!ser) sa_ = x; ser++; if (ser > s.ser) { s.ser = ser; s.serA = sa_; s.serB = x; } } else ser = 0;
      });
      s.cur = inv; s.pct = s.m ? s.v / s.m : NaN; s.sd = s.m ? (s.v + s.n) / s.m : NaN;
      s.np = s.pays.size; s.npv = s.paysV.size; s.np0 = s.np - s.npv; s.ppv = s.np ? s.npv / s.np : NaN;
      return s;
    };
    const all = () => ids.map(stats).filter(s => s.m > 0);

    // ---------------------------------------------------------------- sélection des clubs à comparer
    const def = (q.get('c') || '').split(',').filter(c => J.m[c]);
    const choix = def.length ? def.slice(0, 4) : [J.est, 'al-ahly', 'mamelodi-sundowns', 'wydad-ac'].filter(c => J.m[c]);
    while (choix.length < 4) choix.push('');
    $('#exSel').innerHTML = choix.map((c, i) => `<label><span style="color:${COL[i]}">●</span> <select data-i="${i}">${i ? `<option value="">—</option>` : ''}${tri.map(x => `<option value="${x}">${esc(nom(x))}</option>`).join('')}</select></label>`).join('');
    const sels = [...document.querySelectorAll('#exSel select')];
    sels.forEach((s, i) => { s.value = choix[i]; s.onchange = draw; });
    const sL = $('#exClubL');
    sL.innerHTML = tri.map(x => `<option value="${x}">${esc(nom(x))}</option>`).join(''); sL.value = J.est;
    sL.onchange = drawList;

    const span = (a, b) => a && b ? (a[0] === b[0] ? ed(a[0]) : `${ed(a[0])} → ${ed(b[0])}`) : '';

    // ---------------------------------------------------------------- l'Espérance
    function drawResume(A) {
      const E = A.find(s => s.c === J.est);
      if (!E) { $('#exKpi').innerHTML = ''; $('#exRangs').textContent = ''; return; }
      const k = (v, f, a) => `<div><b>${v}</b><span>${L(f, a)}</span></div>`;
      $('#exKpi').innerHTML = k(E.m, 'matchs à l\'extérieur', 'مباراة خارج الديار') + k(E.v, 'victoires', 'انتصارًا') + k(E.n, 'nuls', 'تعادلًا') + k(E.d, 'défaites', 'هزيمة') +
        k(pc(E.pct), 'de victoires', 'نسبة الانتصارات') + k(E.pays.size, 'pays visités', 'دولة') + k(E.inv, 'matchs sans défaite de suite (record)', 'مباراة متتالية دون هزيمة (رقم قياسي)');
      const rV = 1 + A.filter(s => s.v > E.v).length;
      const big = A.filter(s => s.m >= 50), rP = 1 + big.filter(s => s.pct > E.pct).length;
      const rI = 1 + A.filter(s => s.inv > E.inv).length;
      const rang = (r, f, a) => r === 1 ? `<b>${L('1<sup>re</sup>', 'الأوّل')}</b> ${L(f, a)}` : L(`<b>${r}<sup>e</sup></b> ${f}`, `<b>المرتبة ${sa(r)}</b> ${a}`);
      const vit = PALIERS.filter(p => E.pal[p]).pop();
      let fast = '';
      if (vit) {
        const R = A.filter(s => s.pal[vit]).sort((a, b) => a.pal[vit][0] - b.pal[vit][0]);
        const r = 1 + R.findIndex(s => s.c === J.est);
        fast = ` · ${L(`${vit} victoires en ${E.pal[vit][0]} matchs : `, `${sa(vit)} انتصارًا في ${sa(E.pal[vit][0])} مباراة: `)}${r === 1 ? L('<b>la plus rapide</b>', '<b>الأسرع</b>') : L(`<b>${r}<sup>e</sup></b> plus rapide`, `<b>المرتبة ${sa(r)}</b>`)}${R.length === 1 ? L(' (la seule à les atteindre)', ' (الوحيد الذي بلغها)') : ''}`;
      }
      $('#exRangs').innerHTML = `${L('En Afrique : ', 'في إفريقيا: ')}${rang(rV, 'pour les victoires', 'في عدد الانتصارات')} · ${rang(rP, 'au % de victoires (clubs avec 50 matchs ou plus)', 'في نسبة الانتصارات (الأندية التي لعبت 50 مباراة على الأقلّ)')} · ${rang(rI, 'pour la série sans défaite', 'في أطول سلسلة دون هزيمة')}${fast}`;
      const img = $('#exImg');
      img.onclick = null;
      img.replaceWith(img.cloneNode(true));
      const b = $('#exImg');
      if (window.TAcardButton) window.TAcardButton(b, () => {
        const lines = [];
        lines.push({ y: rV, t: rV === 1 ? 'الأوّل في إفريقيا في عدد الانتصارات خارج الديار' : `المرتبة ${rV} في إفريقيا في عدد الانتصارات خارج الديار` });
        lines.push({ y: pc(E.pct).replace(' ', ''), t: 'نسبة الانتصارات خارج الديار' });
        lines.push({ y: E.inv, t: 'مباراة متتالية دون هزيمة خارج الديار' });
        if (vit) lines.push({ y: E.pal[vit][0], t: `مباراة لبلوغ ${vit} انتصارًا خارج الديار` });
        lines.push({ y: E.pays.size, t: 'دولة زارها الترجي' });
        return { kicker: 'رابطة أبطال إفريقيا · خارج الديار', title: 'الترجي الرياضي التونسي', big: String(E.v), sub: `انتصارًا خارج الديار بين ${J.eds[sDep.value]} و${J.eds[sFin.value]}`, lines };
      }, 'esperance-exterieur');
    }

    // ---------------------------------------------------------------- comparateur
    function drawCmp(S) {
      if (!S.length) { $('#exCmp').innerHTML = ''; return; }
      const rows = [
        ['Matchs', 'المباريات', s => s.m, 0], ['Victoires', 'الانتصارات', s => s.v, 1], ['Nuls', 'التعادلات', s => s.n, 0], ['Défaites', 'الهزائم', s => s.d, -1],
        ['% de victoires', 'نسبة الانتصارات', s => s.pct, 1, pc], ['% sans défaite', 'نسبة المباريات دون هزيمة', s => s.sd, 1, pc],
        ['Buts marqués par match', 'معدّل الأهداف المسجّلة', s => s.m ? s.bp / s.m : NaN, 1, dec], ['Buts encaissés par match', 'معدّل الأهداف المقبولة', s => s.m ? s.bc / s.m : NaN, -1, dec],
        ['Pays visités (hors de son pays)', 'الدول التي زارها (خارج بلده)', s => s.np, 1], ['Pays avec au moins une victoire', 'دول انتصر فيها', s => s.npv, 1], ['Pays sans victoire', 'دول لم ينتصر فيها', s => s.np0, -1], ['% des pays visités avec une victoire', 'نسبة الدول التي انتصر فيها', s => s.ppv, 1, pc],
        ['Plus longue série sans défaite', 'أطول سلسلة دون هزيمة', s => s.inv, 1, (v, s) => `${v} <small>${span(s.invA, s.invB)}</small>`],
        ['Plus longue série de victoires', 'أطول سلسلة انتصارات', s => s.ser, 1, (v, s) => `${v} <small>${span(s.serA, s.serB)}</small>`],
        ['Série en cours sans défaite', 'السلسلة الحالية دون هزيمة', s => s.cur, 1],
        ...PALIERS.map(p => [`Matchs pour atteindre ${p} victoires`, `مباريات لبلوغ ${p} انتصارًا`, s => s.pal[p] ? s.pal[p][0] : NaN, -1, (v, s) => isFinite(v) ? `${v} <small>(${ed(s.pal[p][1][0])})</small>` : '–']),
        ['Plus large victoire', 'أكبر انتصار', s => s.best, null, (v, s) => v ? `${score(v, s.c)} <small>${ed(v[0])}</small>` : '–'],
        ['Plus lourde défaite', 'أثقل هزيمة', s => s.worst, null, (v, s) => v ? `${score(v, s.c)} <small>${ed(v[0])}</small>` : '–'],
        ['Dernière victoire', 'آخر انتصار', s => s.last, null, (v, s) => v ? `${score(v, s.c)} <small>${dt(v)}</small>` : '–'],
      ];
      const head = `<thead><tr><th></th>${S.map(s => `<th style="color:${COL[s.i]}">${esc(nom(s.c))}</th>`).join('')}</tr></thead>`;
      const body = rows.map(([f, a, get, dir, fmt]) => {
        const vals = S.map(get);
        let best = null;
        if (dir && S.length > 1) {
          const ok = vals.filter(v => typeof v === 'number' && isFinite(v));
          if (ok.length > 1) best = dir > 0 ? Math.max(...ok) : Math.min(...ok);
        }
        return `<tr><th>${L(f, a)}</th>${S.map((s, i) => { const v = vals[i]; const t = fmt ? fmt(v, s) : (isFinite(v) ? v : '–'); return `<td class="${best !== null && v === best ? 'best' : ''}">${t}</td>`; }).join('')}</tr>`;
      }).join('');
      $('#exCmp').innerHTML = head + '<tbody>' + body + '</tbody>';
    }

    // ---------------------------------------------------------------- course (courbes)
    function drawRace(S) {
      const box = $('#exRace');
      if (!S.length) { box.innerHTML = ''; return; }
      const W = 900, H = 440, ml = 46, mr = 150, mt = 16, mb = 40;
      const xm = Math.max(...S.map(s => s.m), 1), ym = Math.max(...S.map(s => s.v), 1);
      const X = i => ml + (W - ml - mr) * i / xm, Y = v => H - mb - (H - mt - mb) * v / ym;
      const stepX = xm > 120 ? 20 : xm > 50 ? 10 : 5, stepY = ym > 40 ? 10 : ym > 15 ? 5 : 2;
      let g = '';
      for (let v = 0; v <= ym; v += stepY) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" class="gr"/><text x="${ml - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
      for (let i = 0; i <= xm; i += stepX) g += `<text x="${X(i)}" y="${H - mb + 18}" text-anchor="middle">${i}</text>`;
      g += `<text x="${(ml + W - mr) / 2}" y="${H - 4}" text-anchor="middle" class="ax">${esc(L('matchs joués à l\'extérieur', 'المباريات خارج الديار'))}</text>`;
      const ends = S.map(s => ({ s, y: Y(s.v) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
      S.forEach(s => {
        const pts = s.cum.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
        g += `<polyline points="${pts}" fill="none" stroke="${COL[s.i]}" stroke-width="${s.c === J.est ? 3.5 : 2.2}" stroke-linejoin="round"/>`;
        const e = ends.find(z => z.s === s);
        g += `<circle cx="${X(s.m)}" cy="${Y(s.v)}" r="4" fill="${COL[s.i]}"/><text x="${X(s.m) + 8}" y="${e.y + 4}" fill="${COL[s.i]}" class="lb">${esc(nom(s.c))} · ${s.v}</text>`;
      });
      box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" dir="ltr" style="direction:ltr" role="img">${g}</svg>`;
    }

    // ---------------------------------------------------------------- les plus rapides
    function drawFast(A) {
      const html = PALIERS.map(p => {
        const R = A.filter(s => s.pal[p]).sort((a, b) => a.pal[p][0] - b.pal[p][0] || a.pal[p][1][0] - b.pal[p][1][0]);
        if (!R.length) return '';
        let T = R.slice(0, 5);
        const e = R.findIndex(s => s.c === J.est);
        const li = (s, r) => `<li class="${s.c === J.est ? 'est' : ''}"><span class="r">${r}</span> <a href="#comparer" data-c="${s.c}">${esc(nom(s.c))}</a> <b>${s.pal[p][0]}</b> <small>${L('matchs', 'مباراة')} · ${ed(s.pal[p][1][0])}</small></li>`;
        let out = T.map((s, i) => li(s, i + 1)).join('');
        if (e >= 5) out += `<li class="sep">…</li>` + li(R[e], e + 1);
        return `<div><h3>${L(`${p} victoires`, `${sa(p)} انتصارًا`)}</h3><p class="src">${L(`${R.length} club${R.length > 1 ? 's' : ''}`, `${sa(R.length)} ${R.length > 1 ? 'أندية' : 'نادٍ'}`)}</p><ol class="ext-fl">${out}</ol></div>`;
      }).join('');
      $('#exFast').innerHTML = html;
    }

    // ---------------------------------------------------------------- classement
    function drawTab(A) {
      const k = $('#exTri').value, mn = +$('#exMin').value;
      const R = A.filter(s => s.m >= mn).sort((a, b) => (b[k] - a[k]) || (b.v - a.v) || (b.pct - a.pct));
      $('#exTab').innerHTML = `<thead><tr><th>#</th><th>${L('Club', 'النادي')}</th><th>${L('Pays', 'البلد')}</th><th>${L('J', 'م')}</th><th>${L('V', 'ف')}</th><th>${L('N', 'ت')}</th><th>${L('D', 'هـ')}</th><th>${L('Buts', 'الأهداف')}</th><th>${L('% V', 'نسبة ف')}</th><th>${L('% sans déf.', 'دون هزيمة')}</th><th>${L('Pays visités', 'دول')}</th><th>${L('Pays gagnés', 'دول بانتصار')}</th></tr></thead><tbody>` +
        R.map((s, i) => `<tr class="${s.c === J.est ? 'est' : ''}" data-c="${s.c}"><td>${i + 1}</td><td><a href="#comparer" data-c="${s.c}">${esc(nom(s.c))}</a></td><td>${esc((J.pays[s.c] || ['', ''])[AR ? 1 : 0])}</td><td>${s.m}</td><td>${s.v}</td><td>${s.n}</td><td>${s.d}</td><td>${s.bp}-${s.bc}</td><td>${pc(s.pct)}</td><td>${pc(s.sd)}</td><td>${s.np}</td><td>${s.npv}</td></tr>`).join('') + '</tbody>';
    }

    // ---------------------------------------------------------------- dernières victoires d'un club
    function drawList() {
      const s = stats(sL.value);
      $('#exList').innerHTML = s.wins.slice(-10).reverse().map(x => `<li>${score(x, s.c)} <small>· ${esc(tour(x[2]))} · ${dt(x)}</small></li>`).join('') || `<li>${L('Aucune victoire à l\'extérieur sur la période.', 'لا انتصار خارج الديار في هذه الفترة.')}</li>`;
      $('#exCarte').href = `afrique-records.html?club=${encodeURIComponent(sL.value)}#terres`;
    }

    // ---------------------------------------------------------------- ajout d'un club à la comparaison (classement, plus rapides)
    document.addEventListener('click', e => {
      const a = e.target.closest('#exTab [data-c], #exFast [data-c], #exPays [data-c]');
      if (!a) return;
      const c = a.dataset.c;
      if (sels.some(s => s.value === c)) return;
      const libre = sels.find((s, i) => i && !s.value) || sels[3];
      libre.value = c; draw();
    });

    // ---------------------------------------------------------------- les records (tous les clubs, sur la période)
    function top(A, key, dir = 1, f = null) {
      const B = A.filter(f || (() => true)).filter(s => isFinite(s[key]));
      if (!B.length) return null;
      const best = dir > 0 ? Math.max(...B.map(s => s[key])) : Math.min(...B.map(s => s[key]));
      return { v: best, c: B.filter(s => s[key] === best).map(s => s.c) };
    }
    function drawRecords(A) {
      const P = PALIERS.map(p => { const R = A.filter(s => s.pal[p]).sort((a, b) => a.pal[p][0] - b.pal[p][0]); return R.length ? [p, R[0]] : null; }).filter(Boolean);
      const items = [
        ['Plus de victoires à l\'extérieur', 'أكثر الانتصارات خارج الديار', top(A, 'v')],
        ['Plus de buts marqués à l\'extérieur', 'أكثر الأهداف خارج الديار', top(A, 'bp')],
        ['Plus de matchs à l\'extérieur', 'أكثر المباريات خارج الديار', top(A, 'm')],
        ['Meilleur % de victoires (100 matchs ou plus)', 'أفضل نسبة انتصارات (100 مباراة على الأقلّ)', top(A, 'pct', 1, s => s.m >= 100), pc],
        ['Meilleur % de victoires (30 matchs ou plus)', 'أفضل نسبة انتصارات (30 مباراة على الأقلّ)', top(A, 'pct', 1, s => s.m >= 30), pc],
        ['Plus longue série sans défaite', 'أطول سلسلة دون هزيمة', top(A, 'inv')],
        ['Plus longue série de victoires', 'أطول سلسلة انتصارات', top(A, 'ser')],
        ['Plus de pays visités', 'أكثر الدول زيارة', top(A, 'np')],
        ['Plus de pays avec une victoire', 'أكثر الدول التي انتصر فيها', top(A, 'npv')],
        ...P.map(([p, s]) => [`Le plus rapide à ${p} victoires`, `الأسرع إلى ${p} انتصارًا`, { v: s.pal[p][0], c: [s.c] }, v => `${v} ${L('matchs', 'مباراة')}`]),
      ].filter(x => x[2]);
      $('#exRec').innerHTML = items.map(([f, a, r, fmt]) => `<li class="${r.c.includes(J.est) ? 'est' : ''}"><span>${L(f, a)}</span>${(v => `<b${String(v).length > 7 ? ' class="long"' : ''}>${v}</b>`)(fmt ? fmt(r.v) : r.v)}<em>${r.c.map(c => esc(nom(c))).join(AR ? '، ' : ', ').replace(/, ([^,]*)$/, L(' et $1', '، $1'))}</em></li>`).join('');
    }
    function drawPays(A) {
      const B = A.filter(s => s.m >= 20);
      const card = (f, a, key, dir, fmt) => {
        const R = B.slice().sort((x, y) => dir * (y[key] - x[key]) || y.m - x.m).slice(0, 8);
        return `<div><h3>${L(f, a)}</h3><ol class="ext-fl">${R.map((s, i) => `<li class="${s.c === J.est ? 'est' : ''}"><span class="r">${i + 1}</span> <a href="#comparer" data-c="${s.c}">${esc(nom(s.c))}</a> <b>${fmt ? fmt(s[key]) : s[key]}</b> <small>${s.npv}/${s.np}</small></li>`).join('')}</ol></div>`;
      };
      $('#exPays').innerHTML = card('Pays visités', 'الدول التي زارها', 'np', 1) + card('Pays avec une victoire', 'دول انتصر فيها', 'npv', 1) +
        card('Pays sans victoire', 'دول لم ينتصر فيها', 'np0', 1) + card('% des pays avec une victoire', 'نسبة الدول التي انتصر فيها', 'ppv', 1, pc);
    }

    function draw() {
      if (+sFin.value < +sDep.value) sFin.value = sDep.value;
      const A = all();
      const S = sels.map((s, i) => s.value ? Object.assign(stats(s.value), { i }) : null).filter(Boolean);
      drawRecords(A); drawPays(A); drawResume(A); drawCmp(S); drawRace(S); drawFast(A); drawTab(A); drawList();
      const u = new URL(location);
      u.searchParams.set('c', sels.map(s => s.value).filter(Boolean).join(','));
      +sDep.value ? u.searchParams.set('dep', J.eds[sDep.value]) : u.searchParams.delete('dep');
      +sFin.value !== J.eds.length - 1 ? u.searchParams.set('fin', J.eds[sFin.value]) : u.searchParams.delete('fin');
      history.replaceState(null, '', u);
    }
    sDep.onchange = sFin.onchange = draw;
    $('#exTri').onchange = $('#exMin').onchange = () => drawTab(all());
    draw();
  });
})();
