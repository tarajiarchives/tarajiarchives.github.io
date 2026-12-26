/* Taraji Archives : outils (comparer, période, parcours, matchs, frise, quiz, recherche) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = {};
  const load = n => J[n] || (J[n] = fetch((window.TA_ROOT || '') + (n.startsWith('api/') ? n : 'assets/data/' + n), { cache: 'no-cache' }).then(r => r.json()));
  const params = new URLSearchParams(location.search);
  const setParams = o => { const u = new URL(location); Object.entries(o).forEach(([k, v]) => v ? u.searchParams.set(k, v) : u.searchParams.delete(k)); history.replaceState(null, '', u); };
  const EST = 'esperance-tunis';
  // lien « Analyse » vers tarajianalytics.com quand le match y est analysé
  let AN = {};
  const anaP = load('analyses.json').then(j => { AN = j; }).catch(() => {});
  const ana = (s, d, e, dt) => { const u = (dt && AN['d:' + [d, e, dt].join('|')]) || AN['s:' + [s, d, e].join('|')];
    return u ? ` <a class="an" href="${esc(u)}" target="_blank" rel="noopener" title="${document.documentElement.lang === 'ar' ? 'تحليل المباراة على Taraji Analytics' : 'Analyse du match sur Taraji Analytics'}" aria-label="${document.documentElement.lang === 'ar' ? 'تحليل المباراة' : 'Analyse du match'}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M2 13h12v1.5H2zM3 8h2.4v4H3zm3.8-4h2.4v8H6.8zm3.8 2H13v6h-2.4z"/></svg></a>` : ''; };
  // total d'une confrontation : deux clubs face à face, victoires · nuls · victoires, barre proportionnelle
  const vsHero = (na, nb, v, n, d, sub) => {
    const ar = document.documentElement.lang === 'ar', t = v + n + d;
    const lab = (f, a) => ar ? a : f;
    return `<div class="vs-hero"><div class="vh-g"><div class="vh-n">${esc(na)}</div><div class="vh-vs">${lab('VS', 'ضدّ')}</div><div class="vh-n">${esc(nb)}</div>
<div class="a"><b dir="ltr">${v}</b><span>${lab('victoires', 'انتصارًا')}</span></div><div class="n"><b dir="ltr">${n}</b><span>${lab('nuls', 'تعادلًا')}</span></div><div class="c"><b dir="ltr">${d}</b><span>${lab('victoires', 'انتصارًا')}</span></div></div>
<div class="vh-bar"><i style="flex:${v};background:#D5AE55"></i><i style="flex:${n};background:#5a5250"></i><i style="flex:${d};background:#ff4b5c"></i></div>
<p class="vh-t">${t} ${lab('matchs', 'مباراة')}${sub ? ' · ' + sub : ''}</p></div>`;
  };
  const PH = { prelim: 'Tours préliminaires', poules: 'Phase de poules', quarts: 'Quarts de finale', demis: 'Demi-finales', finale: 'Finale' };
  const PHR = { prelim: 0, poules: 1, quarts: 2, demis: 3, finale: 4 };
  let C = {};
  const nm = id => (C[id] && C[id].n) || id;
  const initials = id => { if (C[id] && C[id].s) return C[id].s; const w = nm(id).replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').split(/\s+/).filter(x => x && x[0] === x[0].toUpperCase()); return (w.length > 1 ? w.map(x => x[0]).join('') : nm(id).slice(0, 3)).slice(0, 4).toUpperCase(); };
  const badge = id => `<span class="badge" style="background:${(C[id] && C[id].c) || '#8A7F7A'}">${esc(initials(id))}</span>`;
  const pl = (n, s, p) => n + ' ' + (n > 1 ? (p || s + 's') : s);
  const opt = (id, sel) => `<option value="${esc(id)}"${id === sel ? ' selected' : ''}>${esc(nm(id))}</option>`;

  // ------------------------------------------------------------ encadré « Le dossier sur ce sujet » sous un outil (selon les clubs choisis)
  async function dosBox(after, slugs) {
    let box = document.getElementById('dosCtx');
    if (!slugs || !slugs.length) { if (box) box.remove(); return; }
    const D = await load('dossiers.json').catch(() => ({})), AR = window.TA_LANG === 'ar', R = window.TA_ROOT || '';
    const L = slugs.filter(s => D[s]); if (!L.length) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('section'); box.id = 'dosCtx'; box.className = 'also also-ctx'; after.after(box); }
    box.innerHTML = `<h2>${AR ? 'ملفّات حول هذا الموضوع' : 'Les dossiers sur ce sujet'}</h2><ul>${L.map(s => { const d = D[s]; return `<li><a href="${esc(d.u)}">${d.c ? `<span class="also-img"><img src="${esc(R + d.c)}" alt="" loading="lazy"></span>` : '<span class="also-img empty"></span>'}<span class="also-tx"><small>${esc(AR ? d.ra : d.r)}</small><b>${esc(AR && d.ta ? d.ta : d.t)}</b></span></a></li>`; }).join('')}</ul>`;
  }
  const pairIs = (a, b, x, y) => (a === x && b === y) || (a === y && b === x);

  // ------------------------------------------------------------ période (commun) : « 2018-19 » → 2018 ; édition africaine sur une année « 1966 » → saison 1965-66
  const sk = s => { s = String(s || ''); const y = +s.slice(0, 4); return s.length > 4 ? y : y - 1; };
  function rangeSel(de, jq, saisons, onChange) {
    const o = saisons.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
    de.innerHTML = o; jq.innerHTML = o;
    const pd = params.get('de'), pj = params.get('jusq');
    de.value = saisons.includes(pd) ? pd : saisons[0]; jq.value = saisons.includes(pj) ? pj : saisons[saisons.length - 1];
    const fix = e => { if (sk(de.value) > sk(jq.value)) { if (e && e.target === de) jq.value = de.value; else de.value = jq.value; } onChange(); };
    de.onchange = jq.onchange = fix;
    const R = { lo: () => sk(de.value), hi: () => sk(jq.value), in: s => { const k = sk(s); return k >= sk(de.value) && k <= sk(jq.value); },
      all: () => de.value === saisons[0] && jq.value === saisons[saisons.length - 1],
      reset: () => { de.value = saisons[0]; jq.value = saisons[saisons.length - 1]; },
      params: () => R.all() ? { de: '', jusq: '' } : { de: de.value, jusq: jq.value },
      label: () => window.TA_LANG === 'ar' ? (de.value === jq.value ? `موسم ${de.value}` : `من ${de.value} إلى ${jq.value}`) : (de.value === jq.value ? `Saison ${de.value}` : `De ${de.value} à ${jq.value}`) };
    return R;
  }

  // ------------------------------------------------------------ comparer
  let BWMIN = 3;
  async function comparer() {
    const [clubs, L, K, H] = await Promise.all([load('clubs.json'), load('l1.json'), load('caf.json'), load('h2h.json').catch(() => [])]); C = clubs;
    const D56ALL = await load('derby1956.json').catch(() => []), DCALL = await load('derby_coupes.json').catch(() => []), CPALL = (await load('coupe.json').catch(() => ({ m: [] }))).m, FAALL = await load('face_autres.json').catch(() => []);
    await anaP;
    const MV = {}, VALL = (await load('videos.json').catch(() => ({ videos: [] }))).videos; const MVD = {}, MVC = {}; const setv = (o, k, v) => { if (!o[k] || (o[k].ch && !v.ch)) o[k] = v; }; VALL.forEach(v => { if (!v.match) return; if (!v.match.comp || v.match.comp === 'TUN-L1') setv(MV, [v.match.saison, v.match.dom, v.match.ext].join('|'), v); if (v.match.date) setv(MVD, [v.match.dom, v.match.ext, v.match.date].join('|'), v); if (v.match.comp === 'CAF-CL') setv(MVC, [v.match.saison, v.match.dom, v.match.ext].join('|'), v); });
    const play = v => v ? `<a class="mv" href="mediatheque.html#v-${esc(v.id)}" title="Voir la vidéo" aria-label="Voir la vidéo">▶</a>` : '';
    const titles = {}; L.lignes.forEach(r => { if (r[11] === 'Champion') titles[r[1]] = (titles[r[1]] || 0) + 1; });
    const l1 = [...new Set(L.lignes.map(r => r[1]))].sort((a, b) => (titles[b] || 0) - (titles[a] || 0) || nm(a).localeCompare(nm(b)));
    const caf = [...new Set(K.parcours.map(p => p[1]))].filter(c => !l1.includes(c)).sort((a, b) => nm(a).localeCompare(nm(b)));
    const sa = $('#cmpA'), sb = $('#cmpB');
    let A = params.get('a') || EST, B = params.get('b') || (A === EST ? 'club-africain' : EST);
    const fill = (s, v) => s.innerHTML = `<optgroup label="Ligue 1 tunisienne">${l1.map(c => opt(c, v)).join('')}</optgroup><optgroup label="Autres clubs africains">${caf.map(c => opt(c, v)).join('')}</optgroup>`;
    fill(sa, A); fill(sb, B);
    const ALLS = [...new Set([...L.saisons, ...K.editions.map(e => e[0]).filter(e => e.length > 4)])].sort();
    const RG = rangeSel($('#cmpDe'), $('#cmpJq'), ALLS, () => draw());
    $('#cmpAll').onclick = () => { RG.reset(); draw(); };
    const stats = id => {
      const rows = L.lignes.filter(r => r[1] === id && r[3] > 0 && RG.in(r[0]));
      const s = { saisons: rows.length, titres: 0, deux: 0, trois: 0, releg: 0, j: 0, v: 0, n: 0, d: 0, bp: 0, bc: 0, best: null, sumr: 0, nr: 0 };
      rows.forEach(r => { if (r[11] === 'Champion') s.titres++; if (r[2] === 2) s.deux++; if (r[2] === 3) s.trois++; if (r[11] === 'Relégué') s.releg++;
        s.j += r[3]; s.v += r[4]; s.n += r[5]; s.d += r[6]; s.bp += r[7]; s.bc += r[8]; if (r[2]) { s.sumr += r[2]; s.nr++; s.best = s.best ? Math.min(s.best, r[2]) : r[2]; } });
      const P = K.parcours.filter(p => p[1] === id && RG.in(p[0])), M = K.matchs.filter(m => m[9] && (m[5] === id || m[6] === id) && RG.in(m[0]));
      s.cafp = P.length; s.cafw = K.editions.filter(e => e[1] === id && RG.in(e[0])).length; s.caff = K.editions.filter(e => e[2] === id && RG.in(e[0])).length;
      s.cafbest = P.reduce((b, p) => Math.max(b, PHR[p[2]] ?? -1), -1); s.cafm = M.length;
      s.cafv = M.filter(m => (m[5] === id ? m[7] > m[8] : m[8] > m[7])).length;
      return s;
    };
    const AR0 = document.documentElement.lang === 'ar', T0 = (f, a) => AR0 ? a : f;
    const yr = (sn, d) => d && /^\d{4}/.test(d) ? +d.slice(0, 4) : (/^\d{4}-/.test(sn) ? +sn.slice(0, 4) + 1 : +String(sn).slice(0, 4));
    const skey = (sn, d) => String(sn).slice(0, 4) + (d || '');
    // L : liste chronologique des réussites du club en tête ({s, d}) ; n : total de l'autre club
    const catchup = (lead, other, n, L, what, whatAr) => {
      if (!n || L.length <= n) return '';
      const x = L.slice().sort((p, q) => skey(p.s, p.d).localeCompare(skey(q.s, q.d)))[n - 1], ago = new Date().getFullYear() - yr(x.s, x.d);
      if (ago < 1) return '';
      const ans = ago === 1 ? 'سنة واحدة' : ago === 2 ? 'سنتين' : ago <= 10 ? ago + ' سنوات' : ago + ' سنة';
      return `<p class="tool-sum catch">⏱ ${T0(`<span>${esc(nm(other))}</span> : ${n} ${n === 1 ? what.replace(/^Ligues/, 'Ligue').replace(/^titres/, 'titre').replace(/^victoires/, 'victoire').replace(/^finales/, 'finale') : what}. <span>${esc(nm(lead))}</span> avait atteint ce total dès ${esc(x.s)}, il y a ${ago} an${ago > 1 ? 's' : ''}.`,
        `<span>${esc(nm(other))}</span>: ${n} ${whatAr}. وقد بلغ <span>${esc(nm(lead))}</span> هذا العدد منذ موسم ${esc(x.s)}، أي قبل ${ans}.`)}</p>`;
    };
    const catch2 = (n1, n2, L1, L2, what, whatAr) => n1 > n2 ? catchup(A, B, n2, L1, what, whatAr) : n2 > n1 ? catchup(B, A, n1, L2, what, whatAr) : '';
    const draw = () => {
      A = sa.value; B = sb.value; setParams({ a: A, b: B, ...RG.params() });
      const a = stats(A), b = stats(B);
      const est7071 = RG.in('1970-71') ? 1 : 0;
      const both = L.saisons.filter(s => RG.in(s)).filter(s => L.lignes.some(r => r[0] === s && r[1] === A && r[2]) && L.lignes.some(r => r[0] === s && r[1] === B && r[2]));
      let ahead = 0, behind = 0;
      both.forEach(s => { const ra = L.lignes.find(r => r[0] === s && r[1] === A)[2], rb = L.lignes.find(r => r[0] === s && r[1] === B)[2]; if (ra < rb) ahead++; else behind++; });
      const row = (lab, x, y, low) => { const wa = low ? x < y : x > y, wb = low ? y < x : y > x;
        return `<div class="cmp-row"><span class="a${wa ? ' win' : ''}">${x ?? '–'}</span><span class="lab">${lab}</span><span class="b${wb ? ' win' : ''}">${y ?? '–'}</span></div>`; };
      const mean = s => s.nr ? Math.round(s.sumr / s.nr * 10) / 10 : null;
      const h2h = K.matchs.filter(m => m[9] && RG.in(m[0]) && ((m[5] === A && m[6] === B) || (m[5] === B && m[6] === A))).reverse();
      const hv = h2h.filter(m => (m[5] === A ? m[7] > m[8] : m[8] > m[7])).length, hd = h2h.filter(m => m[7] === m[8]).length;
      let html = `<div class="cmp-head"><h2>${badge(A)}${esc(nm(A))}</h2><span class="vs">contre</span><h2>${badge(B)}${esc(nm(B))}</h2></div>` + (RG.all() ? '' : `<p class="daf-scope">${esc(RG.label())}</p>`);
      const headLen = html.length;
      VALL.filter(v => v.paire && v.paire.includes(A) && v.paire.includes(B)).forEach(v => { html += `<p class="tool-sum cmp-vid">▶ <a href="mediatheque.html#v-${esc(v.id)}" lang="ar" dir="rtl">${esc(v.t)}</a></p>`; });
      if (a.saisons || b.saisons) html += `<h3>Palmarès en Ligue 1</h3><div class="cmp-rows">${row('Titres de champion', a.titres, b.titres)}${row('Deuxièmes places', a.deux, b.deux)}${row('Podiums', a.titres + a.deux + a.trois, b.titres + b.deux + b.trois)}${row('Saisons en Ligue 1', a.saisons, b.saisons)}${row('Classement moyen', mean(a), mean(b), true)}${row('Matchs gagnés', a.v, b.v)}${row('Buts marqués', a.bp, b.bp)}${row('Relégations', a.releg, b.releg, true)}${both.length ? row(`Mieux classé que l'autre (${pl(both.length, 'saison')} en commun)`, ahead, behind) : ''}</div>` + catch2(a.titres, b.titres, ...[A, B].map(c => L.lignes.filter(r => r[1] === c && r[11] === 'Champion' && RG.in(r[0])).map(r => ({ s: r[0] }))), T0('titres de champion', 'لقب بطولة'), 'لقب بطولة');
      // face à face en Ligue 1
      const HM = H.filter(m => RG.in(m[0]) && ((m[2] === A && m[3] === B) || (m[2] === B && m[3] === A)));
      const star = s => s === '1970-71' && (A === EST || B === EST) ? s + '*' : s;   // saison 1970-71 de l'Espérance : résultats annulés, comptés chez nous
      if (HM.length) {
        const gA = m => m[2] === A ? m[4] : m[5], gB = m => m[2] === A ? m[5] : m[4];
        const wa = HM.filter(m => gA(m) > gB(m)), wb = HM.filter(m => gB(m) > gA(m)), dr = HM.length - wa.length - wb.length;
        const big = L2 => L2.slice().sort((x, y) => (Math.abs(gA(y) - gB(y)) - Math.abs(gA(x) - gB(x))) || (Math.max(gA(y), gB(y)) - Math.max(gA(x), gB(x))))[0];
        const sorted = HM.slice().sort((x, y) => (y[0] + y[1]).localeCompare(x[0] + x[1]));
        let st = 0, who = null; for (const m of sorted) { const r = gA(m) > gB(m) ? 'A' : gB(m) > gA(m) ? 'B' : 'N'; if (who === null) who = r; if (r !== who) break; st++; }
        const serie = who === 'N' ? `${pl(st, 'nul')} de suite` : `${st} victoire${st > 1 ? 's' : ''} de suite pour ${esc(nm(who === 'A' ? A : B))}`;
        const sc = m => `${esc(nm(m[2]))} ${m[4]}-${m[5]} ${esc(nm(m[3]))} (${esc(star(m[0]))})`;
        const bw = big(wa), bl = big(wb);
        const decs = {}; HM.forEach(m => { const d = Math.floor(+m[0].slice(0, 4) / 10) * 10; const o = decs[d] || (decs[d] = [0, 0, 0]); o[gA(m) > gB(m) ? 0 : gA(m) === gB(m) ? 1 : 2]++; });
        const dmax = Math.max(...Object.values(decs).map(o => o[0] + o[1] + o[2]));
        // saisons où un club a gagné l'aller ET le retour (même saison, même phase : saison régulière, poule ou play-off)
        const pairs = {}; HM.forEach(m => { const k = m[0] + '|' + (m[6] || ''); (pairs[k] = pairs[k] || []).push(m); });
        const ar = { A: [], B: [] }; Object.entries(pairs).forEach(([k, G]) => { if (G.length !== 2) return; const s0 = k.split('|')[0], ph = k.split('|')[1];
          const lab = s0 + (ph ? ' (' + ph + ')' : ''); if (G.every(m => gA(m) > gB(m))) ar.A.push(lab); else if (G.every(m => gB(m) > gA(m))) ar.B.push(lab); });
        ar.A.sort().reverse(); ar.B.sort().reverse();
        const arTxt = (c, L2) => L2.length ? `${esc(nm(c))} : ${L2.length} fois (${L2.slice(0, 6).map(esc).join(', ')}${L2.length > 6 ? '…' : ''})` : `${esc(nm(c))} : jamais`;
        html = html.slice(0, headLen) + `<h3 id="h2h">Face à face en Ligue 1 : ${pl(HM.length, 'match')}</h3>
        <div class="cmp-rows">${row('Victoires', wa.length, wb.length)}${row('Matchs nuls', dr, dr)}${row('Buts marqués', HM.reduce((t, m) => t + gA(m), 0), HM.reduce((t, m) => t + gB(m), 0))}${row('Victoires à domicile', wa.filter(m => m[2] === A).length, wb.filter(m => m[2] === B).length)}${row('Victoires à l\'extérieur', wa.filter(m => m[3] === A).length, wb.filter(m => m[3] === B).length)}${row('Victoires à l\'aller et au retour (même saison)', ar.A.length, ar.B.length)}</div>
        ${catch2(wa.length, wb.length, wa.map(m => ({ s: m[0], d: m[1] })), wb.map(m => ({ s: m[0], d: m[1] })), 'victoires en Ligue 1 dans ce face-à-face', 'انتصارًا في الرابطة الأولى في هذه المواجهة')}
        <p class="tool-sum">Aller et retour gagnés la même saison · ${arTxt(A, ar.A)} · ${arTxt(B, ar.B)}</p>
        <p class="tool-sum">Série en cours : <b>${serie}</b> · dernier match : ${sc(sorted[0])}</p>
        <h3 class="h2h-sub">Les scores les plus fréquents</h3>
        <div class="bw-wrap">${(() => { const top = (W, g, p) => { const c = {}; W.forEach(m => { const k = g(m) + '-' + p(m); c[k] = (c[k] || 0) + 1; });
            return Object.entries(c).sort((x, y) => y[1] - x[1] || (+y[0].split('-')[0] - +y[0].split('-')[1]) - (+x[0].split('-')[0] - +x[0].split('-')[1]) || +y[0].split('-')[0] - +x[0].split('-')[0]).slice(0, 3); };
          const chips = L3 => L3.length ? `<div class="bw-list">${L3.map(([k, n], i) => `<span class="sf-chip${i === 0 ? ' top' : ''}"><b>${k}</b> <small>×${n}</small></span>`).join('')}</div>` : '<p class="tool-sum">Aucune victoire</p>';
          const nul = top(HM.filter(m => gA(m) === gB(m)), gA, gB)[0];
          return `<div class="bw-side"><p class="bw-h">Victoires de <b>${esc(nm(A))}</b></p>${chips(top(wa, gA, gB))}</div><div class="bw-side"><p class="bw-h">Victoires de <b>${esc(nm(B))}</b></p>${chips(top(wb, gB, gA))}</div>`
            + (nul ? `<p class="tool-sum sf-nul">Match nul le plus fréquent : <b>${nul[0]}</b> (${pl(nul[1], 'fois', 'fois')})</p>` : ''); })()}</div>
        <h3 class="h2h-sub">Les larges victoires <small class="bw-note">(<select id="bwMin" aria-label="Écart minimal">${[2, 3, 4, 5].map(n => `<option value="${n}"${n === BWMIN ? ' selected' : ''}>${n}</option>`).join('')}</select> buts d'écart ou plus)</small></h3>
        <div class="bw-wrap">${bigBlock([[nm(A), wa.map(m => ({ g: gA(m), p: gB(m), html: sc(m) + (m[1] ? ' · ' + esc(m[1].split('-').reverse().join('/')) : '') }))], [nm(B), wb.map(m => ({ g: gB(m), p: gA(m), html: sc(m) + (m[1] ? ' · ' + esc(m[1].split('-').reverse().join('/')) : '') }))]], BWMIN, W => { const w = W.slice().sort((p, q) => (q.g - q.p) - (p.g - p.p) || q.g - p.g)[0]; return w ? `<b>${w.g}-${w.p}</b> · ${w.html}` : ''; })}</div>
        <div class="h2h-dec">${Object.entries(decs).map(([d, o]) => `<div><span>${d}</span><b style="width:${(o[0] + o[1] + o[2]) / dmax * 100}%"><i style="flex:${o[0]};background:#B5121B"></i><i style="flex:${o[1]};background:#CDBFA8"></i><i style="flex:${o[2]};background:#C89200"></i></b><small>${o[0]}-${o[1]}-${o[2]}</small></div>`).join('')}</div>
        <p class="tool-sum"><i style="display:inline-block;width:12px;height:12px;background:#B5121B"></i> ${esc(nm(A))} &nbsp; <i style="display:inline-block;width:12px;height:12px;background:#CDBFA8"></i> nul &nbsp; <i style="display:inline-block;width:12px;height:12px;background:#C89200"></i> ${esc(nm(B))} · par décennie</p>
        <details class="h2h-all"><summary>Tous les matchs, saison par saison (${HM.length})</summary><div class="h2h-seasons">${(() => { const S = {}; sorted.forEach(m => (S[m[0]] = S[m[0]] || []).push(m));
          return Object.entries(S).map(([s, G]) => { const v = G.filter(m => gA(m) > gB(m)).length, d = G.filter(m => gA(m) < gB(m)).length, n = G.length - v - d;
            return `<details class="h2h-s"><summary><b>${esc(star(s))}</b><span>${pl(G.length, 'match')}</span><span class="rec"><i class="v">${v}</i> <i class="n">${n}</i> <i class="d">${d}</i></span><span class="sc">${G.map(m => `<b class="${gA(m) > gB(m) ? 'w' : gA(m) < gB(m) ? 'l' : ''}">${gA(m)}-${gB(m)}</b>`).join(' ')}</span></summary>
              <div class="table-wrap"><table class="a-table">${G.map(m => { const r = gA(m) > gB(m) ? 'w' : gA(m) < gB(m) ? 'l' : ''; return `<tr><td>${esc(m[1] ? m[1].split('-').reverse().join('/') : 'date inconnue')}</td><td>${esc(m[6] || 'saison régulière')}</td><td>${esc(nm(m[2]))}</td><td class="${r}"><b>${m[4]}-${m[5]}</b></td><td>${esc(nm(m[3]))}</td><td class="mv">${(v => v ? `<a href="mediatheque.html#v-${esc(v.id)}" title="${v.ch ? 'Voir le match' : 'Voir la moviola'}" aria-label="${v.ch ? 'Voir le match' : 'Voir la moviola'}">▶</a>` : '')(MV[[m[0], m[2], m[3]].join('|')])}${ana(m[0], m[2], m[3], m[1])}</td></tr>`; }).join('')}</table></div></details>`; }).join(''); })()}</div>
          <p class="tool-sum">Sur chaque ligne : victoires de ${esc(nm(A))} · nuls · victoires de ${esc(nm(B))}, puis les scores vus du côté de ${esc(nm(A))}. Cliquez sur + pour la date, le lieu et la phase. La date n'est connue que pour une partie des matchs anciens.</p></details>
        <p class="src">Face à face : matchs de championnat (poules et play-offs compris) depuis 1955-56. Source : Kawarji ; Espérance 1970-71 : Guide-Foot 1999-2000 de Mohamed Kilani ; saison en cours d'après Wikipédia.</p>` + html.slice(headLen);
      }
      html += `<h3>Palmarès en Ligue des champions</h3><div class="cmp-rows">${row('Titres', a.cafw, b.cafw)}${row('Finales', a.cafw + a.caff, b.cafw + b.caff)}${row('Participations', a.cafp, b.cafp)}${row('Matchs joués', a.cafm, b.cafm)}${row('Victoires', a.cafv, b.cafv)}${row('Meilleur parcours', a.cafbest >= 0 ? Object.values(PH)[a.cafbest] : '–', b.cafbest >= 0 ? Object.values(PH)[b.cafbest] : '–')}</div>` + catch2(a.cafw, b.cafw, ...[A, B].map(c => K.editions.filter(e => e[1] === c && RG.in(e[0])).map(e => ({ s: e[0] }))), T0('Ligues des champions', 'رابطة أبطال'), 'رابطة أبطال');
      if (h2h.length) html += `<h3>Face à face en Afrique : ${pl(h2h.length, 'match')}</h3><p class="tool-sum">${esc(nm(A))} : ${pl(hv, 'victoire')} · ${pl(hd, 'nul')} · ${esc(nm(B))} : ${pl(h2h.length - hv - hd, 'victoire')}</p><div class="table-wrap"><table class="a-table">${h2h.map(m => `<tr><td>${esc(m[0])}</td><td>${esc(m[1])}</td><td>${esc(nm(m[5]))}</td><td><b>${m[7]}-${m[8]}</b></td><td>${esc(nm(m[6]))}</td><td class="mv">${play(MVC[[m[0], m[5], m[6]].join('|')])}${ana(m[0], m[5], m[6], m[4])}</td></tr>`).join('')}</table></div>`;
      else html += `<p class="tool-sum">Aucune confrontation directe en Ligue des champions${RG.all() ? '' : ' sur cette période'}.</p>`;
      if ((A === EST || B === EST) && est7071) html += `<p class="tool-sum">${T0('* Espérance, 1970-71 : section football dissoute à quatre journées de la fin et résultats annulés par la fédération. Son bilan au 13 juin 1971 (21 matchs, 14 victoires, 3 nuls, 4 défaites, 33 buts marqués, 10 encaissés, 2e à deux points du CS Sfaxien) compte dans toutes les statistiques, et ses 21 matchs de championnat (Guide-Foot 1999-2000 de Mohamed Kilani) dans tous les face-à-face.', '* الترجي، موسم 1970-71: حُلّ فرع كرة القدم قبل أربع جولات من النهاية وألغت الجامعة نتائجه. حصيلته يوم 13 جوان 1971 (21 مباراة، 14 انتصارًا، 3 تعادلات، 4 هزائم، 33 هدفًا له و10 عليه، ثانيًا على بعد نقطتين من النادي الصفاقسي) محتسبة في كلّ الإحصائيات، ومبارياته الـ21 في البطولة (دليل الكرة 1999-2000 لمحمد الكيلاني) محتسبة في كلّ المواجهات.')} <a href="article-saison-1971.html">${T0('La saison jour par jour', 'الموسم يومًا بيوم')}</a></p>`;
      if (a.saisons && b.saisons) html += `<h3>Classement final, saison par saison</h3>${rankChart({ ...L, saisons: L.saisons.filter(RG.in), lignes: L.lignes.filter(r => RG.in(r[0])) }, [[A, '#B5121B'], [B, '#C89200']])}`;
      {
        // total toutes compétitions (tous les duos ; avant l'indépendance, Coupe de la Ligue et anciennes Supercoupes : derby seulement)
        const derby = [A, B].includes(EST) && [A, B].includes('club-africain');
        const AR = document.documentElement.lang === 'ar', T = (f, a) => AR ? a : f;
        const pair = (d, e) => (d === A && e === B) || (d === B && e === A);
        const DC = CPALL.filter(m => pair(m[4], m[5]) && m[6] != null && RG.in(m[0])).map(m => { const p = m[8] ? m[8].split('-').map(Number) : [m[6], m[7]];
            return { c: 'Coupe de Tunisie', s: m[0], t: m[2], d: m[3], dom: m[4], ext: m[5], bd: p[0], be: p[1], tab: m[9] || '', q: m[10] || '', prol: !!m[8] }; })
          .concat(derby ? DCALL.filter(m => m.c !== 'Coupe de Tunisie' && RG.in(m.s)) : []);
        const FA = FAALL.filter(m => pair(m.dom, m.ext) && RG.in(m.s));
        const chron = [], lines = [], add = (lab, labAr, M) => { if (!M.length) return; const o = { lab: T(lab, labAr), j: M.length, v: 0, n: 0, d: 0, ga: 0, gb: 0 };
          M.forEach(x => { const [ga, gb, r] = x, res = r || (ga > gb ? 'v' : ga < gb ? 'd' : 'n'); o.ga += ga; o.gb += gb; o[res]++; chron.push({ s: x.s, d: x.d, r: res }); }); lines.push(o); };
        const at = (x, sn, d) => { x.s = sn; x.d = d || ''; return x; };
        const side = (dom, bd, be, m) => { const x = dom === A ? [bd, be] : [be, bd]; if (m && m.tab && m.q) x.push(m.q === A ? 'v' : 'd'); return x; };
        add('Ligue 1 (depuis 1955-56)', 'الرابطة الأولى (منذ 1955-1956)', HM.map(m => at(side(m[2], m[4], m[5]), m[0], m[1])));
        [['Coupe de Tunisie', 'كأس تونس'], ['Coupe de la Ligue', 'كأس الرابطة'], ['Supercoupe de Tunisie', 'كأس السوبر التونسي']].forEach(([c, ca]) => add(c, ca, DC.filter(m => m.c === c).map(m => at(side(m.dom, m.bd, m.be, m), m.s.length === 9 ? m.s.slice(0, 5) + m.s.slice(7) : m.s, m.d)).concat(FA.filter(m => m.c === c).map(m => at(side(m.dom, m.bd, m.be), m.s, m.d)))));
        add('Ligue des champions', 'رابطة الأبطال', h2h.map(m => at(side(m[5], m[7], m[8]), m[0], m[4])));
        [['Coupe de la CAF / Confédération', 'كأس الكاف / الكونفدرالية'], ["Supercoupe d'Afrique", 'كأس السوبر الإفريقي'], ['Coupe arabe des clubs', 'كأس العرب للأندية']]
          .forEach(([c, ca]) => add(c, ca, FA.filter(m => m.c === c).map(m => at(side(m.dom, m.bd, m.be), m.s, m.d))));
        if (derby && RG.all()) add("Avant l'indépendance (championnat et coupe)", 'قبل الاستقلال (البطولة والكأس)', D56ALL.map(m => at(side(m.dom, +m.buts_dom, +m.buts_ext), m.saison.length === 9 ? m.saison.slice(0, 5) + m.saison.slice(7) : m.saison)));
        if (lines.length > 1) {
          const tot = lines.reduce((t, o) => { ['j', 'v', 'n', 'd', 'ga', 'gb'].forEach(k => t[k] += o[k]); return t; }, { lab: T('Total', 'المجموع'), j: 0, v: 0, n: 0, d: 0, ga: 0, gb: 0 });
          const tr = (o, b) => `<tr${b ? ' class="tot"' : ''}><td>${b ? '<b>' + o.lab + '</b>' : o.lab}</td><td>${o.j}</td><td class="${o.v > o.d ? 'w' : ''}">${o.v}</td><td>${o.n}</td><td class="${o.d > o.v ? 'w' : ''}">${o.d}</td><td>${o.ga}-${o.gb}</td></tr>`;
          const cup = DC.filter(m => m.c === 'Coupe de Tunisie').slice().reverse();
          const tot_html = `<h3 id="derby-total">${T('Toutes compétitions', 'كلّ المسابقات')} : ${tot.j} ${T('matchs', 'مباراة')}</h3>
          ${vsHero(nm(A), nm(B), tot.v, tot.n, tot.d, T('toutes compétitions', 'كلّ المسابقات'))}
          ${catch2(tot.v, tot.d, chron.filter(x => x.r === 'v'), chron.filter(x => x.r === 'd'), T('victoires toutes compétitions', 'انتصارًا في كلّ المسابقات'), 'انتصارًا في كلّ المسابقات')}
          <div class="table-wrap"><table class="a-table derby-tot"><thead><tr><th>${T('Compétition', 'المسابقة')}</th><th>${T('Matchs', 'المباريات')}</th><th>${esc(nm(A))}</th><th>${T('Nuls', 'التعادل')}</th><th>${esc(nm(B))}</th><th>${T('Buts', 'الأهداف')}</th></tr></thead><tbody>${lines.map(o => tr(o)).join('')}${tr(tot, 1)}</tbody></table></div>
          <p class="tool-sum">${T('Un match gagné après prolongation ou aux tirs au but compte comme une victoire.', 'المباراة التي تُحسم بعد الوقت الإضافي أو بركلات الترجيح تُحتسب انتصارًا.')}${RG.all() ? '' : ' ' + T("Les matchs d'avant l'indépendance ne comptent que sur toute la période.", 'مباريات ما قبل الاستقلال لا تُحتسب إلّا عند اختيار كلّ الفترة.')}</p>
          ${cup.length ? `<details class="h2h-all"><summary>${derby ? T('Les derbys en Coupe de Tunisie', 'الدربي في كأس تونس') : T('Les matchs en Coupe de Tunisie', 'المباريات في كأس تونس')} (${cup.length})</summary><div class="table-wrap"><table class="a-table">${cup.map(m => { const [ga, gb, r] = side(m.dom, m.bd, m.be, m); return `<tr><td>${esc(m.s)}</td><td>${esc(m.t)}</td><td>${esc(nm(m.dom))}</td><td class="${r ? (r === 'v' ? 'w' : 'l') : ga > gb ? 'w' : ga < gb ? 'l' : ''}"><b>${m.bd}-${m.be}</b>${m.prol ? ` <small>${T('a.p.', 'بعد التمديد')}</small>` : ''}${m.tab ? ` <small>(${T('t.a.b.', 'ترجيح')} ${esc(m.tab)})</small>` : ''}</td><td>${esc(nm(m.ext))}</td><td>${m.q ? T('qualifié : ', 'المتأهّل: ') + esc(nm(m.q)) : ''}</td><td class="mv">${play(MVD[[m.dom, m.ext, m.d].join('|')])}${ana(m.s, m.dom, m.ext, m.d)}</td></tr>`; }).join('')}</table></div></details>` : ''}
          ${DC.some(m => m.c !== 'Coupe de Tunisie') ? `<p class="tool-sum">${DC.filter(m => m.c !== 'Coupe de Tunisie').map(m => `${m.c === 'Coupe de la Ligue' ? T('Coupe de la Ligue', 'كأس الرابطة') : T('Supercoupe', 'كأس السوبر')} ${esc(m.s)} : ${esc(AR && window.taTr ? window.taTr(nm(m.dom)) : nm(m.dom))} ${AR ? m.bd + '\u200f-\u200f' + m.be : m.bd + '-' + m.be} ${esc(AR && window.taTr ? window.taTr(nm(m.ext)) : nm(m.ext))}`).join(' · ')}</p>` : ''}
          <p class="src">${T('Sources : Taraji Archives (Ligue 1, Coupe de Tunisie, compétitions africaines et arabes, Supercoupe)' + (derby ? ' ; Wikipédia, « Derby tunisois » (Coupe de la Ligue, Supercoupes 1970 et 1979, avant l\'indépendance).' : '.'), 'المصادر: Taraji Archives (الرابطة الأولى، كأس تونس، المسابقات الإفريقية والعربية، كأس السوبر)' + (derby ? '؛ ويكيبيديا، «دربي العاصمة» (كأس الرابطة، كأس السوبر 1970 و1979، ما قبل الاستقلال).' : '.'))}</p>`;
          html = html.slice(0, headLen) + tot_html + html.slice(headLen);
        }
        const D56 = derby ? D56ALL : [];
        if (D56.length) {
          const O = A;
          const res = m => { const w = m.vainqueur_officiel || (+m.buts_dom > +m.buts_ext ? m.dom : +m.buts_dom < +m.buts_ext ? m.ext : ''); return w === O ? 'v' : w ? 'd' : 'n'; };
          const c = { v: 0, n: 0, d: 0 }; D56.forEach(m => c[res(m)]++);
          const sc = m => m.dom === O ? `${m.buts_dom}-${m.buts_ext}` : `${m.buts_ext}-${m.buts_dom}`;
          html += `<h3 id="avant1956">${T("Avant l'indépendance", 'قبل الاستقلال')} : ${D56.length} ${T('matchs connus', 'مباراة معروفة')}</h3>
          <p class="tool-sum"><span>${esc(nm(A))}</span> : <b>${c.v}</b> ${T('victoires', 'انتصارًا')} · <b>${c.n}</b> ${T('nuls', 'تعادلًا')} · <span>${esc(nm(B))}</span> : <b>${c.d}</b> ${T('victoires', 'انتصارًا')}</p>
          <p class="tool-sum">${T("Championnat de 1923-24 à 1954-55 et Coupe de Tunisie. L'encyclopédie du Dr Mohamed Dhifallah donne d'autres totaux : 15 victoires de l'Espérance contre 8 au Club Africain (p. 144), et 15 contre 10 (p. 267).", 'البطولة من 1923-1924 إلى 1954-1955 وكأس تونس. وتذكر موسوعة الدكتور محمد ضيف الله أرقامًا أخرى: 15 انتصارًا للترجي مقابل 8 للنادي الإفريقي (ص 144)، و15 مقابل 10 (ص 267).')}</p>
          <details class="h2h-all"><summary>${T('Tous les matchs connus', 'كلّ المباريات المعروفة')} (${D56.length})</summary><div class="table-wrap"><table class="a-table">${D56.map(m => `<tr><td>${esc(m.saison)}</td><td>${m.competition === 'Championnat' ? T('Championnat', 'البطولة') : T('Coupe de Tunisie', 'كأس تونس')}${m.note ? ` <small>(${esc(m.note)})</small>` : ''}</td><td>${esc(nm(m.dom))}</td><td><b>${m.buts_dom}-${m.buts_ext}</b></td><td>${esc(nm(m.ext))}</td></tr>`).join('')}</table></div>
          <p class="tool-sum">${T('Sources : Wikipédia, « Derby tunisois » (d\'après La Dépêche tunisienne, Le Petit Matin et Lotfi Zahi) ; presse du 26 décembre 1938 pour la Coupe.', 'المصادر: ويكيبيديا، «دربي العاصمة» (نقلًا عن «لا ديباش تونيزيان» و«لو بوتي ماتان» ولطفي الزاهي)؛ صحافة 26 ديسمبر 1938 بالنسبة إلى الكأس.')}</p></details>`;
        }
      }
      if (!a.saisons && !b.saisons && !HM.length && !h2h.length && !a.cafp && !b.cafp) html += `<p class="tool-sum daf-warn">Aucune donnée pour ces deux clubs sur cette période.</p>`;
      $('#cmpOut').innerHTML = html;
      { const a = $('#cmpA').value, b = $('#cmpB').value;
        dosBox($('#cmpOut'), pairIs(a, b, EST, 'club-africain') ? ['derbys-chiboub', 'derby-de-la-fuite', 'durin-milazzo-derbys'] : pairIs(a, b, EST, 'etoile-sahel') ? ['classicos-etoile', 'penaltys-chiffres', 'eternel-second']
          : [a, b].includes(EST) ? ['eternel-second', 'chiboub-titres', 'penaltys-chiffres'] : null); }
      const bm = $('#bwMin'); if (bm) bm.onchange = () => { BWMIN = +bm.value; draw(); };
    };
    sa.onchange = sb.onchange = draw;
    $('#cmpSwap').onclick = () => { [sa.value, sb.value] = [sb.value, sa.value]; draw(); };
    draw();
  }
  // ------------------------------------------------------------ larges victoires (commun)
  // L : [{g, p, html}] matchs gagnés du point de vue du vainqueur (g buts marqués, p encaissés)
  const bigWins = (L, min) => {
    const big = L.filter(x => x.g - x.p >= min), groups = {};
    big.forEach(x => (groups[x.g + '-' + x.p] = groups[x.g + '-' + x.p] || []).push(x));
    const keys = Object.keys(groups).sort((a, b) => { const [ag, ap] = a.split('-').map(Number), [bg, bp] = b.split('-').map(Number); return (bg - bp) - (ag - ap) || bg - ag; });
    return { n: big.length, chips: keys.map(k => `<details class="bw"><summary><b>${k}</b>${groups[k].length > 1 ? ` <small>×${groups[k].length}</small>` : ''}</summary><ul>${groups[k].map(x => `<li>${x.html}</li>`).join('')}</ul></details>`).join('') };
  };
  const bigBlock = (sides, min, best) => sides.map(([name, L]) => { const r = bigWins(L, min);
    return `<div class="bw-side"><p class="bw-h"><b>${esc(name)}</b> : ${r.n ? r.n + (r.n > 1 ? ' larges victoires' : ' large victoire') : 'aucune large victoire'}</p>${r.n ? `<div class="bw-list">${r.chips}</div>` : (best(L) ? `<p class="tool-sum">Plus large victoire : ${best(L)}</p>` : '')}</div>`; }).join('');

  // ------------------------------------------------------------ face à face africain (club / pays)
  // ------------------------------------------------------------ combobox de recherche (clubs / pays)
  // sel : <select> caché, source de vérité (valeur, événement change) ; items : [{v, label, sub, grp, key, rank}]
  const nrm = s => String(s || '').normalize('NFD').replace(/[̀-ًͯ-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const T = s => (window.TA_LANG === 'ar' && window.taTr) ? window.taTr(s) : s;
  function combo(root, sel, items, onPick) {
    const inp = root.querySelector('input'), ul = root.querySelector('ul'), live = $('#dafLive');
    let shown = [], act = -1, open = false;
    const byV = new Map(items.map(x => [x.v, x]));
    const show = x => x ? x.label : '';
    const sync = () => { inp.value = show(byV.get(sel.value)); };
    const close = restore => { open = false; ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); act = -1; if (restore) sync(); };
    const setAct = i => { act = i; [...ul.querySelectorAll('[role=option]')].forEach((li, k) => li.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      const li = ul.querySelector(`[data-i="${i}"]`); if (li) { inp.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } };
    const render = q => {
      const n = nrm(q); let res;
      if (!n) res = items.filter(x => x.grp === 'p').concat(items.filter(x => x.grp === 'c').slice(0, 40));
      else {
        const words = n.split(' ');
        res = items.map(x => { if (!words.every(w => x.key.includes(w))) return null; const nl = nrm(x.label);
            return { x, s: (nl === n ? 0 : nl.startsWith(n) ? 1 : (' ' + x.key).includes(' ' + words[0]) ? 2 : 3) * 1e6 - x.rank }; })
          .filter(Boolean).sort((a, b) => a.s - b.s).slice(0, 60).map(r => r.x);
      }
      shown = res;
      let h = '', lastG = '';
      res.forEach((x, i) => { const g = !n ? (x.grp === 'p' ? T('Pays (tous leurs clubs)') : T('Clubs les plus présents')) : '';
        if (g && g !== lastG) { h += `<li role="presentation" class="cbx-g">${esc(g)}</li>`; lastG = g; }
        h += `<li role="option" id="${ul.id}-${i}" data-i="${i}" aria-selected="false" class="${x.grp === 'p' ? 'is-p' : ''}${x.v === sel.value ? ' is-cur' : ''}">${x.grp === 'p' ? `<span class="cbx-tag">${esc(T('Pays'))}</span>` : badge(x.v)}<span class="cbx-n">${esc(x.label)}</span><small>${esc(x.sub)}</small></li>`; });
      if (!res.length) h = `<li role="presentation" class="cbx-none">${esc(T('Aucun résultat'))}</li>`;
      ul.innerHTML = h; ul.hidden = false; open = true; inp.setAttribute('aria-expanded', 'true');
      live.textContent = res.length ? (n ? res.length + ' ' + T(res.length > 1 ? 'résultats' : 'résultat') : '') : T('Aucun résultat');
      setAct(n && res.length ? 0 : -1);
    };
    const pick = i => { const x = shown[i]; if (!x) return; sel.value = x.v; close(); sync(); onPick(); };
    inp.addEventListener('focus', () => { inp.select(); render(''); });
    inp.addEventListener('click', () => { if (!open) render(''); });
    inp.addEventListener('input', () => render(inp.value));
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) render(''); setAct(Math.min(act + 1, shown.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(Math.max(act - 1, 0)); }
      else if (e.key === 'Enter') { if (open && act >= 0) { e.preventDefault(); pick(act); } }
      else if (e.key === 'Escape') { if (open) { e.preventDefault(); close(true); } }
      else if (e.key === 'Tab') close(true);
    });
    ul.addEventListener('mousedown', e => e.preventDefault()); // garde le focus dans le champ
    ul.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) pick(+li.dataset.i); });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) close(true); }, 120));
    document.addEventListener('ta-ar-ready', () => { items.forEach(x => { x.label = T(x.fr); x.sub = T(x.subfr); }); sync(); });
    sync();
    return { sync };
  }

  // ------------------------------------------------------------ face à face africain (club / pays)
  async function duelAfrique() {
    const [clubs, K, PA, VV] = await Promise.all([load('clubs.json'), load('caf.json'), load('pays.json').catch(() => ({})), load('videos.json').catch(() => ({ videos: [] }))]); C = clubs; await anaP;
    const AV = {}; VV.videos.forEach(v => { const m = v.match; if (!m || m.comp !== 'CAF-CL') return; [m.date ? [m.dom, m.ext, m.date].join('|') : '', [m.saison, m.dom, m.ext].join('|')].filter(Boolean).forEach(k => { if (!AV[k] || (AV[k].ch && !v.ch)) AV[k] = v; }); });
    const avid = m => { const v = (m[4] && AV[[m[5], m[6], m[4]].join('|')]) || AV[[m[0], m[5], m[6]].join('|')]; return (v ? `<a class="mv" href="mediatheque.html#v-${esc(v.id)}" title="${T('Voir le match')}" aria-label="${T('Voir le match')}">▶</a>` : '') + ana(m[0], m[5], m[6], m[4]); };
    const AR = window.TA_LANG === 'ar';
    const pays = id => (C[id] && C[id].p) || '';
    const M0 = K.matchs.filter(m => m[9]);
    const played = new Set(M0.flatMap(m => [m[5], m[6]]));
    const nbm = {}; M0.forEach(m => { nbm[m[5]] = (nbm[m[5]] || 0) + 1; nbm[m[6]] = (nbm[m[6]] || 0) + 1; });
    const P = [...new Set([...played].map(pays).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const byP = {}; [...played].forEach(c => (byP[pays(c)] = byP[pays(c)] || []).push(c));
    const nbp = {}; P.forEach(p => nbp[p] = byP[p].reduce((s, c) => s + (nbm[c] || 0), 0));
    const fill = s => s.innerHTML = P.map(p => `<option value="p:${esc(p)}">${esc(p)}</option>`).join('') + [...played].map(c => `<option value="${esc(c)}">${esc(nm(c))}</option>`).join('');
    const sa = $('#dafA'), sb = $('#dafB'), se = $('#dafEp'), sp = $('#dafPh'), sl = $('#dafLieu');
    fill(sa); fill(sb);
    const valid = v => v && (v.startsWith('p:') ? P.includes(v.slice(2)) : played.has(v));
    const okIn = (el, v) => [...el.options].some(o => o.value === v) ? v : '';
    let A = params.get('a'), B = params.get('b'), bad = [];
    if (A && !valid(A)) { bad.push(A); A = ''; } if (B && !valid(B)) { bad.push(B); B = ''; }
    sa.value = A || EST; sb.value = B || 'p:Égypte';
    const EDS = [...new Set(M0.map(m => sk(m[0])))].sort((x, y) => x - y).map(k => k + '-' + String((k + 1) % 100).padStart(2, '0'));
    const RG = rangeSel($('#dafDe'), $('#dafJq'), EDS, () => draw());
    se.value = okIn(se, params.get('ep') || ''); sp.value = okIn(sp, params.get('ph') || ''); sl.value = okIn(sl, params.get('lieu') || '');
    const msg = t => { const m = $('#dafMsg'); m.textContent = t; clearTimeout(msg.k); if (t) msg.k = setTimeout(() => m.textContent = '', 6000); };
    if (bad.length) msg(T('Lien incomplet : club ou pays introuvable, sélection par défaut affichée.'));
    // éléments de recherche
    const items = P.map(p => ({ v: 'p:' + p, grp: 'p', fr: p, subfr: byP[p].length + ' clubs', rank: nbp[p] * 1000,
        key: nrm([p, PA[p] || '', 'pays'].join(' ')) }))
      .concat([...played].map(c => ({ v: c, grp: 'c', fr: nm(c), subfr: pays(c), rank: nbm[c] || 0,
        key: nrm([nm(c), C[c].ar || '', C[c].s || '', (C[c].v || '').replace(/\|/g, ' '), pays(c), PA[pays(c)] || ''].join(' ')) })))
      .sort((a, b) => b.rank - a.rank);
    items.forEach(x => { x.label = T(x.fr); x.sub = T(x.subfr); });
    const label = v => v.startsWith('p:') ? 'les clubs de ' + v.slice(2) : nm(v);
    const short = v => v.startsWith('p:') ? v.slice(2) : nm(v);
    const inS = (v, c) => v.startsWith('p:') ? pays(c) === v.slice(2) : c === v;
    const elim = {}; K.parcours.forEach(p => { if (p[4]) elim[p[0] + '|' + p[1]] = p[4]; });
    const sc = m => `${esc(m[0])} · ${esc(m[1])}${m[3] === 'aller' || m[3] === 'retour' ? ' (' + esc(m[3]) + ')' : ''} : ${esc(nm(m[5]))} ${m[7]}-${m[8]} ${esc(nm(m[6]))}${m[4] ? ' · ' + esc(m[4].split('-').reverse().join('/')) : ''}`;
    const tally = L => { const t = { j: L.length, v: 0, n: 0, d: 0, bp: 0, bc: 0 }; L.forEach(x => { t.bp += x.ga; t.bc += x.gb; x.ga > x.gb ? t.v++ : x.ga < x.gb ? t.d++ : t.n++; }); return t; };
    const keep = m => { const y = +m[0].slice(0, 4); if (!RG.in(m[0])) return false; if (se.value === 'ccc' && y >= 1997) return false; if (se.value === 'ldc' && y < 1997) return false;
      const ko = m[3] !== 'poule'; if (sp.value === 'ko' && !ko) return false; if (sp.value === 'poules' && ko) return false; return true; };
    const lieuOf = (m, aHome) => m[3] === 'unique' || m[3] === 'appui' ? 'neu' : aHome ? 'dom' : 'ext';
    const actifs = () => [RG.all() ? '' : RG.label(), se.value && se.selectedOptions[0].textContent, sp.value && sp.selectedOptions[0].textContent, sl.value && sl.selectedOptions[0].textContent].filter(Boolean);
    const filtNote = () => { const f = actifs(); return f.length ? (AR ? 'عوامل التصفية المطبّقة:' : T('Filtres appliqués :')) + ' ' + f.map(x => AR ? T(x) : x).join(' · ') : T('Toutes époques, phases et lieux.'); };
    const AR0 = document.documentElement.lang === 'ar', T0 = (f, a) => AR0 ? a : f;
    const yr = (sn, d) => d && /^\d{4}/.test(d) ? +d.slice(0, 4) : (/^\d{4}-/.test(sn) ? +sn.slice(0, 4) + 1 : +String(sn).slice(0, 4));
    const skey = (sn, d) => String(sn).slice(0, 4) + (d || '');
    // L : liste chronologique des réussites du club en tête ({s, d}) ; n : total de l'autre club
    const catchup = (lead, other, n, L, what, whatAr) => {
      if (!n || L.length <= n) return '';
      const x = L.slice().sort((p, q) => skey(p.s, p.d).localeCompare(skey(q.s, q.d)))[n - 1], ago = new Date().getFullYear() - yr(x.s, x.d);
      if (ago < 1) return '';
      const ans = ago === 1 ? 'سنة واحدة' : ago === 2 ? 'سنتين' : ago <= 10 ? ago + ' سنوات' : ago + ' سنة';
      return `<p class="tool-sum catch">⏱ ${T0(`<span>${esc(nm(other))}</span> : ${n} ${n === 1 ? what.replace(/^Ligues/, 'Ligue').replace(/^titres/, 'titre').replace(/^victoires/, 'victoire') : what}. <span>${esc(nm(lead))}</span> avait atteint ce total dès ${esc(x.s)}, il y a ${ago} an${ago > 1 ? 's' : ''}.`,
        `<span>${esc(nm(other))}</span>: ${n} ${whatAr}. وقد بلغ <span>${esc(nm(lead))}</span> هذا العدد منذ موسم ${esc(x.s)}، أي قبل ${ans}.`)}</p>`;
    };
    const catch2 = (n1, n2, L1, L2, what, whatAr) => n1 > n2 ? catchup(A, B, n2, L1, what, whatAr) : n2 > n1 ? catchup(B, A, n1, L2, what, whatAr) : '';
    const draw = () => {
      A = sa.value; B = sb.value; setParams({ a: A, b: B, ep: se.value, ph: sp.value, lieu: sl.value, ...RG.params() });
      cA.sync(); cB.sync();
      const f = actifs(); $('#dafFon').textContent = f.length ? '(' + f.length + ') ' + f.join(' · ') : '';
      const out = $('#dafOut');
      const head = `<div class="cmp-head"><h2>${A.startsWith('p:') ? '' : badge(A)}${esc(short(A))}</h2><span class="vs">contre</span><h2>${B.startsWith('p:') ? '' : badge(B)}${esc(short(B))}</h2></div>`;
      if (A === B) { out.innerHTML = head + `<p class="tool-sum daf-warn">${A.startsWith('p:') ? 'Choisissez deux côtés différents : par exemple un club contre un pays, ou deux pays.' : 'Choisissez deux clubs différents : un club ne peut pas être comparé à lui-même.'}</p>`; return; }
      // club contre son propre pays : on compte ses matchs contre les autres clubs de ce pays (explicite)
      let note = '';
      if (!A.startsWith('p:') && B.startsWith('p:') && pays(A) === B.slice(2)) note = `Matchs de ${esc(nm(A))} contre les autres clubs de ${esc(B.slice(2))} en Ligue des champions (rencontres entre clubs du même pays).`;
      if (A.startsWith('p:') && !B.startsWith('p:') && pays(B) === A.slice(2)) note = `Matchs de ${esc(nm(B))} contre les autres clubs de ${esc(A.slice(2))} en Ligue des champions (rencontres entre clubs du même pays).`;
      // matchs orientés du point de vue du côté A
      let L = [];
      M0.forEach(m => {
        if (!keep(m)) return;
        let o = null;
        if (inS(A, m[5]) && inS(B, m[6]) && !(inS(A, m[6]) && inS(B, m[5]) && m[5] > m[6])) o = { m, a: m[5], b: m[6], ga: m[7], gb: m[8], lieu: lieuOf(m, true) };
        else if (inS(A, m[6]) && inS(B, m[5])) o = { m, a: m[6], b: m[5], ga: m[8], gb: m[7], lieu: lieuOf(m, false) };
        if (!o || o.a === o.b) return;
        if (sl.value && o.lieu !== sl.value) return;
        L.push(o);
      });
      L.reverse();
      let html = head + (note ? `<p class="tool-sum daf-note">${note}</p>` : '') + `<p class="daf-scope">${esc(filtNote())}</p>`;
      if (!L.length) { out.innerHTML = html + `<p class="tool-sum daf-warn">Aucun match entre ${esc(label(A))} et ${esc(label(B))} en Ligue des champions${actifs().length ? ' avec ces filtres' : ''}.</p>` + palmares() + nationsTable(); bindNations(); live(0); dosBox(out, [A, B].includes(EST) || [A, B].some(v => v.startsWith('p:') && v.slice(2) === 'Tunisie') ? (pairIs(A, B, EST, 'wydad-ac') ? ['var-2019', 'finales-africaines', 'double-2018-2019'] : ['finales-africaines', 'records-africains', 'double-2018-2019']) : null); return; }
      const t = tally(L);
      const row = (lab, x, y) => `<div class="cmp-row"><span class="a${x > y ? ' win' : ''}">${x}</span><span class="lab">${lab}</span><span class="b${y > x ? ' win' : ''}">${y}</span></div>`;
      const ties = {}; L.filter(x => x.m[3] === 'aller' || x.m[3] === 'retour' || x.m[3] === 'unique' || x.m[3] === 'appui').forEach(x => { const k = x.m[0] + '|' + x.m[1] + '|' + x.a + '|' + x.b; (ties[k] = ties[k] || { a: x.a, b: x.b, ed: x.m[0], L: [] }).L.push(x); });
      let qa = 0, qb = 0; const tieList = Object.values(ties).map(T2 => { const q = elim[T2.ed + '|' + T2.b] === T2.a ? 'A' : elim[T2.ed + '|' + T2.a] === T2.b ? 'B' : ''; if (q === 'A') qa++; if (q === 'B') qb++; return { ...T2, q }; });
      html += `<h3>Bilan : ${pl(t.j, 'match')}</h3>${vsHero(short(A), short(B), t.v, t.n, t.d, document.documentElement.lang === 'ar' ? 'رابطة الأبطال' : 'Ligue des champions')}<div class="daf-kpi"><span><b>${t.bp}-${t.bc}</b>${'Buts'}</span>${qa + qb ? `<span><b>${qa}-${qb}</b>${'Qualifications'}</span>` : ''}</div>
        <div class="cmp-rows">${row('Victoires', t.v, t.d)}${row('Matchs nuls', t.n, t.n)}${row('Buts marqués', t.bp, t.bc)}${row('Victoires à domicile', L.filter(x => x.lieu === 'dom' && x.ga > x.gb).length, L.filter(x => x.lieu === 'ext' && x.ga < x.gb).length)}${row('Victoires à l\'extérieur', L.filter(x => x.lieu === 'ext' && x.ga > x.gb).length, L.filter(x => x.lieu === 'dom' && x.ga < x.gb).length)}${qa + qb ? row('Qualifications en élimination directe', qa, qb) : ''}</div>`;
      html += `<p class="tool-sum">Dernier match : ${sc(L[0].m)} · premier : ${sc(L[L.length - 1].m)}</p>`;
      html += palmares();
      const mk = (x, forA) => ({ g: forA ? x.ga : x.gb, p: forA ? x.gb : x.ga, html: sc(x.m) });
      const bestOf = W => { const w = W.slice().sort((p, q) => (q.g - q.p) - (p.g - p.p) || q.g - p.g)[0]; return w ? `<b>${w.g}-${w.p}</b> · ${w.html}` : ''; };
      html += `<h3>Les larges victoires <small class="bw-note">(3 buts d'écart ou plus)</small></h3><div class="bw-wrap">${bigBlock([[short(A), L.filter(x => x.ga > x.gb).map(x => mk(x, true))], [short(B), L.filter(x => x.gb > x.ga).map(x => mk(x, false))]], 3, bestOf)}</div>`;
      const grp = {}; L.forEach(x => { const k = (A.startsWith('p:') ? x.a + '|' : '') + x.b; (grp[k] = grp[k] || []).push(x); });
      const rows = Object.entries(grp).map(([k, G]) => ({ k, G, t: tally(G) })).sort((p, q) => q.t.j - p.t.j || (q.t.v - q.t.d) - (p.t.v - p.t.d));
      html += `<h3>Détail ${A.startsWith('p:') ? 'affiche par affiche' : 'club par club'} <small class="bw-note">(${pl(rows.length, A.startsWith('p:') ? 'affiche' : 'adversaire')})</small></h3>
        <div class="daf-head"><span>${A.startsWith('p:') ? 'Affiche' : 'Adversaire'}</span><span>J</span><span>V</span><span>N</span><span>D</span><span>Buts</span></div>
        <div class="daf-list">${rows.map(({ k, G, t: s }) => { const [ca, cb] = A.startsWith('p:') ? k.split('|') : [A, k];
          const tl = tieList.filter(T2 => T2.a === ca && T2.b === cb && T2.q);
          return `<details class="daf-row"><summary><span class="who">${A.startsWith('p:') ? `${badge(ca)}${esc(nm(ca))} – ` : ''}${badge(cb)}${esc(nm(cb))}<small>${esc(pays(cb))}</small></span><span>${s.j}</span><span class="v">${s.v}</span><span>${s.n}</span><span class="d">${s.d}</span><span>${s.bp}-${s.bc}</span></summary>
          ${tl.length ? `<p class="tool-sum">Doubles confrontations : ${tl.map(T2 => `${esc(T2.ed)} ${T2.q === 'A' ? esc(nm(ca)) : esc(nm(cb))} qualifié`).join(' · ')}</p>` : ''}
          <div class="table-wrap"><table class="a-table">${G.map(x => { const r = x.ga > x.gb ? 'w' : x.ga < x.gb ? 'l' : ''; return `<tr><td>${esc(x.m[0])}</td><td>${esc(x.m[1])}${x.m[3] === 'aller' || x.m[3] === 'retour' ? ' · ' + esc(x.m[3]) : ''}</td><td>${esc(x.m[4] ? x.m[4].split('-').reverse().join('/') : '')}</td><td>${esc(nm(x.m[5]))}</td><td class="${r}"><b>${x.m[7]}-${x.m[8]}</b></td><td>${esc(nm(x.m[6]))}</td><td class="mv">${avid(x.m)}</td></tr>`; }).join('')}</table></div></details>`; }).join('')}</div>`;
      out.innerHTML = html + nationsTable(); bindNations(); live(t.j);
      dosBox(out, [A, B].includes(EST) || [A, B].some(v => v.startsWith('p:') && v.slice(2) === 'Tunisie') ? (pairIs(A, B, EST, 'wydad-ac') ? ['var-2019', 'finales-africaines', 'double-2018-2019'] : ['finales-africaines', 'records-africains', 'double-2018-2019']) : null);
    };
    const live = n => { $('#dafLive').textContent = short(A) + ' – ' + short(B) + ' : ' + n + ' ' + T(n > 1 ? 'matchs' : 'match'); };
    // bilan du côté A contre chaque pays — mêmes filtres que le bilan, indiqués en clair
    function nationsTable() {
      const R = {};
      M0.forEach(m => {
        if (!keep(m)) return;
        let b, ga, gb, aHome;
        if (inS(A, m[5]) && !inS(A, m[6])) { b = m[6]; ga = m[7]; gb = m[8]; aHome = true; } else if (inS(A, m[6]) && !inS(A, m[5])) { b = m[5]; ga = m[8]; gb = m[7]; aHome = false; } else return;
        if (sl.value && lieuOf(m, aHome) !== sl.value) return;
        const p = pays(b) || '?'; const t = R[p] || (R[p] = { j: 0, v: 0, n: 0, d: 0, bp: 0, bc: 0 }); t.j++; t.bp += ga; t.bc += gb; ga > gb ? t.v++ : ga < gb ? t.d++ : t.n++;
      });
      const L = Object.entries(R).sort((x, y) => y[1].j - x[1].j);
      if (!L.length) return '';
      return `<section class="daf-sec"><h3>${esc(short(A))} contre chaque pays</h3><p class="daf-scope">${esc(filtNote())}</p><p class="tool-sum">Cliquez sur un pays pour l'afficher en face.</p>
        <div class="table-wrap"><table class="a-table daf-nat"><thead><tr><th class="l">Pays</th><th>J</th><th>V</th><th>N</th><th>D</th><th>Buts</th><th>% vict.</th></tr></thead><tbody>${L.map(([p, t]) => `<tr><td class="l"><a href="?a=${encodeURIComponent(A)}&b=${encodeURIComponent('p:' + p)}" data-p="${esc(p)}">${esc(p)}</a></td><td>${t.j}</td><td>${t.v}</td><td>${t.n}</td><td>${t.d}</td><td>${t.bp}-${t.bc}</td><td>${Math.round(t.v / t.j * 100)} %</td></tr>`).join('')}</tbody></table></div></section>`;
    }
    // palmarès et records des deux côtés en Ligue des champions (tous adversaires) — filtres époque et période seulement
    const RANK = { prelim: 0, poules: 1, quarts: 2, demis: 3, finale: 4 };
    const PREM = new Set((K.premiers || []).map(x => x[0] + '|' + x[1]));
    function palmares() {
      const edOk = ed => { const y = +String(ed).slice(0, 4); if (!RG.in(ed)) return false; if (se.value === 'ccc' && y >= 1997) return false; if (se.value === 'ldc' && y < 1997) return false; return true; };
      const stat = S => {
        const P = K.parcours.filter(p => inS(S, p[1]) && edOk(p[0]));
        const r = p => p[3] === 'Vainqueur' ? 5 : RANK[p[2]] ?? 0;
        const t = { part: P.length, tit: P.filter(p => r(p) === 5), fin: P.filter(p => r(p) >= 4), dem: P.filter(p => r(p) >= 3), qua: P.filter(p => r(p) >= 2),
          prem: P.filter(p => PREM.has(p[0] + '|' + p[1])).length, pou: new Set(), j: 0, v: 0, n: 0, d: 0, bp: 0, bc: 0, vic: [] };
        M0.forEach(m => {
          if (!edOk(m[0])) return;
          [[m[5], m[7], m[8]], [m[6], m[8], m[7]]].forEach(([c, g, p]) => {
            if (!inS(S, c)) return;
            t.j++; t.bp += g; t.bc += p; g > p ? (t.v++, t.vic.push({ s: m[0], d: m[4] })) : g < p ? t.d++ : t.n++;
            if (m[3] === 'poule') t.pou.add(m[0] + '|' + c);
          });
        });
        t.pou = t.pou.size; return t;
      };
      const a = stat(A), b = stat(B);
      if (!a.part && !b.part && !a.j && !b.j) return '';
      const row = (lab, x, y, fmt = v => v, inv) => { const [p, q] = inv ? [y, x] : [x, y]; return `<div class="cmp-row"><span class="a${p > q ? ' win' : ''}">${fmt(x)}</span><span class="lab">${lab}</span><span class="b${q > p ? ' win' : ''}">${fmt(y)}</span></div>`; };
      const pct = t => t.j ? Math.round(t.v / t.j * 100) : 0;
      const pays2 = A.startsWith('p:') || B.startsWith('p:');
      let h = `<section class="daf-sec daf-palm"><h3>Palmarès et records en Ligue des champions</h3><p class="daf-scope">${T('Tous adversaires confondus')}${pays2 ? T(' (total des clubs du pays)') : ''}${RG.all() && !se.value ? T(', depuis 1964') : ' · ' + esc([RG.all() ? '' : RG.label(), se.value && se.selectedOptions[0].textContent].filter(Boolean).join(' · '))}</p>
        <div class="cmp-head daf-palm-h"><b>${esc(short(A))}</b><span></span><b>${esc(short(B))}</b></div>
        <div class="cmp-rows">${row('Titres', a.tit.length, b.tit.length)}${row('Finales jouées', a.fin.length, b.fin.length)}${row('Demi-finales atteintes', a.dem.length, b.dem.length)}${row('Quarts de finale atteints', a.qua.length, b.qua.length)}${row('Phases de poules jouées', a.pou, b.pou)}${row('Premier de sa poule', a.prem, b.prem)}${row('Participations', a.part, b.part)}</div>
        <div class="cmp-rows">${row('Matchs joués', a.j, b.j)}${row('Victoires', a.v, b.v)}${row('Matchs nuls', a.n, b.n)}${row('Défaites', a.d, b.d, undefined, 1)}${row('Buts marqués', a.bp, b.bp)}${row('Buts encaissés', a.bc, b.bc, undefined, 1)}${row('% de victoires', pct(a), pct(b), v => v + ' %')}</div>`;
      if (!pays2) h += catch2(a.tit.length, b.tit.length, a.tit.map(p => ({ s: p[0] })), b.tit.map(p => ({ s: p[0] })), 'titres', 'ألقاب') + catch2(a.fin.length, b.fin.length, a.fin.map(p => ({ s: p[0] })), b.fin.map(p => ({ s: p[0] })), 'finales', 'نهائيات') + catch2(a.v, b.v, a.vic, b.vic, 'victoires', 'انتصارات');
      const lst = (lab, L) => L.length ? `<p class="tool-sum"><b>${lab}</b> ${L.map(p => esc(p[0]) + (pays2 ? ' (' + esc(nm(p[1])) + ')' : '')).join(' · ')}</p>` : '';
      h += `<details class="daf-palm-d"><summary>Les saisons</summary>${[[A, a], [B, b]].map(([S, t]) => `<h4>${esc(short(S))}</h4>${lst('Titres :', t.tit)}${lst('Finales :', t.fin)}${lst('Demi-finales :', t.dem)}${t.tit.length + t.fin.length + t.dem.length ? '' : '<p class="tool-sum">Aucune demi-finale.</p>'}`).join('')}</details></section>`;
      return h;
    }
    function bindNations() { document.querySelectorAll('.daf-nat a[data-p]').forEach(a => a.onclick = e => { e.preventDefault(); sb.value = 'p:' + a.dataset.p; draw(); $('#cbxB').scrollIntoView({ block: 'start' }); }); }
    const cA = combo($('#cbxA'), sa, items, () => draw()), cB = combo($('#cbxB'), sb, items, () => draw());
    se.onchange = sp.onchange = sl.onchange = draw;
    $('#dafSwap').onclick = () => { [sa.value, sb.value] = [sb.value, sa.value]; draw(); msg(T('Côtés inversés.')); };
    $('#dafReset').onclick = () => { se.value = sp.value = sl.value = ''; RG.reset(); draw(); msg(T('Filtres réinitialisés.')); };
    $('#dafCopy').onclick = async () => { try { await navigator.clipboard.writeText(location.href); msg(T('Lien copié.')); } catch (e) { msg(location.href); } };
    document.querySelectorAll('.daf-ex a[data-a]').forEach(a => a.onclick = e => { e.preventDefault(); sa.value = a.dataset.a; sb.value = a.dataset.b; draw(); });
    if (window.matchMedia('(min-width: 701px)').matches || actifs().length) $('#dafF').open = true;
    draw();
  }
  function rankChart(L, series) {
    const S = L.saisons, W = 1000, H = 300, pad = 34, max = 16, x = i => pad + i * (W - 2 * pad) / (S.length - 1), y = r => 14 + (Math.min(r, max) - 1) * (H - 40) / (max - 1);
    let g = '';
    [1, 4, 8, 12, 16].forEach(r => { g += `<line x1="${pad}" x2="${W - pad}" y1="${y(r)}" y2="${y(r)}" stroke="#EADCC4"/><text x="4" y="${y(r) + 4}" font-size="12" fill="#6E5F5A">${r}e</text>`; });
    S.forEach((s, i) => { if (i % 10 === 0) g += `<text x="${x(i)}" y="${H - 4}" font-size="12" fill="#6E5F5A" text-anchor="middle">${s}</text>`; });
    series.forEach(([id, col]) => {
      let seg = [], segs = [];
      S.forEach((s, i) => { const r = L.lignes.find(l => l[0] === s && l[1] === id); if (r && r[2]) seg.push([x(i), y(r[2]), r[2] === 1]); else if (seg.length) { segs.push(seg); seg = []; } });
      if (seg.length) segs.push(seg);
      segs.forEach(sg => { g += `<polyline fill="none" stroke="${col}" stroke-width="2.5" points="${sg.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`; sg.forEach(p => { if (p[2]) g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${col}"/>`; }); });
    });
    const leg = series.map(([id, col]) => `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px"><i style="width:18px;height:4px;background:${col};display:inline-block"></i>${esc(nm(id))}</span>`).join('');
    return `<p class="tool-sum">${leg} · un point = un titre · trou = absent de la Ligue 1</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Classement final par saison">${g}</svg>`;
  }

  // ------------------------------------------------------------ période
  async function periode() {
    const [clubs, L] = await Promise.all([load('clubs.json'), load('l1.json')]); C = clubs;
    const S = L.saisons, de = $('#pDe'), a = $('#pA'), pts = $('#pPts'), EC = L.en_cours;
    de.innerHTML = S.map(s => `<option value="${s}">${s}</option>`).join(''); a.innerHTML = de.innerHTML;
    de.value = S.includes(params.get('de')) ? params.get('de') : S[0]; a.value = S.includes(params.get('a')) ? params.get('a') : S[S.length - 1];
    if (params.get('pts') === '310') pts.value = '310';
    const last = S.length - 1, idx = s => S.indexOf(s);
    const presets = [["Toute l'histoire", S[0], S[last]], ['Avant 1970', S[0], '1969-70'], ['1970 à 1999', '1970-71', '1998-99'], ['Depuis 2000', '1999-00', S[last]], ['10 dernières saisons', S[Math.max(0, last - 9)], S[last]], [EC ? 'Saison en cours' : 'Saison la plus récente', S[last], S[last]]]
      .filter(p => S.includes(p[1]) && S.includes(p[2]));
    $('#pPresets').innerHTML = presets.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join('');
    $('#pPresets').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = presets[b.dataset.i]; de.value = p[1]; a.value = p[2]; draw(); };
    const draw = () => {
      let i0 = idx(de.value), i1 = idx(a.value); if (i0 > i1) [i0, i1] = [i1, i0];
      const sel = S.slice(i0, i1 + 1), set = new Set(sel); setParams({ de: S[i0], a: S[i1], pts: pts.value === '310' ? '310' : '' });
      $('#pPresets').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', presets[k][1] === S[i0] && presets[k][2] === S[i1]));
      const single = sel.length === 1, agg = {};
      L.lignes.filter(r => set.has(r[0]) && r[3] > 0).forEach(r => {
        const g = agg[r[1]] || (agg[r[1]] = { id: r[1], s: 0, j: 0, v: 0, n: 0, d: 0, bp: 0, bc: 0, p: 0, t: 0, pod: 0, rang: r[2] });
        g.s++; g.j += r[3]; g.v += r[4]; g.n += r[5]; g.d += r[6]; g.bp += r[7]; g.bc += r[8];
        g.p += pts.value === '310' ? (r[10] ?? 3 * r[4] + r[5]) : r[9]; if (r[11] === 'Champion') g.t++; if (r[2] && r[2] <= 3 && !(EC && r[0] === EC.s)) g.pod++;
      });
      const rows = Object.values(agg).sort(single ? (x, y) => (x.rang || 99) - (y.rang || 99) : (x, y) => y.p - x.p || (y.bp - y.bc) - (x.bp - x.bc));
      const champ = rows.find(r => r.t && single);
      const ecTxt = EC && set.has(EC.s) ? `Saison ${EC.s} en cours : ${EC.j} journées sur ${EC.tot}.` : '';
      const base = single ? (EC && S[i0] === EC.s ? `Classement provisoire ${S[i0]}` : `Classement final ${S[i0]}${champ ? ' · champion : ' + nm(champ.id) : ''}`) : `${pl(sel.length, 'saison')}, de ${S[i0]} à ${S[i1]} · ${rows.length} clubs · classement par points cumulés.`;
      $('#pSum').innerHTML = `<span>${esc(base)}</span>${ecTxt ? ` <span class="ec">${esc(ecTxt)}</span>` : ''}`;
      $('#pTable').innerHTML = `<thead><tr><th>#</th><th>Club</th>${single ? '' : '<th>Saisons</th><th>Titres</th><th>Podiums</th>'}<th>J</th><th>V</th><th>N</th><th>D</th><th>Buts</th><th>Diff.</th><th>Pts</th></tr></thead><tbody>` +
        rows.map((r, k) => `<tr class="${r.id === EST ? 'est' : ''}"><td>${single ? (r.rang || '–') : k + 1}</td><td>${badge(r.id)}<a href="comparer.html?a=${r.id}&b=${r.id === EST ? 'club-africain' : EST}">${esc(nm(r.id))}</a></td>${single ? '' : `<td>${r.s}</td><td>${r.t || ''}</td><td>${r.pod || ''}</td>`}<td>${r.j}</td><td>${r.v}</td><td>${r.n}</td><td>${r.d}</td><td>${r.bp}-${r.bc}</td><td>${r.bp - r.bc > 0 ? '+' : ''}${r.bp - r.bc}</td><td><b>${r.p}</b></td></tr>`).join('') + '</tbody>';
    };
    de.onchange = a.onchange = pts.onchange = draw; draw();
  }

  // ------------------------------------------------------------ classement africain sur une période
  async function classementAfrique() {
    const [clubs, K] = await Promise.all([load('clubs.json'), load('caf.json')]); C = clubs;
    const E = K.editions.map(e => e[0]), de = $('#kaDe'), a = $('#kaA'), ph = $('#kaPh'), py = $('#kaPays');
    const M = K.matchs.filter(m => m[9]), pays = id => (C[id] && C[id].p) || '';
    const P = [...new Set(M.flatMap(m => [pays(m[5]), pays(m[6])]).filter(Boolean))].sort((x, y) => x.localeCompare(y));
    de.innerHTML = E.map(s => `<option value="${s}">${s}</option>`).join(''); a.innerHTML = de.innerHTML;
    py.innerHTML = '<option value="">Tous les pays</option>' + P.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
    de.value = E.includes(params.get('de')) ? params.get('de') : E[0]; a.value = E.includes(params.get('a')) ? params.get('a') : E[E.length - 1];
    if (['poules', 'ko'].includes(params.get('ph'))) ph.value = params.get('ph');
    if (P.includes(params.get('pays'))) py.value = params.get('pays');
    const last = E.length - 1, i97 = E.indexOf('1997');
    const presets = [["Toute l'histoire", E[0], E[last]], ['Coupe des clubs champions (1964-1996)', E[0], E[Math.max(0, i97 - 1)]], ['Ligue des champions (depuis 1997)', E[i97], E[last]],
      ['Depuis 2000', E.find(e => +e.slice(0, 4) >= 2000), E[last]], ['10 dernières éditions', E[Math.max(0, last - 9)], E[last]], ['Édition la plus récente', E[last], E[last]]]
      .filter(p => p[1] && p[2] && i97 > 0);
    $('#kaPresets').innerHTML = presets.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join('');
    $('#kaPresets').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = presets[b.dataset.i]; de.value = p[1]; a.value = p[2]; full = false; draw(); };
    let full = false; $('#kaAll').onclick = () => { full = true; draw(); };
    const draw = () => {
      let i0 = E.indexOf(de.value), i1 = E.indexOf(a.value); if (i0 > i1) [i0, i1] = [i1, i0];
      const sel = new Set(E.slice(i0, i1 + 1)), n = i1 - i0 + 1;
      setParams({ de: E[i0], a: E[i1], ph: ph.value, pays: py.value });
      $('#kaPresets').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', presets[k][1] === E[i0] && presets[k][2] === E[i1]));
      const agg = {}, ed = {};
      M.filter(m => sel.has(m[0]) && (!ph.value || (ph.value === 'poules' ? m[2] === 'poules' : m[2] !== 'poules'))).forEach(m => {
        [[m[5], m[7], m[8]], [m[6], m[8], m[7]]].forEach(([id, f, c]) => {
          const g = agg[id] || (agg[id] = { id, j: 0, v: 0, n: 0, d: 0, bp: 0, bc: 0, e: new Set() });
          g.j++; g.bp += f; g.bc += c; if (f > c) g.v++; else if (f < c) g.d++; else g.n++; g.e.add(m[0]);
        });
      });
      const tit = {}; K.editions.forEach(e => { if (sel.has(e[0]) && e[1]) tit[e[1]] = (tit[e[1]] || 0) + 1; });
      let rows = Object.values(agg).map(g => Object.assign(g, { p: 3 * g.v + g.n, t: tit[g.id] || 0 }))
        .sort((x, y) => y.p - x.p || (y.bp - y.bc) - (x.bp - x.bc) || y.bp - x.bp || nm(x.id).localeCompare(nm(y.id)));
      rows.forEach((r, k) => r.rg = k + 1);
      if (py.value) rows = rows.filter(r => pays(r.id) === py.value);
      const tot = rows.length, cut = !full && tot > 50, est = rows.find(r => r.id === EST);
      const shown = cut ? rows.slice(0, 50) : rows; if (cut && est && est.rg > 50) shown.push(est);
      $('#kaMore').hidden = !cut;
      const per = n === 1 ? `Édition ${E[i0]}` : `${pl(n, 'édition')}, de ${E[i0]} à ${E[i1]}`;
      $('#kaSum').textContent = `${per} · ${pl(tot, 'club')} · classement par points cumulés (victoire à 3 points).`;
      $('#kaTable').innerHTML = `<thead><tr><th>#</th><th>Club</th><th>Pays</th>${n > 1 ? '<th>Éd.</th>' : ''}<th>Titres</th><th>J</th><th>V</th><th>N</th><th>D</th><th>Buts</th><th>Diff.</th><th>Pts</th></tr></thead><tbody>` +
        shown.map(r => `<tr class="${r.id === EST ? 'est' : ''}"><td>${r.rg}</td><td>${badge(r.id)}<a href="parcours.html?c=${r.id}">${esc(nm(r.id))}</a></td><td>${esc(pays(r.id))}</td>${n > 1 ? `<td>${r.e.size}</td>` : ''}<td>${r.t || ''}</td><td>${r.j}</td><td>${r.v}</td><td>${r.n}</td><td>${r.d}</td><td>${r.bp}-${r.bc}</td><td>${r.bp - r.bc > 0 ? '+' : ''}${r.bp - r.bc}</td><td><b>${r.p}</b></td></tr>`).join('') + '</tbody>';
    };
    de.onchange = a.onchange = ph.onchange = py.onchange = () => { full = false; draw(); }; draw();
  }

  // ------------------------------------------------------------ parcours
  async function parcours() {
    const [clubs, K] = await Promise.all([load('clubs.json'), load('caf.json')]); C = clubs;
    const part = {}; K.parcours.forEach(p => part[p[1]] = (part[p[1]] || 0) + 1);
    const ids = Object.keys(part), tun = ids.filter(c => C[c] && C[c].p === 'Tunisie').sort((a, b) => part[b] - part[a]);
    const oth = ids.filter(c => !tun.includes(c)).sort((a, b) => nm(a).localeCompare(nm(b)));
    const sel = $('#pcClub'); const c0 = ids.includes(params.get('c')) ? params.get('c') : EST;
    sel.innerHTML = `<optgroup label="Clubs tunisiens">${tun.map(c => opt(c, c0)).join('')}</optgroup><optgroup label="Autres clubs">${oth.map(c => opt(c, c0)).join('')}</optgroup>`;
    const draw = () => {
      const id = sel.value; setParams({ c: id });
      const P = K.parcours.filter(p => p[1] === id), edOrder = K.editions.map(e => e[0]);
      P.sort((a, b) => edOrder.indexOf(b[0]) - edOrder.indexOf(a[0]));
      const M = K.matchs.filter(m => m[5] === id || m[6] === id), Ms = M.filter(m => m[9]);
      const w = K.editions.filter(e => e[1] === id).map(e => e[0]), f = K.editions.filter(e => e[2] === id).map(e => e[0]);
      const v = Ms.filter(m => (m[5] === id ? m[7] > m[8] : m[8] > m[7])).length, bp = Ms.reduce((s, m) => s + (m[5] === id ? m[7] : m[8]), 0);
      $('#pcSum').innerHTML = `<div><b>${P.length}</b><span>participations</span></div><div><b>${w.length}</b><span>titres${w.length ? ' (' + w.join(', ') + ')' : ''}</span></div><div><b>${w.length + f.length}</b><span>finales</span></div><div><b>${Ms.length}</b><span>matchs</span></div><div><b>${v}</b><span>victoires</span></div><div><b>${bp}</b><span>buts marqués</span></div>`;
      $('#pcList').innerHTML = P.map(p => {
        const won = w.includes(p[0]), fin = f.includes(p[0]), mm = M.filter(m => m[0] === p[0]);
        const res = won ? 'Vainqueur' : fin ? 'Finaliste' : p[3];
        return `<li><details id="ed-${esc(p[0])}"><summary><span class="ed">${esc(p[0])}</span><span>${esc(res)}${p[4] && !won ? ` · éliminé par <b>${esc(nm(p[4]))}</b>` : ''}</span><span class="ph ${won ? 'ph-w' : fin ? 'ph-f' : ''}">${esc(PH[p[2]] || p[2])}</span></summary>
          <div class="pc-m"><table>${mm.map(m => { const gf = m[5] === id ? m[7] : m[8], ga = m[5] === id ? m[8] : m[7], r = gf > ga ? 'w' : gf < ga ? 'l' : '';
            return `<tr><td>${esc(m[1])}${m[3] && m[3] !== 'poule' ? ' · ' + esc(m[3]) : ''}</td><td>${esc(m[4] ? m[4].split('-').reverse().join('/') : '')}</td><td>${esc(nm(m[5]))}</td><td class="${r}"><b>${m[7]}-${m[8]}</b></td><td>${esc(nm(m[6]))}</td></tr>`; }).join('')}</table></div></details></li>`;
      }).join('') || '<li>Aucune participation.</li>';
      const h = decodeURIComponent(location.hash.slice(1)); if (h) { const d = document.getElementById(h); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } }
    };
    sel.onchange = () => { history.replaceState(null, '', location.pathname + '?c=' + sel.value); draw(); }; draw();
  }

  // ------------------------------------------------------------ matchs : Ligue des champions, Ligue 1 (toutes les saisons), Coupe de Tunisie
  async function matchs() {
    const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f, COMPS = ['caf', 'l1', 'coupe'];
    C = await load('clubs.json');
    let comp = COMPS.includes(params.get('comp')) ? params.get('comp') : 'caf', limit = 100, D0 = [], turn = 0;
    const club = $('#mClub'), adv = $('#mAdv'), ed = $('#mEd'), sc = $('#mScore'), cache = {};
    const init = { c: params.get('c') || '', adv: params.get('adv') || '', ed: params.get('ed') || '' };
    if (params.get('score')) sc.value = params.get('score');
    const byDate = (a, b) => (b.date || '').localeCompare(a.date || '');
    const s2 = s => s.length === 9 ? s.slice(0, 5) + s.slice(7) : s;   // 1956-1957 → 1956-57
    const TK = { F: 0, D: 1, Q: 2, H: 3, S: 4, P: 5 };
    // chaque liste va du plus récent au plus ancien ; w = 1 domicile, 0 nul, -1 extérieur ; ok = compte dans le bilan
    const READ = {
      caf: async () => (await load('caf.json')).matchs.map(m => ({ ed: m[0], tour: m[1], date: m[4], h: m[5], a: m[6], x: m[7], y: m[8], ok: m[9], w: Math.sign(m[7] - m[8]) })).reverse(),
      l1: async () => (await load('h2h.json')).map(m => ({ ed: m[0], tour: m[6] || 'Ligue 1', date: m[1], h: m[2], a: m[3], x: m[4], y: m[5], ok: 1, w: Math.sign(m[4] - m[5]), ast: m[0] === '1970-71' && (m[2] === EST || m[3] === EST) }))
        .sort((a, b) => sk(b.ed) - sk(a.ed) || byDate(a, b)),
      coupe: async () => (await load('coupe.json')).m.map(m => {
        const p = /^(\d+)-(\d+)$/.exec(m[8] || ''), x = p ? +p[1] : m[6], y = p ? +p[2] : m[7], jo = m[6] != null && !m[11];
        // après prolongation ou tirs au but : le qualifié gagne le match
        const w = x !== y ? Math.sign(x - y) : m[9] ? (m[10] === m[4] ? 1 : m[10] === m[5] ? -1 : 0) : 0;
        return { ed: s2(m[0]), tour: m[2], k: TK[m[1]], date: m[3], h: m[4], a: m[5], x, y, rx: m[6], ry: m[7], ap: !!m[8], tab: m[9], ff: m[11], ok: jo, w };
      }).sort((a, b) => sk(b.ed) - sk(a.ed) || a.k - b.k || byDate(a, b)),
    };
    const grp = (list, cur) => { const by = (a, b) => nm(a).localeCompare(nm(b)), tun = list.filter(c => comp !== 'caf' ? C[c] : C[c] && C[c].p === 'Tunisie').sort(by), S = new Set(tun), oth = list.filter(c => !S.has(c)).sort(by);
      return `<optgroup label="Clubs tunisiens">${tun.map(c => opt(c, cur)).join('')}</optgroup>${oth.length ? `<optgroup label="Autres clubs">${oth.map(c => opt(c, cur)).join('')}</optgroup>` : ''}`; };
    const setup = async () => {
      const t = ++turn;
      document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === comp));
      const D = cache[comp] || (cache[comp] = await READ[comp]()); if (t !== turn) return;
      D0 = D;
      const all = [...new Set(D.flatMap(m => [m.h, m.a]))], eds = [...new Set(D.map(m => m.ed))];
      $('#mEdT').textContent = comp === 'caf' ? L('Édition', 'النسخة') : L('Saison', 'الموسم');
      club.innerHTML = `<option value="">Tous les clubs</option>` + grp(all, init.c);
      ed.innerHTML = '<option value="">Toutes</option>' + eds.map(e => `<option value="${esc(e)}"${e === init.ed ? ' selected' : ''}>${esc(e)}</option>`).join('');
      fillAdv(init.adv); draw();
    };
    const fillAdv = cur => { const c = club.value;
      const list = [...new Set(D0.filter(m => !c || m.h === c || m.a === c).flatMap(m => [m.h, m.a]))].filter(x => x !== c);
      adv.innerHTML = '<option value="">Tous</option>' + grp(list, cur); };
    const score = m => {
      if (m.ff && m.rx == null) return L('forfait', 'انسحاب');
      let t = `${m.x}-${m.y}`;
      if (m.ap) t += ` <small>${L('a.p.', 'ب.ت.')}</small>`;
      if (m.tab) t += ` <small>(${L('t.a.b.', 'ر.ت.')} ${esc(m.tab)})</small>`;
      return t;
    };
    const draw = () => {
      const c = club.value, o = adv.value, e = ed.value, raw = sc.value.replace(/\s/g, ''), s = raw.match(/^(\d+)[-:–](\d+)$/);
      setParams({ comp: comp === 'caf' ? '' : comp, c, adv: o, ed: e, score: s ? s[1] + '-' + s[2] : '' });
      let D = D0.filter(m => (!c || m.h === c || m.a === c) && (!o || m.h === o || m.a === o) && (!e || m.ed === e));
      if (s) { const p = +s[1], q = +s[2], is = (m, x, y) => (m.x === x && m.y === y) || (m.rx === x && m.ry === y);
        D = D.filter(m => c ? (m.h === c ? is(m, p, q) : is(m, q, p)) : is(m, p, q) || is(m, q, p)); }
      const res = m => (m.h === c ? m.w : -m.w);
      let sum = D.length ? (AR ? `${D.length} مباراة` : pl(D.length, 'match')) : L('Aucun match trouvé avec ces critères.', 'لا توجد مباراة بهذه المعايير.');
      if (c && D.length) { const J = D.filter(m => m.ok), v = J.filter(m => res(m) > 0).length, n = J.filter(m => res(m) === 0).length, d = J.length - v - n;
        sum += AR ? ` · ${(window.taTr ? window.taTr(nm(c)) : nm(c))}: فوز ${v}، تعادل ${n}، هزيمة ${d}` : ` · pour ${nm(c)} : ${pl(v, 'victoire')}, ${pl(n, 'nul')}, ${pl(d, 'défaite')}`; }
      $('#mSum').textContent = sum;
      $('#mTable').innerHTML = !D.length ? '' : `<thead><tr><th>${comp === 'caf' ? 'Édition' : 'Saison'}</th><th>Tour</th><th>Date</th><th>Domicile</th><th>Score</th><th>Extérieur</th></tr></thead><tbody>` +
        D.slice(0, limit).map(m => { const r = c && m.ok ? (res(m) > 0 ? 'w' : res(m) < 0 ? 'l' : '') : '';
          return `<tr class="${m.h === EST || m.a === EST ? 'est' : ''}"><td>${comp === 'caf' ? `<a href="parcours.html?c=${c || m.h}#ed-${m.ed}">${esc(m.ed)}</a>` : esc(m.ed) + (m.ast ? '*' : '')}</td><td>${esc(m.tour)}</td><td>${esc(m.date ? m.date.split('-').reverse().join('/') : '')}</td><td>${esc(nm(m.h))}</td><td class="${r}"><b>${score(m)}</b>${m.ok || m.ff ? '' : ' <small title="Match non comptabilisé (forfait, tapis vert…)">*</small>'}</td><td>${esc(nm(m.a))}</td></tr>`; }).join('') + '</tbody>';
      $('#mTable').parentElement.hidden = !D.length;
      $('#mMore').hidden = D.length <= limit;
      $('#mAst').hidden = !D.slice(0, limit).some(m => m.ast);
      document.querySelectorAll('[data-src]').forEach(p => { p.hidden = p.dataset.src !== comp; });
    };
    // changer de compétition garde le club, l'adversaire et le score déjà choisis (s'ils y existent)
    document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { init.c = club.value || init.c; init.adv = adv.value || init.adv; init.ed = ''; comp = b.dataset.c; limit = 100; setup(); });
    club.onchange = () => { limit = 100; init.c = club.value; fillAdv(adv.value); init.adv = adv.value; draw(); };
    adv.onchange = () => { limit = 100; init.adv = adv.value; draw(); }; ed.onchange = () => { limit = 100; draw(); };
    sc.oninput = () => { limit = 100; draw(); }; $('#mMore').onclick = () => { limit += 200; draw(); };
    setup();
  }

  // ------------------------------------------------------------ frise
  async function frise() {
    const F = await load('frise.json'), AR = window.TA_LANG === 'ar';
    const KL = { Tout: ['Tout', 'الكلّ'], Histoire: ['Histoire', 'التاريخ'], Dossier: ['Dossiers', 'الملفات'], Titre: ['Titres', 'الألقاب'], Afrique: ['Afrique', 'إفريقيا'],
      'Président': ['Présidents', 'الرؤساء'], Handball: ['Handball', 'كرة اليد'], 'Volley-ball': ['Volley-ball', 'الكرة الطائرة'], 'Basket-ball': ['Basket-ball', 'كرة السلة'],
      Natation: ['Natation', 'السباحة'], Judo: ['Judo', 'الجودو'], Lutte: ['Lutte', 'المصارعة'], Document: ['Documents', 'الوثائق'], Photo: ['Photos', 'الصور'] };
    const kl = x => (KL[x] || [x, x])[AR ? 1 : 0];
    const ORD = Object.keys(KL), kinds = ['Tout', ...[...new Set(F.map(f => f.k))].sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b))];
    let k = 'Tout';
    $('#fKinds').innerHTML = kinds.map(x => `<button type="button" data-k="${esc(x)}" aria-pressed="${x === k}">${esc(kl(x))}</button>`).join('');
    const draw = () => {
      const L = F.filter(f => k === 'Tout' || f.k === k), years = [...new Set(L.map(f => f.y))];
      const decs = [...new Set(years.map(y => Math.floor(y / 10) * 10))];
      $('#fDec').innerHTML = decs.map(d => `<a href="#d${d}">${d}</a>`).join('');
      let lastDec = null;
      $('#frise').innerHTML = years.map(y => { const d = Math.floor(y / 10) * 10, id = d !== lastDec ? ` id="d${d}"` : ''; lastDec = d;
        return `<li${id}><p class="yr" id="y${y}">${y}</p><ul>${L.filter(f => f.y === y).map(f => `<li><a href="${esc(f.u)}"><span class="k ${esc(f.k)}">${esc(kl(f.k))}</span><span>${esc(AR && f.ar ? f.ar : f.t)}</span></a></li>`).join('')}</ul></li>`; }).join('');
      document.querySelectorAll('#fKinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    $('#fKinds').onclick = e => { const b = e.target.closest('button'); if (b) { k = b.dataset.k; draw(); } };
    draw();
  }

  // ------------------------------------------------------------ quiz (banque construite à partir des données : assets/data/quiz.json)
  async function quiz() {
    const QB = await load('quiz.json'), AR = document.documentElement.lang === 'ar', T = (f, a) => AR ? a : f;
    const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
    const LV = [[0, T('Mélange', 'مزيج')], [1, T('Facile', 'سهل')], [2, T('Moyen', 'متوسّط')], [3, T('Difficile', 'صعب')]];
    const TH = [['', T('Tous les thèmes', 'كل المحاور')], ['histoire', T('Histoire', 'التاريخ')], ['verites', T('Vérités', 'حقائق')], ['palmares', T('Palmarès', 'السجل')], ['ligue1', T('Ligue 1', 'الرابطة الأولى')],
      ['coupe', T('Coupe', 'الكأس')], ['afrique', T('Afrique', 'إفريقيا')], ['omni', T('Omnisports', 'كلّ الرياضات')], ['ency', T('Encyclopédie', 'الموسوعة')], ['selection', T('Sélection', 'المنتخب')]];
    const box = $('#quiz'); let lv = 0, th = '';
    let seen; try { seen = new Set(JSON.parse(localStorage.getItem('ta-quiz-seen') || '[]')); } catch (e) { seen = new Set(); }
    const save = () => { try { localStorage.setItem('ta-quiz-seen', JSON.stringify([...seen].slice(-900))); } catch (e) {} };
    const pick = () => {
      let pool = QB.filter(q => (!lv || q.lv === lv) && (!th || q.th === th || (th === 'palmares' && q.th === 'palmares')));
      if (!lv && !th) {   // mélange : 3 faciles, 4 moyennes, 3 difficiles
        return [].concat(...[[1, 3], [2, 4], [3, 3]].map(([l, n]) => draw(pool.filter(q => q.lv === l), n)));
      }
      return draw(pool, 10);
    };
    const draw = (pool, n) => {
      let fresh = pool.filter(q => !seen.has(q.id)); if (fresh.length < n) { pool.forEach(q => seen.delete(q.id)); fresh = pool; }
      const by = {}; shuf(fresh).forEach(q => (by[q.th] = by[q.th] || []).push(q));   // un thème à la fois, pour varier
      const out = [], keys = shuf(Object.keys(by)); let k = 0;
      while (out.length < n && keys.some(x => by[x].length)) { const t = keys[k++ % keys.length]; if (by[t].length) out.push(by[t].pop()); }
      return out;
    };
    const menu = () => {
      box.innerHTML = `<p class="q-prog">${T(`${QB.length.toLocaleString('fr-FR')} questions, toutes tirées des archives et des données du site`, `${QB.length} سؤالًا، كلها من الوثائق وبيانات الموقع`)}</p>
        <h2>${T('Choisissez votre niveau', 'اختر المستوى')}</h2><div class="q-lv">${LV.map(([v, l]) => `<button type="button" data-lv="${v}" aria-pressed="${v === lv}">${l}<small>${v ? QB.filter(q => q.lv === v).length : ''}</small></button>`).join('')}</div>
        <h2>${T('Et un thème, si vous voulez', 'ومحورًا إن شئت')}</h2><div class="q-th">${TH.map(([v, l]) => `<button type="button" data-th="${v}" aria-pressed="${v === th}">${l}</button>`).join('')}</div>
        <p><button class="btn" type="button" id="qGo">${T('Commencer : 10 questions', 'ابدأ: 10 أسئلة')}</button></p>`;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { lv = +b.dataset.lv; menu(); });
      box.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { th = b.dataset.th; menu(); });
      $('#qGo').onclick = () => run(pick());
    };
    const run = Q => {
      if (!Q.length) { box.innerHTML = `<p>${T('Pas de question pour ce choix.', 'لا أسئلة لهذا الاختيار.')}</p>`; return; }
      let i = 0, score = 0;
      const show = () => {
        if (i >= Q.length) {
          const msg = score >= 9 ? T('Mémoire de supporter, archives en main.', 'ذاكرة محبّ، والوثائق في اليد.') : score >= 6 ? T('Solide. Les dossiers vous attendent pour le reste.', 'جيّد. الملفات في انتظارك للبقية.') : T('Les archives sont là pour ça : bonne lecture.', 'الوثائق موجودة لهذا: قراءة ممتعة.');
          box.innerHTML = `<p class="q-prog">${T('Résultat', 'النتيجة')}</p><p class="score">${score} / ${Q.length}</p><p>${msg}</p><p><button class="btn" type="button" id="qAgain">${T('Dix nouvelles questions', 'عشرة أسئلة جديدة')}</button> <button class="btn ghost" type="button" id="qMenu">${T('Changer de niveau', 'تغيير المستوى')}</button> <button class="btn alt" type="button" id="qShare">${T('Partager mon score', 'شارك نتيجتي')}</button></p>`;
          $('#qAgain').onclick = () => run(pick()); $('#qMenu').onclick = menu; window.taTrack && window.taTrack('quiz/termine/niveau-' + lv + '/' + score + '-sur-' + Q.length); window.taProg && window.taProg('quiz', { lv, score, n: Q.length });
          const lvN = { 0: T('tous niveaux', 'كل المستويات'), 1: T('niveau facile', 'مستوى سهل'), 2: T('niveau moyen', 'مستوى متوسّط'), 3: T('niveau difficile', 'مستوى صعب') }[lv] || '';
          $('#qShare').onclick = e => window.taShareCard && window.taShareCard({ kind: 'quiz', kick: T('Quiz Taraji Archives', 'اختبار Taraji Archives'), title: T('Mon score au quiz', 'نتيجتي في الاختبار'), big: score + ' / ' + Q.length, bigSub: lvN + ' · ' + msg, sub: T('Et toi, tu fais combien ?', 'وأنت، كم ستحصل؟') },
            T(`J'ai fait ${score}/${Q.length} au quiz Taraji Archives (${lvN}). Et toi ?`, `حصلت على ${score}/${Q.length} في اختبار Taraji Archives (${lvN}). وأنت؟`), e.currentTarget);
          return;
        }
        if (i || Q.started) box.scrollIntoView({ block: 'start', behavior: 'smooth' }); Q.started = 1;
        const x = Q[i], A = AR ? x.aa : x.a, opts = shuf([[x.a, x.aa], ...x.o.map((o, j) => [o, x.oa[j] || o])]);
        const lvl = { 1: T('facile', 'سهل'), 2: T('moyen', 'متوسّط'), 3: T('difficile', 'صعب') }[x.lv];
        box.innerHTML = `<p class="q-prog">${T('Question', 'السؤال')} ${i + 1} / ${Q.length} · ${T('score', 'النتيجة')} : ${score} · <span class="q-lvl l${x.lv}">${lvl}</span></p>
          ${x.img ? `<img class="q-img" src="${esc((window.TA_ROOT || '') + x.img)}" alt="">` : ''}<h2>${esc(AR ? x.qa : x.q)}</h2><div class="opts">${opts.map(o => `<button type="button" data-v="${esc(o[0])}">${esc(AR ? o[1] : o[0])}</button>`).join('')}</div><div id="qAfter"></div>`;
        box.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
          const good = b.dataset.v === x.a; if (good) score++; seen.add(x.id); save();
          box.querySelectorAll('.opts button').forEach(z => { z.disabled = true; if (z.dataset.v === x.a) z.classList.add('ok'); else if (z === b) z.classList.add('ko'); });
          const ex = AR ? (x.ea || '') : x.e;
          $('#qAfter').innerHTML = `<div class="expl"><b>${good ? T('Bonne réponse.', 'إجابة صحيحة.') : T('Raté : la bonne réponse est « ', 'خطأ: الإجابة الصحيحة هي «') + esc(A) + T(' ».', '».')}</b> ${esc(ex)}<small>${T('Source', 'المصدر')} : <a href="${esc(x.u)}" target="_blank">${esc(AR ? x.sa : x.s)}</a></small></div><button class="btn" type="button" id="qNext">${i + 1 < Q.length ? T('Question suivante', 'السؤال التالي') : T('Voir mon score', 'نتيجتي')}</button>`;
          $('#qNext').onclick = () => { i++; show(); }; $('#qNext').focus();
        });
      };
      show();
    };
    menu();
  }

  // ------------------------------------------------------------ recherche (page)
  async function recherche() {
    const inp = $('#rq'), q = params.get('q') || ''; inp.value = q;
    const run = async () => {
      const v = inp.value.trim(); setParams({ q: v });
      if (v.length < 2) { $('#rOut').innerHTML = '<p class="tool-sum">Tapez au moins deux lettres : un club, une saison (1994), un nom (Malki), un mot (Bab Souika)…</p>'; return; }
      const [r, ans] = await Promise.all([window.taSearch(v), window.taAnswer ? window.taAnswer(v) : '']), groups = {};
      r.forEach(x => (groups[x.k] = groups[x.k] || []).push(x));
      $('#rOut').innerHTML = (ans ? `<div class="r-ans">${ans}</div>` : '') + (r.length ? `<p class="tool-sum">${pl(r.length, 'résultat')}</p>` + Object.entries(groups).map(([k, L]) => `<h2 style="font:800 24px var(--display);margin:24px 0 8px">${esc(k)} <small style="color:var(--stone);font:600 15px var(--body)">${L.length}</small></h2>${L.slice(0, 30).map(x => window.taItem(x, 'r-item')).join('')}`).join('')
        : `<p class="tool-sum">Aucun résultat pour « ${esc(v)} ». Essayez un autre mot, ou parcourez <a href="histoire.html">l'histoire</a>, <a href="verites.html">les vérités</a> ou <a href="stats.html">les statistiques</a>.</p>`);
    };
    let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 150); });
    $('.big-search').addEventListener('submit', e => { e.preventDefault(); run(); });
    const wait = () => window.taSearch ? run() : setTimeout(wait, 50); wait();
  }


  // ------------------------------------------------------------ médiathèque
  async function mediatheque() {
    const V = await load('videos.json'); const AR = document.documentElement.lang === 'ar'; const TH = Object.fromEntries(V.themes.map(([k, n, na]) => [k, AR && na ? na : n]));
    const vids = V.videos, une = $('#mdUne');
    const play = (id, autoplay) => {
      const v = vids.find(x => x.id === id) || vids[0];
      une.innerHTML = `<div class="md-player" data-id="${esc(v.id)}">${autoplay ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(v.id)}?autoplay=1&rel=0" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
        : `<button type="button" class="md-facade" aria-label="Lancer la vidéo"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt=""><i>▶</i></button>`}</div>
        <div class="md-info"><p class="kicker">${v.id === V.une ? (AR ? 'في الواجهة · ' : 'À la une · ') : ''}${esc(TH[v.th] || '')}</p><h2 lang="ar" dir="rtl">${esc(v.t)}</h2>
        <p class="tool-sum">${[v.d, v.an].filter(Boolean).map(esc).join(' · ')}${v.src ? ` · Images : ${esc(v.src)}` : ''}</p>
        ${v.ch ? `<p class="md-ch">${AR ? 'فيديو من قناة اليوتيوب' : 'Vidéo de la chaîne YouTube'} <a href="${esc((V.chaines || {})[v.ch] || '#')}" target="_blank" rel="noopener">${esc(v.ch)} ↗</a>${AR ? '. شاهدها واشترك في القناة لدعم عملها.' : '. Regardez-la sur YouTube et abonnez-vous à la chaîne pour soutenir son travail.'}</p>` : ''}
        ${v.lt && v.lt.length ? `<p class="md-links">${v.lt.map(([u, t]) => `<a href="${esc(u)}">${esc(t)} →</a>`).join('')}</p>` : ''}
        <p><a class="more-link" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">${v.ch ? (AR ? 'شاهد على يوتيوب (' + esc(v.ch) + ') ↗' : 'Voir sur YouTube (' + esc(v.ch) + ') ↗') : 'Voir sur YouTube ↗'}</a></p></div>`;
      const f = une.querySelector('.md-facade'); if (f) f.onclick = () => play(v.id, true);
    };
    let th = '';
    const themes = V.themes.filter(([k]) => vids.some(v => v.th === k));
    $('#mdThemes').innerHTML = `<button type="button" data-th="" aria-pressed="true">Tout (${vids.length})</button>` + themes.map(([k, n]) => `<button type="button" data-th="${k}" aria-pressed="false">${esc(TH[k] || n)} (${vids.filter(v => v.th === k).length})</button>`).join('');
    const grid = () => {
      $('#mdGrid').innerHTML = vids.filter(v => !th || v.th === th).map(v => `<li><a class="md-card" href="#v-${esc(v.id)}" data-id="${esc(v.id)}"><span class="md-img"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy"><i>▶</i>${v.d ? `<small>${esc(v.d)}</small>` : ''}</span><span class="md-t" lang="ar" dir="rtl">${esc(v.t)}</span><span class="md-m">${esc(TH[v.th] || '')}${v.an ? ' · ' + esc(v.an) : ''}</span></a></li>`).join('');
      document.querySelectorAll('#mdThemes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.th === th));
    };
    $('#mdThemes').onclick = e => { const b = e.target.closest('button'); if (b) { th = b.dataset.th; grid(); } };
    $('#mdGrid').onclick = e => { const a = e.target.closest('.md-card'); if (!a) return; e.preventDefault(); history.replaceState(null, '', '#v-' + a.dataset.id); play(a.dataset.id, true); une.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    grid();
    const h = location.hash.match(/^#v-([\w-]+)/);
    play(h ? h[1] : V.une, !!h);
  }

  const go = { mdGrid: mediatheque, dafOut: duelAfrique, cmpOut: comparer, pTable: periode, kaTable: classementAfrique, pcList: parcours, mTable: matchs, frise, quiz, rOut: recherche };
  Object.entries(go).forEach(([id, f]) => { if (document.getElementById(id)) f().catch(e => { console.error(e); document.getElementById(id).innerHTML = '<p class="tool-sum">Les données n\'ont pas pu être chargées. Rechargez la page.</p>'; }); });
})();
