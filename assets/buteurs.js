/* Taraji Archives — Les buteurs de la Ligue des champions : par édition, classement filtrable, comparer, fiche joueur, records */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  if (!$('#rk')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  const nf = n => AR ? String(n) : n.toLocaleString('fr-FR');
  const EST = 'Espérance de Tunis';

  // ------------------------------------------------ tableau statique : filtre par décennie
  const decs = $('#decs');
  if (decs) decs.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#decs button').forEach(x => x.classList.toggle('on', x === b));
    $$('.bu-ed tbody tr').forEach(tr => { tr.hidden = !!b.dataset.dec && tr.dataset.dec !== b.dataset.dec; });
  };

  fetch((window.TA_ROOT || '') + 'assets/data/buteurs.json', { cache: 'no-cache' }).then(r => r.json()).then(D => {
    const E = D.eds, J = D.j, C = D.c, M = D.m, B = D.b;
    const jn = i => i < 0 ? L('contre son camp', 'ضدّ مرماه') : (AR && J[i][1]) ? J[i][1] : J[i][0];
    const jnat = i => i < 0 ? '' : (AR ? (J[i][3] || J[i][2]) : J[i][2]);
    const cn = i => C[i][0];
    const PHL = { q: L('Qualifications', 'التصفيات'), g: L('Poules', 'دور المجموعات'), k: L('Phase finale', 'الأدوار الإقصائية'), f: L('Finales', 'النهائيات') };
    const eIdx = e => E.indexOf(e);
    const dep = Math.max(0, eIdx(D.dep));
    const firstWith = Math.max(0, D.cov.findIndex((c, i) => i >= dep - 1 && c[0] && c[1] / c[0] >= .75));   // périodes proposées : buteur connu pour au moins 75 % des buts
    const estI = C.findIndex(c => c[0] === EST);
    const byCount = (arr, key) => { const m = new Map(); arr.forEach(x => { const k = key(x); m.set(k, (m.get(k) || 0) + 1); }); return m; };
    const pays = [...new Set(C.map(c => c[1]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
    const nats = [...new Set(J.map(j => j[2]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
    const clubsWith = [...new Set(B.map(b => b[3]))].sort((a, b) => cn(a).localeCompare(cn(b), 'fr'));
    const opt = (v, t, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(t)}</option>`;
    const okEd = i => D.cov[i][0] && D.cov[i][1] / D.cov[i][0] >= .75;   // éditions où le buteur est connu pour au moins 75 % des buts
    const edOpts = (sel, from) => E.map((e, i) => i === sel || okEd(i) ? opt(i, sa(e), i === sel) : '').join('');
    const dfr = d => d.split('-').reverse().join('/');
    const age = (n, d) => { const a = new Date(n), b = new Date(d); let y = b.getFullYear() - a.getFullYear(); const t = new Date(a); t.setFullYear(a.getFullYear() + y); if (t > b) { y--; t.setFullYear(a.getFullYear() + y); } return [y, Math.round((b - t) / 864e5)]; };
    const ageTxt = ([y, d]) => L(`${y} ans et ${d} jour${d > 1 ? 's' : ''}`, `${y} سنة و${d} يومًا`);

    // ------------------------------------------------ filtres du classement
    const F = { a: dep, z: E.length - 1, club: '', pays: '', nat: '', ph: '', pen: 1, n: 30 };
    const fl = $('#filtres');
    fl.innerHTML = `
      <label><span>${L('De', 'من')}</span><select id="fa">${edOpts(F.a, firstWith)}</select></label>
      <label><span>${L('à', 'إلى')}</span><select id="fz">${edOpts(F.z, firstWith)}</select></label>
      <label><span>${L('Club', 'النادي')}</span><select id="fc">${opt('', L('Tous', 'الكلّ'))}${clubsWith.map(i => opt(i, cn(i))).join('')}</select></label>
      <label><span>${L('Pays du club', 'دولة النادي')}</span><select id="fp">${opt('', L('Tous', 'الكلّ'))}${pays.map(p => opt(p, p)).join('')}</select></label>
      ${nats.length > 1 ? `<label><span>${L('Nationalité', 'الجنسية')}</span><select id="fn">${opt('', L('Toutes', 'الكلّ'))}${nats.map(p => opt(p, p)).join('')}</select></label>` : ''}
      <label><span>${L('Phase', 'الدور')}</span><select id="fph">${opt('', L('Toutes', 'الكلّ'))}${Object.entries(PHL).map(([k, v]) => opt(k, v)).join('')}</select></label>
      <label class="bu-ck"><input type="checkbox" id="fpen" checked> <span>${L('Penalties compris', 'مع ضربات الجزاء')}</span></label>
      <button type="button" class="bu-est" id="fest">${L("L'Espérance seulement", 'الترجي فقط')}</button>`;
    const sync = () => {
      F.a = +$('#fa').value; F.z = +$('#fz').value; if (F.z < F.a) [F.a, F.z] = [F.z, F.a];
      F.club = $('#fc').value; F.pays = $('#fp').value; F.nat = $('#fn') ? $('#fn').value : ''; F.ph = $('#fph').value; F.pen = $('#fpen').checked;
      F.n = 30; rank();
    };
    fl.onchange = sync;
    $('#fest').onclick = () => { $('#fc').value = String(estI); $('#fp').value = ''; sync(); };
    $('#plus').onclick = () => { F.n += 30; rank(); };

    const keep = b => b[5] >= 0 && b[1] >= F.a && b[1] <= F.z && (F.club === '' || b[3] === +F.club) && (!F.pays || C[b[3]][1] === F.pays)
      && (!F.nat || J[b[5]][2] === F.nat) && (!F.ph || b[2] === F.ph) && (F.pen || b[6] !== 'p');

    function rank() {
      const sel = B.filter(keep);
      const agg = new Map();
      sel.forEach(b => {
        let a = agg.get(b[5]); if (!a) agg.set(b[5], a = { j: b[5], n: 0, p: 0, cl: new Map(), eds: new Set() });
        a.n++; if (b[6] === 'p') a.p++; a.cl.set(b[3], (a.cl.get(b[3]) || 0) + 1); a.eds.add(b[1]);
      });
      const rows = [...agg.values()].sort((x, y) => y.n - x.n || x.p - y.p || jn(x.j).localeCompare(jn(y.j)));
      let r = 0, last = -1;
      const body = rows.slice(0, F.n).map((a, i) => {
        if (a.n !== last) { r = i + 1; last = a.n; }
        const cls = [...a.cl.entries()].sort((x, y) => y[1] - x[1]).map(([c]) => cn(c));
        const est = a.cl.has(estI);
        return `<tr class="${est ? 'est' : ''}"><td class="r">${r}</td><td><button type="button" class="bu-j" data-j="${a.j}">${esc(jn(a.j))}</button>${jnat(a.j) ? `<small>${esc(jnat(a.j))}</small>` : ''}</td>
          <td class="cl">${cls.map(esc).join(' · ')}</td><td class="s">${a.eds.size}</td><td class="n">${a.n}${a.p ? `<small>${a.p} ${L('pén.', 'ج')}</small>` : ''}</td></tr>`;
      }).join('');
      $('#rk').innerHTML = `<thead><tr><th class="r">#</th><th>${L('Joueur', 'اللاعب')}</th><th>${L('Club(s)', 'النادي')}</th><th class="s">${L('Saisons', 'المواسم')}</th><th class="n">${L('Buts', 'الأهداف')}</th></tr></thead><tbody>${body || `<tr><td colspan="5" class="vide">${L('Aucun but pour ces critères.', 'لا أهداف بهذه المعايير.')}</td></tr>`}</tbody>`;
      $('#plus').hidden = rows.length <= F.n;
      // part des buts dont le buteur est connu, sur la période
      let tot = 0, con = 0;
      for (let i = F.a; i <= F.z; i++) { tot += D.cov[i][0]; con += D.cov[i][1]; }
      $('#cov').innerHTML = tot ? L(`Période ${E[F.a]} → ${E[F.z]} : buteur connu pour <b>${Math.round(100 * con / tot)} %</b> des buts (${nf(con)} sur ${nf(tot)}).`,
        `الفترة ${sa(E[F.a])} ← ${sa(E[F.z])}: المسجّل معروف في <b>${Math.round(100 * con / tot)}%</b> من الأهداف (${con} من ${tot}).`) : '';
    }

    // ------------------------------------------------ fiche joueur
    const dlg = $('#fiche');
    function fiche(j) {
      const g = B.filter(b => b[5] === j).sort((x, y) => (M[x[0]][0] || '').localeCompare(M[y[0]][0] || '') || x[1] - y[1]);
      const perEd = byCount(g, b => b[1]), perCl = byCount(g, b => b[3]);
      const pens = g.filter(b => b[6] === 'p').length;
      const multi = [...byCount(g, b => b[0]).entries()].filter(([, n]) => n >= 2).length;
      const top = D.top.filter(t => t[7] === j).map(t => sa(E[t[0]]));
      $('#ficheIn').innerHTML = `<p class="bu-dk">${L('Ligue des champions CAF', 'رابطة أبطال إفريقيا')}</p><h3>${esc(jn(j))}</h3>
        ${D.jp && D.jp[j] ? `<p><a class="jo-lk" href="joueur.html?j=${encodeURIComponent(D.jp[j])}">${L("Sa page de joueur de l'Espérance →", 'صفحته كلاعب في الترجي ←')}</a></p>` : ''}
        ${jnat(j) || J[j][4] || J[j][5] ? `<p class="bu-dn">${[jnat(j), J[j][5] ? L(J[j][5], J[j][6] || J[j][5]) : '', J[j][4] ? L('né le ', 'مواليد ') + sa(dfr(J[j][4])) : ''].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
        <div class="bu-dkp"><div><b>${g.length}</b><span>${L('buts', 'هدفًا')}</span></div><div><b>${perEd.size}</b><span>${L('saisons', 'مواسم')}</span></div><div><b>${pens}</b><span>${L('penalties', 'ضربات جزاء')}</span></div><div><b>${multi}</b><span>${L('matchs à 2 buts ou plus', 'مباريات بهدفين أو أكثر')}</span></div></div>
        ${top.length ? `<p class="bu-dt">★ ${L('Meilleur buteur de l\'édition', 'هدّاف نسخة')} ${top.join(', ')}</p>` : ''}
        <h4>${L('Par saison', 'حسب الموسم')}</h4><div class="bu-bars">${[...perEd.entries()].sort((a, b) => a[0] - b[0]).map(([e, n]) => `<div><span>${sa(E[e])}</span><i style="--w:${n}"></i><b>${n}</b></div>`).join('')}</div>
        <h4>${L('Par club', 'حسب النادي')}</h4><p>${[...perCl.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${esc(cn(c))} <b>${n}</b>`).join(' · ')}</p>
        <h4>${L('Tous ses buts', 'كلّ أهدافه')}</h4>
        <ol class="bu-gl">${g.map(b => { const m = M[b[0]]; return `<li><span class="d">${m[0] ? m[0].split('-').reverse().join('/') : sa(E[m[5]])}</span><span class="m">${esc(cn(m[1]))} <b dir="ltr">${m[3]}-${m[4]}</b> ${esc(cn(m[2]))}</span><span class="x">${b[7] ? b[7] + "'" : ''}${b[6] === 'p' ? ` (${L('pén.', 'ج')})` : ''} · ${PHL[b[2]]}</span></li>`; }).join('')}</ol>`;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    document.addEventListener('click', e => { const b = e.target.closest('.bu-j'); if (b) fiche(+b.dataset.j); });
    $('#ficheX').onclick = () => dlg.close();
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

    // ------------------------------------------------ comparer
    const CM = { mode: 'club', a: String(estI), b: String(C.findIndex(c => c[0] === 'Al Ahly')) };
    const cmpf = $('#cmpf');
    const choices = () => CM.mode === 'club' ? clubsWith.map(i => [String(i), cn(i)]) : (CM.mode === 'pays' ? pays : nats).map(p => [p, p]);
    function cmpForm() {
      const ch = choices();
      if (!ch.find(c => c[0] === CM.a)) CM.a = CM.mode === 'club' ? String(estI) : (ch.find(c => c[0] === 'Tunisie') || ch[0] || [''])[0];
      if (!ch.find(c => c[0] === CM.b)) CM.b = CM.mode === 'club' ? String(C.findIndex(c => c[0] === 'Al Ahly')) : (ch.find(c => c[0] === 'Égypte') || ch[1] || [''])[0];
      cmpf.innerHTML = `<div class="bu-seg">${[['club', L('Clubs', 'الأندية')], ['pays', L('Pays du club', 'دولة النادي')], ...(nats.length > 1 ? [['nat', L('Nationalité des joueurs', 'جنسية اللاعبين')]] : [])]
        .map(([k, t]) => `<button type="button" data-m="${k}" class="${CM.mode === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        <select id="ca">${ch.map(([v, t]) => opt(v, t, v === CM.a)).join('')}</select><span class="vs">vs</span><select id="cb">${ch.map(([v, t]) => opt(v, t, v === CM.b)).join('')}</select>
        <label><span>${L('De', 'من')}</span><select id="cfa">${edOpts(dep, firstWith)}</select></label><label><span>${L('à', 'إلى')}</span><select id="cfz">${edOpts(E.length - 1, firstWith)}</select></label>`;
    }
    cmpf.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; CM.mode = b.dataset.m; cmpForm(); cmp(); };
    cmpf.onchange = () => { CM.a = $('#ca').value; CM.b = $('#cb').value; cmp(); };
    const side = v => b => CM.mode === 'club' ? b[3] === +v : CM.mode === 'pays' ? C[b[3]][1] === v : (b[5] >= 0 && J[b[5]][2] === v);
    function block(v, lab, a, z) {
      const g = B.filter(b => b[5] >= 0 && b[1] >= a && b[1] <= z && side(v)(b));
      const pj = byCount(g, b => b[5]);
      const top = [...pj.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
      const ph = byCount(g, b => b[2]);
      let foreign = null;
      if (CM.mode !== 'nat' && nats.length > 1) {
        const known = g.filter(b => J[b[5]][2]); const f = known.filter(b => J[b[5]][2] !== C[b[3]][1]);
        if (known.length) foreign = Math.round(100 * f.length / known.length);
      }
      return `<div class="bu-cs"><h3>${esc(lab)}</h3>
        <div class="bu-dkp"><div><b>${g.length}</b><span>${L('buts', 'هدفًا')}</span></div><div><b>${pj.size}</b><span>${L('buteurs différents', 'هدّافًا مختلفًا')}</span></div>${foreign != null ? `<div><b>${foreign}<small>%</small></b><span>${L('marqués par des joueurs étrangers', 'سجّلها لاعبون أجانب')}</span></div>` : ''}</div>
        <p class="bu-ph">${Object.keys(PHL).map(k => `${PHL[k]} <b>${ph.get(k) || 0}</b>`).join(' · ')}</p>
        <ol class="bu-top">${top.map(([j, n]) => `<li><button type="button" class="bu-j" data-j="${j}">${esc(jn(j))}</button><b>${n}</b></li>`).join('')}</ol></div>`;
    }
    function cmp() {
      const a = +$('#cfa').value, z = +$('#cfz').value, lo = Math.min(a, z), hi = Math.max(a, z);
      const lab = v => CM.mode === 'club' ? cn(+v) : v;
      let h2h = '';
      if (CM.mode === 'club') {
        const g = B.filter(b => b[5] >= 0 && b[1] >= lo && b[1] <= hi && ((b[3] === +CM.a && b[4] === +CM.b) || (b[3] === +CM.b && b[4] === +CM.a)));
        if (g.length) {
          const pj = [...byCount(g, b => b[5]).entries()].sort((x, y) => y[1] - x[1]).slice(0, 6);
          h2h = `<div class="bu-h2h"><h3>${L('Dans leurs confrontations directes', 'في مواجهاتهما المباشرة')}</h3><ol class="bu-top">${pj.map(([j, n]) => `<li><button type="button" class="bu-j" data-j="${j}">${esc(jn(j))}</button><small>${esc(cn(g.find(b => b[5] === j)[3]))}</small><b>${n}</b></li>`).join('')}</ol></div>`;
        }
      }
      $('#cmp').innerHTML = `<div class="bu-cw">${block(CM.a, lab(CM.a), lo, hi)}${block(CM.b, lab(CM.b), lo, hi)}</div>${h2h}`;
    }
    cmpForm(); cmp();

    // ------------------------------------------------ records
    const perMatch = new Map();
    B.forEach(b => { if (b[5] < 0) return; const k = b[0] + ':' + b[5]; perMatch.set(k, (perMatch.get(k) || 0) + 1); });
    const hat = [...perMatch.entries()].filter(([, n]) => n >= 3).map(([k, n]) => { const [m, j] = k.split(':').map(Number); return { m, j, n }; })
      .sort((x, y) => y.n - x.n || (M[y.m][0] || '').localeCompare(M[x.m][0] || ''));
    const fin = [...byCount(B.filter(b => b[2] === 'f' && b[5] >= 0), b => b[5]).entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
    const estAll = [...byCount(B.filter(b => b[3] === estI && b[5] >= 0), b => b[5]).entries()].sort((x, y) => y[1] - x[1]).slice(0, 10);
    const seas = [...new Map([...byCount(B.filter(b => b[5] >= 0), b => b[5] + ':' + b[1]).keys()].reduce((m, k) => { const j = +k.split(':')[0]; m.set(j, (m.get(j) || 0) + 1); return m; }, new Map())).entries()]
      .sort((x, y) => y[1] - x[1]).slice(0, 8);
    // âge au moment du but (date du match et date de naissance connues)
    const ages = B.filter(b => b[5] >= 0 && J[b[5]][4] && /^\d{4}-\d\d-\d\d$/.test(M[b[0]][0] || '')).map(b => ({ b, a: age(J[b[5]][4], M[b[0]][0]) }));
    const ak = x => x.a[0] * 366 + x.a[1];
    const once = arr => { const s = new Set(); return arr.filter(x => !s.has(x.b[5]) && s.add(x.b[5])); };
    const young = once([...ages].sort((x, y) => ak(x) - ak(y))).slice(0, 8);
    const old = once([...ages].sort((x, y) => ak(y) - ak(x))).slice(0, 8);
    const youngEst = once(ages.filter(x => x.b[3] === estI).sort((x, y) => ak(x) - ak(y))).slice(0, 8);
    const ageLi = x => `<li><button type="button" class="bu-j" data-j="${x.b[5]}">${esc(jn(x.b[5]))}</button><small>${mt(x.b[0])}</small><b class="bu-age">${ageTxt(x.a)}</b></li>`;
    const rec = (t, items) => `<div class="bu-rc"><h3>${t}</h3><ol class="bu-top">${items}</ol></div>`;
    const mt = m => `${esc(cn(M[m][1]))} <b dir="ltr">${M[m][3]}-${M[m][4]}</b> ${esc(cn(M[m][2]))}, ${sa(E[M[m][5]])}`;
    $('#recs').innerHTML =
      rec(L("Les meilleurs buteurs de l'Espérance", 'أفضل هدّافي الترجي'), estAll.map(([j, n]) => `<li><button type="button" class="bu-j" data-j="${j}">${esc(jn(j))}</button><b>${n}</b></li>`).join('')) +
      rec(L('Trois buts ou plus dans un match', 'ثلاثة أهداف أو أكثر في مباراة'), hat.slice(0, 10).map(h => `<li><button type="button" class="bu-j" data-j="${h.j}">${esc(jn(h.j))}</button><small>${mt(h.m)}</small><b>${h.n}</b></li>`).join('')) +
      rec(L('Le plus de buts en finale', 'الأكثر تسجيلًا في النهائيات'), fin.map(([j, n]) => `<li><button type="button" class="bu-j" data-j="${j}">${esc(jn(j))}</button><b>${n}</b></li>`).join('')) +
      rec(L("Les plus jeunes buteurs de l'Espérance", 'أصغر هدّافي الترجي'), youngEst.map(ageLi).join('')) +
      rec(L('Les plus jeunes buteurs', 'أصغر الهدّافين سنًّا'), young.map(ageLi).join('')) +
      rec(L('Les buteurs les plus âgés', 'أكبر الهدّافين سنًّا'), old.map(ageLi).join('')) +
      rec(L('Buteur sur le plus de saisons', 'سجّل في أكبر عدد من المواسم'), seas.map(([j, n]) => `<li><button type="button" class="bu-j" data-j="${j}">${esc(jn(j))}</button><b>${n}</b></li>`).join('')) +
      `<p class="bu-rnote">${L('Calculés sur les buts dont le buteur est connu, surtout depuis 2009. Âges : quand la date du match et la date de naissance du joueur (Wikidata) sont connues.', 'محسوبة على الأهداف المعروف مسجّلها، خاصّة منذ 2009. الأعمار: عندما يكون تاريخ المباراة وتاريخ ميلاد اللاعب (ويكي بيانات) معروفين.')}</p>`;

    rank();
  });
})();
