/* Taraji Archives — Les joueurs de l'Espérance : plus capés, finales africaines, titres, records, fiche joueur */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  if (!$('#rk')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ًͯ-ْـ]/g, '').toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9ء-ي]/g, '');
  const COMP = { L1: L('Ligue 1', 'البطولة'), CUP: L('Coupe de Tunisie', 'كأس تونس'), LDC: L('Ligue des champions', 'رابطة الأبطال'),
    CC: L('Coupe de la Confédération', 'كأس الكونفدرالية'), SC: L('Supercoupe', 'الكأس الممتازة'), ARAB: L('Coupe arabe', 'البطولة العربية'), AUT: L('Autres', 'مسابقات أخرى') };
  const CSH = { L1: L('L1', 'البطولة'), CUP: L('Coupe', 'الكأس'), LDC: L('LdC', 'رابطة'), CC: L('CC', 'كونف.'), SC: L('Superc.', 'ممتازة'), ARAB: L('Arabe', 'عربية'), AUT: L('Autres', 'أخرى') };
  const POS = [['', L('Tous les postes', 'كلّ المراكز')], ['gardien', L('Gardiens', 'حرّاس المرمى')], ['défenseur', L('Défenseurs', 'المدافعون')], ['milieu', L('Milieux', 'لاعبو الوسط')], ['attaquant', L('Attaquants', 'المهاجمون')]];

  fetch((window.TA_ROOT || '') + 'assets/data/joueurs.json', { cache: 'no-cache' }).then(r => r.json()).then(D => {
    const J = D.j, S = D.s, C = D.c, A = D.a, FM = D.fm, FP = D.fp, TS = D.ts, T = D.t;
    const jn = i => (AR && J[i][1]) ? J[i][1] : J[i][0];
    const cn = c => (AR && c[1]) ? c[1] : c[0];
    const btn = i => `<button type="button" class="jo-j" data-j="${i}">${esc(jn(i))}</button>`;
    const opt = (v, t, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(t)}</option>`;
    const sum = (arr, f) => arr.reduce((t, x) => t + f(x), 0);
    const byJ = new Map(); A.forEach(a => { if (!byJ.has(a[0])) byJ.set(a[0], []); byJ.get(a[0]).push(a); });
    const titJ = new Map(); T.forEach(([j, s]) => { if (!titJ.has(j)) titJ.set(j, []); titJ.get(j).push(s); });
    const finJ = new Map(); FP.forEach(([f, j, t]) => { if (!finJ.has(j)) finJ.set(j, []); finJ.get(j).push([f, t]); });

    // ------------------------------------------------ chercher un joueur
    const q = $('#q'), qres = $('#qres');
    q.oninput = () => {
      const k = norm(q.value);
      if (k.length < 2) { qres.innerHTML = ''; return; }
      const hits = J.map((x, i) => i).filter(i => norm(J[i][0]).includes(k) || norm(J[i][1]).includes(k)).slice(0, 12);
      qres.innerHTML = hits.length ? hits.map(i => `<li>${btn(i)}</li>`).join('') : `<li class="jo-pres">${L('Aucun joueur trouvé.', 'لا يوجد لاعب بهذا الاسم.')}</li>`;
    };

    // ------------------------------------------------ classement des plus capés
    const F = { comp: '', a: 0, z: S.length - 1, pos: '', n: 30 };
    $('#filtres').innerHTML = `
      <label><span>${L('Compétition', 'المسابقة')}</span><select id="fc">${opt('', L('Toutes', 'كلّ المسابقات'), 1)}${C.filter(c => A.some(a => C[a[2]] === c)).map(c => opt(c, COMP[c])).join('')}</select></label>
      <label><span>${L('De', 'من')}</span><select id="fa">${S.map((s, i) => opt(i, sa(s), i === F.a)).join('')}</select></label>
      <label><span>${L('À', 'إلى')}</span><select id="fz">${S.map((s, i) => opt(i, sa(s), i === F.z)).join('')}</select></label>
      <label><span>${L('Poste', 'المركز')}</span><select id="fp">${POS.map(p => opt(p[0], p[1])).join('')}</select></label>`;
    function rank() {
      const tot = new Map();
      A.forEach(([j, s, c, n, g]) => {
        if (s < F.a || s > F.z || (F.comp && C[c] !== F.comp)) return;
        if (F.pos && J[j][5] !== F.pos) return;
        const t = tot.get(j) || [0, 0, new Set()]; t[0] += n; t[1] += g; if (n) t[2].add(s); tot.set(j, t);
      });
      const rows = [...tot.entries()].filter(([, t]) => t[0] > 0).sort((x, y) => y[1][0] - x[1][0] || y[1][1] - x[1][1]);
      let prev = null, r = 0;
      $('#rk').innerHTML = `<thead><tr><th class="r">#</th><th>${L('Joueur', 'اللاعب')}</th><th class="s">${L('Saisons', 'مواسم')}</th><th class="n">${L('Matchs', 'مباريات')}</th><th class="n">${L('Buts', 'أهداف')}</th></tr></thead><tbody>` +
        (rows.length ? rows.slice(0, F.n).map(([j, t], k) => { if (t[0] !== prev) { r = k + 1; prev = t[0]; }
          return `<tr><td class="r">${r}</td><td>${btn(j)}<small>${esc(AR ? (J[j][6] || '') : (J[j][5] || ''))}</small></td><td class="s">${t[2].size}</td><td class="n">${t[0]}</td><td class="n">${t[1]}</td></tr>`; }).join('')
          : `<tr><td colspan="5" class="vide">${L('Aucun joueur pour ces critères.', 'لا يوجد لاعب لهذه الاختيارات.')}</td></tr>`) + '</tbody>';
      $('#plus').hidden = rows.length <= F.n;
    }
    $('#fc').onchange = e => { F.comp = e.target.value; F.n = 30; rank(); };
    $('#fa').onchange = e => { F.a = +e.target.value; if (F.a > F.z) { F.z = F.a; $('#fz').value = F.z; } F.n = 30; rank(); };
    $('#fz').onchange = e => { F.z = +e.target.value; if (F.z < F.a) { F.a = F.z; $('#fa').value = F.a; } F.n = 30; rank(); };
    $('#fp').onchange = e => { F.pos = e.target.value; F.n = 30; rank(); };
    $('#plus').onclick = () => { F.n += 30; rank(); };

    // ------------------------------------------------ finales africaines
    const eds = [...new Set(FM.filter(m => m[7]).map(m => m[0]))];
    const estName = 'Espérance de Tunis';
    const legTxt = t => t === 'aller' ? L('aller', 'ذهاب') : t === 'retour' ? L('retour', 'إياب') : L('match unique', 'مباراة واحدة');
    $('#fins').innerHTML = eds.slice().reverse().map(ed => {
      const ms = FM.map((m, i) => [m, i]).filter(([m]) => m[0] === ed && m[7]);
      let gf = 0, ga = 0;
      ms.forEach(([m]) => { const h = m[2][0] === estName; gf += h ? m[4] : m[5]; ga += h ? m[5] : m[4]; });
      const legs = ms.map(([m, i]) => {
        const xi = FP.filter(p => p[0] === i && p[2]).map(p => btn(p[1])), sb = FP.filter(p => p[0] === i && !p[2]).map(p => btn(p[1]));
        return `<div class="jo-leg"><p>${esc(cn(m[2]))} <b dir="ltr">${sa(m[4] + '-' + m[5])}</b> ${esc(cn(m[3]))} <span>· ${legTxt(m[6])}${m[1] ? ' · ' + sa(m[1].split('-').reverse().join('/')) : ''}</span></p>
          <div class="xi">${xi.join(', ')}</div>${sb.length ? `<div class="sb">${L('Entrés en jeu', 'دخلوا بديلين')} : ${sb.join(', ')}</div>` : ''}</div>`;
      }).join('');
      const adv = ms[0][0][2][0] === estName ? ms[0][0][3] : ms[0][0][2];
      const won = D.won.includes(ed);
      return `<details class="jo-fin${won ? ' w' : ''}"><summary><h3>${sa(ed)} ${won ? `<span class="jo-cup">${L('Vainqueur', 'البطل')}</span>` : `<span class="jo-fl">${L('Finaliste', 'وصيف')}</span>`}</h3><p class="res">${L('contre', 'ضدّ')} ${esc(cn(adv))} · <b dir="ltr">${sa(gf + '-' + ga)}</b> ${L('sur l\'ensemble', 'في المجموع')}</p><span class="jo-open">${L('Voir les compositions', 'عرض التشكيلات')}</span></summary>${legs}</details>`;
    }).join('');
    const fe = [...finJ.entries()].map(([j, l]) => [j, l.length, l.filter(x => x[1]).length]).sort((x, y) => y[1] - x[1] || y[2] - x[2]).slice(0, 12);
    $('#finEst').innerHTML = fe.map(([j, n, t]) => `<li>${btn(j)}<small>${t} ${L('titulaire', 'أساسيًّا')}</small><b>${n}</b></li>`).join('');
    $('#finAfr').innerHTML = D.afr.map(([n, a, cl, k, j]) => `<li>${j >= 0 ? btn(j) : `<span class="jo-lk">${esc(AR && a ? a : n)}</span>`}<small>${esc(cl.map(cn).join(', '))}</small><b>${k}</b></li>`).join('');

    // ------------------------------------------------ titres
    let tn = 25;
    const tit = [...titJ.entries()].sort((x, y) => y[1].length - x[1].length || Math.min(...x[1]) - Math.min(...y[1]));
    function titres() {
      let prev = null, r = 0;
      $('#tit').innerHTML = `<thead><tr><th class="r">#</th><th>${L('Joueur et saisons championnes', 'اللاعب ومواسم التتويج')}</th><th class="n">${L('Titres', 'ألقاب')}</th></tr></thead><tbody>` +
        tit.slice(0, tn).map(([j, ss], k) => { if (ss.length !== prev) { r = k + 1; prev = ss.length; }
          return `<tr><td class="r">${r}</td><td>${btn(j)}<small>${ss.sort((a, b) => a - b).map(s => sa(TS[s])).join(' · ')}</small></td><td class="n">${ss.length}</td></tr>`; }).join('') + '</tbody>';
      $('#tplus').hidden = tit.length <= tn;
    }
    $('#tplus').onclick = () => { tn += 25; titres(); };

    // ------------------------------------------------ records
    const ci = c => C.indexOf(c);
    const totBy = (f) => { const m = new Map(); A.forEach(a => { if (f(a)) m.set(a[0], (m.get(a[0]) || 0) + a[3]); }); return m; };
    const golBy = (f) => { const m = new Map(); A.forEach(a => { if (f(a)) m.set(a[0], (m.get(a[0]) || 0) + a[4]); }); return m; };
    const top = (m, n = 8) => [...m.entries()].filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, n);
    const seasons = new Map(); A.forEach(a => { if (a[3]) { if (!seasons.has(a[0])) seasons.set(a[0], new Set()); seasons.get(a[0]).add(a[1]); } });
    const perSeasonTop = S.map((s, si) => { const m = totBy(a => a[1] === si); const t = top(m, 1)[0]; return t ? [si, t[0], t[1]] : null; }).filter(Boolean).reverse();
    const goalSeason = []; { const m = new Map(); A.forEach(a => { const k = a[0] + ':' + a[1]; m.set(k, (m.get(k) || 0) + a[4]); });
      [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8).forEach(([k, n]) => { const [j, s] = k.split(':').map(Number); goalSeason.push([j, s, n]); }); }
    const rec = (t, items, note) => `<div class="jo-rc"><h3>${t}</h3><ol class="jo-top">${items}</ol>${note ? `<p class="jo-note">${note}</p>` : ''}</div>`;
    const li = ([j, n], sub) => `<li>${btn(j)}${sub ? `<small>${sub}</small>` : ''}<b>${n}</b></li>`;
    $('#recs').innerHTML =
      rec(L('Le plus de saisons au club', 'أكثر عدد من المواسم مع الفريق'), [...seasons.entries()].map(([j, s]) => [j, s.size]).sort((x, y) => y[1] - x[1]).slice(0, 8).map(x => li(x)).join('')) +
      rec(L('Le plus de buts, toutes compétitions', 'الأكثر تسجيلًا في كلّ المسابقات'), top(golBy(() => 1)).map(x => li(x)).join('')) +
      rec(L('Le plus de matchs en Ligue des champions', 'الأكثر لعبًا في رابطة الأبطال'), top(totBy(a => a[2] === ci('LDC'))).map(x => li(x)).join('')) +
      rec(L('Le plus de matchs en championnat', 'الأكثر لعبًا في البطولة'), top(totBy(a => a[2] === ci('L1'))).map(x => li(x)).join('')) +
      rec(L('Le plus de buts en une saison', 'الأكثر تسجيلًا في موسم واحد'), goalSeason.map(([j, s, n]) => li([j, n], sa(S[s]))).join('')) +
      rec(L('Le joueur le plus utilisé de chaque saison', 'اللاعب الأكثر مشاركة في كلّ موسم'), perSeasonTop.map(([s, j, n]) => li([j, n], sa(S[s]))).join('')) +
      `<p class="jo-note" style="grid-column:1/-1">${L(`Matchs et buts : saisons ${S[0]} et ${S[1]} → ${S[S.length - 1]}, d'après les statistiques des pages de saison de Wikipédia. Les buts contre son camp ne sont attribués à aucun joueur.`,
        `المباريات والأهداف: المواسم ${sa(S[0])} و${sa(S[1])} ← ${sa(S[S.length - 1])}، حسب إحصائيات صفحات المواسم في ويكيبيديا. الأهداف ضدّ المرمى لا تُحسب لأيّ لاعب.`)}</p>`;

    // ------------------------------------------------ fiche joueur
    const dlg = $('#fiche');
    function fiche(j) {
      const x = J[j], rows = (byJ.get(j) || []);
      const ss = [...new Set(rows.map(a => a[1]))].sort((a, b) => a - b), cs = C.filter((c, k) => rows.some(a => a[2] === k));
      const cell = (s, c) => { const a = rows.find(r => r[1] === s && C[r[2]] === c); return a ? `${a[3]}${a[4] ? ` <small>(${a[4]})</small>` : ''}` : '–'; };
      const m = sum(rows, a => a[3]), g = sum(rows, a => a[4]);
      const tl = (titJ.get(j) || []).slice().sort((a, b) => a - b), fl = finJ.get(j) || [];
      const meta = [AR ? (x[3] || x[2]) : x[2], AR ? x[6] : x[5], x[4] ? L('né le ', 'مواليد ') + sa(x[4].split('-').reverse().join('/')) : ''].filter(Boolean);
      $('#ficheIn').innerHTML = `${x[8] ? `<img class="jo-ph" src="img/ency/${esc(x[8])}.jpg" alt="${esc(jn(j))}">` : ''}
        <p class="jo-dk">${L("Joueur de l'Espérance", 'لاعب الترجي')}</p><h3>${esc(jn(j))}</h3>
        ${meta.length ? `<p class="jo-dn">${meta.map(esc).join(' · ')}</p>` : ''}
        ${x[7] ? `<p><a class="jo-lk" href="encyclopedie.html#${esc(x[7])}">${L("Sa fiche dans l'Encyclopédie →", 'بطاقته في الموسوعة ←')}</a></p>` : ''}
        <div class="jo-dkp"><div><b>${m}</b><span>${L('matchs', 'مباراة')}</span></div><div><b>${g}</b><span>${L('buts', 'هدفًا')}</span></div><div><b>${ss.length}</b><span>${L('saisons', 'مواسم')}</span></div><div><b>${tl.length}</b><span>${L('titres de champion', 'ألقاب البطولة')}</span></div><div><b>${fl.length}</b><span>${L('matchs de finale africaine', 'مباريات نهائية إفريقية')}</span></div></div>
        ${ss.length ? `<h4>${L('Saison par saison (buts entre parenthèses)', 'موسمًا بموسم (الأهداف بين قوسين)')}</h4><div class="jo-tw2"><table class="jo-tab"><thead><tr><th>${L('Saison', 'الموسم')}</th>${cs.map(c => `<th title="${esc(COMP[c])}">${esc(CSH[c])}</th>`).join('')}</tr></thead>
          <tbody>${ss.map(s => `<tr><td>${sa(S[s])}</td>${cs.map(c => `<td>${cell(s, c)}</td>`).join('')}</tr>`).join('')}</tbody>
          <tfoot><tr><td>${L('Total', 'المجموع')}</td>${cs.map(c => { const r = rows.filter(a => C[a[2]] === c); return `<td>${sum(r, a => a[3])}${sum(r, a => a[4]) ? ` <small>(${sum(r, a => a[4])})</small>` : ''}</td>`; }).join('')}</tr></tfoot></table></div>` : ''}
        ${fl.length ? `<h4>${L('Finales de Ligue des champions', 'نهائيات رابطة الأبطال')}</h4><p>${fl.map(([f, t]) => { const mm = FM[f]; return `<span class="jo-chip${t ? ' d' : ''}">${sa(mm[0])} · ${esc(cn(mm[2]))} <b dir="ltr">${sa(mm[4] + '-' + mm[5])}</b> ${esc(cn(mm[3]))}${t ? '' : ' · ' + L('entré en jeu', 'بديل')}</span>`; }).join('')}</p>` : ''}
        ${tl.length ? `<h4>${L('Champion de Tunisie', 'بطل تونس')}</h4><p>${tl.map(s => `<span class="jo-chip d">${sa(TS[s])}</span>`).join('')}</p>` : ''}
        ${x[9] ? `<p><a class="jo-lk" href="buteurs-ldc.html">${L(`${x[9]} but${x[9] > 1 ? 's' : ''} en Ligue des champions avec l'Espérance : voir les buteurs →`, `${x[9]} هدفًا في رابطة الأبطال مع الترجي: هدّافو رابطة الأبطال ←`)}</a></p>` : ''}`;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    document.addEventListener('click', e => { const b = e.target.closest('.jo-j'); if (!b) return; e.preventDefault();
      if (D.id) location.href = 'joueur.html?j=' + encodeURIComponent(D.id[+b.dataset.j]); else fiche(+b.dataset.j); });

    // ------------------------------------------------ annuaire : tous les joueurs (24/12/2026)
    const EP = D.ep || [], ini = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    const decs = [...new Set(EP.filter(Boolean).map(y => Math.floor(y / 10) * 10))].sort((a, b) => a - b);
    const AF = { pos: '', dec: 0, n: 60 };
    $('#annF').innerHTML = `<div class="jo-chips" id="annP">${POS.map(([v, t]) => `<button type="button" data-v="${v}"${v === '' ? ' class="on"' : ''}>${esc(t)}</button>`).join('')}</div>
      <div class="jo-chips" id="annD"><button type="button" data-v="0" class="on">${L('Toutes les époques', 'كلّ الحقب')}</button>${decs.map(d => `<button type="button" data-v="${d}">${AR ? sa(d) : d + 's'}</button>`).join('')}</div>`;
    const sortName = i => { const n = J[i][0].trim().split(/\s+/); return norm(n.length > 1 ? n.slice(1).join(' ') : n[0]); };
    function annuaire() {
      const ids = J.map((x, i) => i).filter(i => (!AF.pos || J[i][5] === AF.pos) && (!AF.dec || Math.floor((EP[i] || 0) / 10) * 10 === AF.dec))
        .sort((a, b) => AR ? (J[a][1] || J[a][0]).localeCompare(J[b][1] || J[b][0], 'ar') : sortName(a).localeCompare(sortName(b)));
      $('#annN').textContent = AR ? `${ids.length} لاعبًا` : `${ids.length} joueur${ids.length > 1 ? 's' : ''}`;
      $('#ann').innerHTML = ids.slice(0, AF.n).map(i => `<a class="jo-card" href="joueur.html?j=${encodeURIComponent(D.id[i])}">${J[i][8] ? `<img src="${window.TA_ROOT || ''}img/ency/${esc(J[i][8])}.jpg" alt="" loading="lazy">` : `<span class="jo-in">${esc(ini(J[i][0]))}</span>`}
        <b>${esc(jn(i))}</b><small>${esc([AR ? J[i][6] : J[i][5], EP[i] ? (AR ? 'منذ ' + sa(EP[i]) : 'dès ' + EP[i]) : ''].filter(Boolean).join(' · '))}</small></a>`).join('');
      $('#annPlus').hidden = ids.length <= AF.n;
    }
    if (D.id && $('#ann')) {
      $('#annP').onclick = e => { const b = e.target.closest('button'); if (!b) return; AF.pos = b.dataset.v; AF.n = 60; $('#annP').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); annuaire(); };
      $('#annD').onclick = e => { const b = e.target.closest('button'); if (!b) return; AF.dec = +b.dataset.v; AF.n = 60; $('#annD').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); annuaire(); };
      $('#annPlus').onclick = () => { AF.n += 60; annuaire(); };
      annuaire();
    }
    $('#ficheX').onclick = () => dlg.close();
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

    rank(); titres();
  });
})();
