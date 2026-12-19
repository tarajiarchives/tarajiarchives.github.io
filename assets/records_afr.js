/* Taraji Archives — « Les records africains » : recherche et filtres. Données : assets/data/records-afrique.json (build_records.py). */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#raf')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f, LL = L, ROOT = window.TA_ROOT || '';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/['’]/g, ' ');
  const iso = x => AR ? '\u2066' + x + '\u2069' : x;
  const TH = [['bilan', 'Victoires, matchs, points', 'الانتصارات والمباريات والنقاط'], ['buts', 'Buts', 'الأهداف'], ['defense', 'Défense', 'الدفاع'], ['series', 'Séries', 'السلاسل'], ['vitesse', 'Les plus rapides', 'الأسرع'],
    ['pays', 'Clubs et pays battus', 'الأندية والبلدان المهزومة'], ['palmares', 'Palmarès et parcours', 'الألقاب والمسيرة'], ['edition', 'Sur une édition', 'في نسخة واحدة'], ['match', 'Sur un match', 'في مباراة واحدة'], ['joueurs', 'Joueurs', 'اللاعبون']];
  const U = { m: ['matchs', 'مباراة'], v: ['victoires', 'انتصار'], b: ['buts', 'هدف'], c: ['clubs', 'نادٍ'], p: ['pays', 'دولة'], pt: ['points', 'نقطة'], q: ['fois', 'مرّة'], e: ['éditions', 'نسخة'], t: ['titres', 'لقب'],
    f: ['finales', 'نهائي'], d: ['demi-finales', 'نصف نهائي'], bd: ['buts d’écart', 'هدف فارق'], ct: ['contributions', 'مساهمة'] };
  const VO = [['tous', 'Tous les records', 'كلّ الأرقام'], ['podium', 'Ses médailles', 'ميدالياته'], ['siens', 'Ses records', 'أرقامه القياسية'], ['portee', 'À sa portée', 'في متناوله'], ['autres', 'Ceux des autres', 'أرقام الآخرين']];

  fetch(ROOT + 'assets/data/records-afrique.json', { cache: 'no-cache' }).then(r => r.json()).then(J => {
    const nom = c => (J.noms[c] || [c, c])[AR ? 1 : 0], LG = new Set(J.logos);
    const logo = c => LG.has(c) ? `<img src="${ROOT}assets/logos/${c}.png" alt="" width="28" height="28" loading="lazy">` : `<i class="raf-i">${esc(nom(c).replace(/^ال/, '')[0] || '')}</i>`;
    const val = (r, x) => { const t = r.f === '%' ? String(x).replace('.', AR ? '.' : ',') + (AR ? '%' : ' %') : r.f === '+' && x > 0 ? '+' + x : String(x); return iso(t); };
    const unit = r => r.u ? U[r.u][AR ? 1 : 0] : '';
    const det = d => !d ? '' : J.det[d] && AR ? J.det[d] : /[a-zA-Zé]/.test(d) ? d : AR ? d.split(', ').map(iso).join('، ') : d;
    const detH = d => esc(det(d)).split(' / ').join('<br>');   // un match par ligne
    const lib = r => { let t = AR ? r.ar : r.fr; if (r.f === '%') t += AR ? ` (${r.n} مباراة على الأقلّ)` : ` (${r.n} matchs ou plus)`; return t; };
    const rk = (r, c) => r.r && r.r[c];
    const R = [...J.rec, ...J.jou.map(j => ({ ...j, jou: 1 }))];
    const tient = (r, c) => r.jou ? r.j.some(x => x[2] === c && x[3] === r.v) : !!(rk(r, c) && rk(r, c)[1] === 1);
    // rang d'un club pour un record (joueurs compris) ; 1, 2, 3 = or, argent, bronze
    const place = (r, c) => { if (!r.jou) return rk(r, c) ? rk(r, c)[1] : 0; const m = r.j.filter(x => x[2] === c).map(x => x[3]); return m.length ? 1 + r.j.filter(x => x[3] > Math.max(...m)).length : 0; };
    const med = (r, c) => { const p = place(r, c); return p && p <= 3 ? p : 0; };
    // « à portée » : record cumulé (il ne peut que monter), club 2e ou 3e, à 1 unité ou 5 % au plus
    const portee = (r, c) => { if (r.jou || !r.c || r.s < 0) return 0; const x = rk(r, c); if (!x || x[1] === 1 || x[1] > 3) return 0; const g = r.v - x[0]; return g <= Math.max(1, r.v * .05) ? g : 0; };
    R.forEach(r => { r.k = norm([r.fr, r.ar, TH.find(t => t[0] === r.t).slice(1).join(' '), ...(r.jou ? r.j.filter(x => x[3] === r.v).flatMap(x => [x[0], x[1], ...J.noms[x[2]]]) : r.top.filter(x => x[3] === 1).flatMap(x => J.noms[x[0]]))].join(' ')); });

    const q = new URLSearchParams(location.search);
    const opt = (o, v) => o.map(x => `<option value="${x[0]}"${x[0] === v ? ' selected' : ''}>${esc(x[1])}</option>`).join('');
    const lst = J.clubs.slice().sort((a, b) => nom(a).localeCompare(nom(b), AR ? 'ar' : 'fr'));
    const dansClubs = c => J.clubs.includes(c) || c === '';
    const S = { club: q.has('club') && dansClubs(q.get('club')) ? q.get('club') : J.est, voir: VO.some(v => v[0] === q.get('voir')) ? q.get('voir') : 'tous', theme: q.get('theme') || '', phase: q.get('phase') || '', lieu: q.get('lieu') || '', q: q.get('q') || '' };
    $('#rafClub').innerHTML = opt([[J.est, nom(J.est)], ['', L('— Tous les clubs', '— كلّ الأندية')], ...lst.filter(c => c !== J.est).map(c => [c, nom(c)])], S.club);
    $('#rafTheme').innerHTML = opt([['', L('Tous', 'الكلّ')], ...TH.map(t => [t[0], t[AR ? 2 : 1]])], S.theme);
    $('#rafPhase').innerHTML = opt([['', L('Toutes', 'الكلّ')], ['T', L('Compétition entière', 'المسابقة كاملة')], ['P', L('Phase de poules', 'دور المجموعات')], ['K', L('Quarts, demies, finale', 'من ربع النهائي إلى النهائي')]], S.phase);
    $('#rafLieu').innerHTML = opt([['', L('Tous', 'الكلّ')], ['dom', L('À domicile', 'على الميدان')], ['ext', L('À l’extérieur', 'خارج الديار')], ['tot', L('Les deux ensemble', 'المجموع')]], S.lieu);
    $('#rafQ').value = S.q;

    // ---------------------------------------------------------------- onglets
    S.vue = ['classement', 'records', 'comparer'].includes(q.get('vue')) ? q.get('vue') : !q.has('par') && ['club', 'voir', 'q', 'theme', 'phase', 'lieu'].some(k => q.has(k)) || location.hash.startsWith('#r-') ? 'records' : 'classement';
    S.par = q.get('par') === 'pays' ? 'pays' : 'club'; S.tri = 'or'; S.tout = 0;
    const okX = x => x[1] === ':' && (x[0] === 'c' ? J.clubs.includes(x.slice(2)) : !!J.pays[x.slice(2)]);
    S.x = (q.get('x') || '').split(',').filter(okX).slice(0, 4);
    if (S.x.length < 2) S.x = ['c:' + J.est, 'c:al-ahly'];
    const pnom = p => (J.pays[p] || [p, p])[AR ? 1 : 0];

    // ---------------------------------------------------------------- tableau des médailles (comme aux JO)
    function classement() {
      const X = R.filter(r => garde(r, 1)), M = {};
      const add = (c, k, seul) => { const id = S.par === 'pays' ? J.cp[c] : c; if (!id) return; const m = M[id] ||= { id, m: [0, 0, 0], s: 0, c: new Set() }; m.m[k - 1]++; m.s += seul; m.c.add(c); };
      X.forEach(r => {
        const L = r.jou ? r.j.map(x => [x[2], x[3], '', 1 + r.j.filter(y => y[3] > x[3]).length]) : r.top, vu = new Set(), n1 = new Set(L.filter(x => x[3] === 1).map(x => x[0])).size;
        L.forEach(x => { if (x[3] <= 3 && !vu.has(x[0])) { vu.add(x[0]); add(x[0], x[3], x[3] === 1 && n1 === 1 ? 1 : 0); } });
      });
      const tot = m => m.m[0] + m.m[1] + m.m[2], cle = S.tri === 'or' ? m => [...m.m, m.s] : m => [tot(m), ...m.m];
      const cmp = (a, b) => { const x = cle(a), y = cle(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };
      const N = m => S.par === 'pays' ? pnom(m.id) : nom(m.id), L = Object.values(M).sort((a, b) => cmp(a, b) || N(a).localeCompare(N(b)));
      let rg = 0; L.forEach((m, i) => { if (!i || cmp(L[i - 1], m)) rg = i + 1; m.r = rg; });
      const moi = m => S.par === 'pays' ? m.id === 'Tunisie' : m.id === J.est, V = S.tout ? L : L.filter(m => m.r <= 10 || moi(m)).slice(0, 14);
      const sg = (k, a, f, g) => `<button type="button" data-${k}="${a}" aria-pressed="${S[k] === a}">${LL(f, g)}</button>`;
      return `<section class="raf-g"><h2>${LL('Le tableau des médailles', 'جدول الميداليات')}</h2><p class="raf-i1">${LL(`Sur <b>${X.length}</b> records : l’or pour un record détenu (seul ou à égalité), l’argent pour une 2<sup>e</sup> place, le bronze pour une 3<sup>e</sup>.`, `من أصل <b>${iso(X.length)}</b> رقمًا قياسيًّا: الذهب لصاحب الرقم (وحده أو بالتساوي)، الفضّة للمرتبة الثانية والبرونز للثالثة.`)}${S.par === 'pays' ? ' ' + LL('Un pays additionne les médailles de ses clubs.', 'تجمع الدولة ميداليات أنديتها.') : ''}</p>
        <div class="raf-v">${sg('par', 'club', 'Par club', 'حسب الأندية')}${sg('par', 'pays', 'Par pays', 'حسب الدول')}<i class="raf-sep"></i>${sg('tri', 'or', 'Comme aux JO', 'كما في الألعاب الأولمبية')}${sg('tri', 'total', 'Au total de médailles', 'حسب مجموع الميداليات')}</div>
        <div class="raf-tw"><table class="raf-m"><thead><tr><th>#</th><th>${S.par === 'pays' ? LL('Pays', 'الدولة') : LL('Club', 'النادي')}</th><th><i class="o"></i>${LL('Or', 'ذهب')}</th><th><i class="a"></i>${LL('Argent', 'فضّة')}</th><th><i class="b"></i>${LL('Bronze', 'برونز')}</th><th>${LL('Total', 'المجموع')}</th><th class="s">${LL('Seul en tête', 'وحده في الصدارة')}</th></tr></thead><tbody>
        ${V.map(m => `<tr data-go="${esc(m.id)}" tabindex="0" class="${moi(m) ? 'me' : ''}"><td>${iso(m.r)}</td><th scope="row"><span>${S.par === 'pays' ? '' : logo(m.id)}${esc(N(m))}${S.par === 'pays' ? ` <small>${LL(`${m.c.size} club${m.c.size > 1 ? 's' : ''}`, `${iso(m.c.size)} ${m.c.size > 2 && m.c.size < 11 ? 'أندية' : 'نادٍ'}`)}</small>` : ''}</span></th><td class="o">${iso(m.m[0])}</td><td class="a">${iso(m.m[1])}</td><td class="b">${iso(m.m[2])}</td><td>${iso(tot(m))}</td><td class="s">${iso(m.s)}</td></tr>`).join('')}</tbody></table></div>
        <p class="raf-i1">${V.length < L.length || S.tout ? `<button type="button" class="raf-b" data-tout="1">${S.tout ? LL('Afficher les premiers', 'عرض الأوائل فقط') : S.par === 'pays' ? LL(`Voir les ${L.length} pays`, `عرض كلّ الدول (${iso(L.length)})`) : LL(`Voir les ${L.length} clubs`, `عرض كلّ الأندية (${iso(L.length)})`)}</button> ` : ''}${S.par === 'pays' ? LL('Touche un pays pour le comparer à l’Espérance.', 'المس دولة لمقارنتها بالترجي.') : LL('Touche un club pour voir ses médailles.', 'المس ناديًا لرؤية ميدالياته.')}</p></section>`;
    }

    // ---------------------------------------------------------------- comparer clubs et pays (4 au plus)
    let K = null, KP = null;
    const charge = () => KP ||= fetch(ROOT + 'assets/data/records-afrique-clubs.json', { cache: 'no-cache' }).then(r => r.json()).then(k => { K = k; K.i = Object.fromEntries(k.ids.map((x, i) => [x, i])); });
    const BIT = { 'T-tot': 1, 'T-dom': 2, 'T-ext': 4, 'P-tot': 8, 'P-dom': 16, 'P-ext': 32 };
    // un club choisi est retiré du total de son pays : « Espérance – Tunisie » = l'Espérance contre les autres clubs tunisiens
    function entites() {
      const cl = S.x.filter(x => x[0] === 'c').map(x => x.slice(2));
      return S.x.map(x => { const id = x.slice(2);
        if (x[0] === 'c') return { x, n: nom(id), clubs: [id], logo: logo(id), id };
        const o = cl.filter(c => J.cp[c] === id), e = o.length ? LL(` (sans ${o.map(c => c === J.est ? 'l’Espérance' : nom(c)).join(', ')})`, ` (دون ${o.map(nom).join('، ')})`) : '';
        return { x, n: pnom(id), e, p: id, clubs: Object.keys(K.v).filter(c => K.pays[c] === id && !o.includes(c)), logo: '' }; });
    }
    function valeur(r, E) {   // [valeur, meilleur club si le pays n'est pas une somme]
      const i = K.i[r.id], g = (c, k = i) => K.v[c] ? K.v[c][k] : null;
      if (!E.p) return [g(E.id), ''];
      if (r.g === 'a') { const L = E.clubs.map(c => g(c)).filter(v => v !== null); return [L.length ? L.reduce((a, b) => a + b, 0) : null, '']; }
      if (r.g === 'p') { const k = r.p + '-' + r.l + '-', som = z => E.clubs.reduce((a, c) => a + (g(c, K.i[k + z]) || 0), 0), m = som('m'); return [m >= +r.n ? Math.round(1000 * som('v') / m) / 10 : null, '']; }
      if (r.g === 'u') { const b = BIT[r.p + '-' + r.l], t = r.id.split('-').pop(), Z = new Set();
        E.clubs.forEach(c => { const s = (t === 'pv' ? K.vis : K.bat)[c] || {}; for (const o in s) if (s[o] & b) { const p = K.pays[o]; if (t === 'adv') Z.add(o); else if (t === 'pv') Z.add(o); else if (p && (r.l !== 'ext' || p !== E.p)) Z.add(p); } });
        return [Z.size || null, '']; }
      let best = null, qui = ''; E.clubs.forEach(c => { const v = g(c); if (v !== null && (best === null || (r.s > 0 ? v > best : v < best))) { best = v; qui = c; } });
      return [best, qui];
    }
    const IDEES = [[['c:esperance-tunis', 'c:al-ahly'], 'Espérance – Al Ahly', 'الترجي – الأهلي'], [['c:esperance-tunis', 'p:Tunisie'], 'Espérance – le reste de la Tunisie', 'الترجي – بقيّة تونس'],
      [['c:esperance-tunis', 'p:Égypte', 'p:Maroc', 'p:Algérie'], 'Espérance – Égypte – Maroc – Algérie', 'الترجي – مصر – المغرب – الجزائر'], [['p:Tunisie', 'p:Égypte', 'p:Maroc', 'p:Algérie'], 'Les 4 pays', 'الدول الأربع']].filter(i => i[0].every(okX));
    function comparer() {
      const ps = Object.keys(J.pays).sort((a, b) => pnom(a).localeCompare(pnom(b), AR ? 'ar' : 'fr'));
      const sel = i => { const v = S.x[i] || ''; const o = (x, n) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}${S.x.includes(x) && x !== v ? ' disabled' : ''}>${esc(n)}</option>`;
        return `<label><span>${LL(['1er', '2e', '3e', '4e'][i], ['الأوّل', 'الثاني', 'الثالث', 'الرابع'][i])}</span><select data-x="${i}">${i > 1 || S.x.length > 2 ? `<option value="">${LL('— ajouter', '— إضافة')}</option>` : ''}<optgroup label="${LL('Pays', 'الدول')}">${ps.map(p => o('p:' + p, pnom(p))).join('')}</optgroup><optgroup label="${LL('Clubs', 'الأندية')}">${o('c:' + J.est, nom(J.est))}${lst.filter(c => c !== J.est).map(c => o('c:' + c, nom(c))).join('')}</optgroup></select></label>`; };
      let h = `<section class="raf-g"><h2>${LL('Comparer clubs et pays', 'قارن أندية ودولًا')}</h2><div class="raf-xs">${[0, 1, 2, 3].filter(i => i <= S.x.length).map(sel).join('')}</div>
        <div class="raf-v raf-id">${IDEES.map((d, i) => `<button type="button" data-id="${i}" aria-pressed="${d[0].join() === S.x.join()}">${LL(d[1], d[2])}</button>`).join('')}</div>`;
      if (!K) { charge().then(draw); return h + `<p>${LL('Chargement…', 'جارٍ التحميل…')}</p></section>`; }
      const E = entites(), X = R.filter(r => !r.jou && garde(r, 1)), W = E.map(() => 0); let eg = 0, nb = 0;
      const corps = TH.map(([k, f, a]) => {
        const L = X.filter(r => r.t === k).map(r => {
          const V = E.map(e => valeur(r, e)), ok = V.map(v => v[0]).filter(v => v !== null); if (!ok.length) return '';
          const b = r.s > 0 ? Math.max(...ok) : Math.min(...ok), G = V.map(v => v[0] === b), n = G.filter(Boolean).length;
          if (E.length > 1) { nb++; if (n === 1) W[G.indexOf(true)]++; else eg++; }
          return `<tr><th scope="row">${esc(lib(r))}</th>${V.map((v, i) => `<td class="${G[i] ? (n === 1 ? 'g' : 'e') : ''}">${v[0] === null ? '–' : val(r, v[0])}${v[1] && v[0] !== null ? `<small>${esc(nom(v[1]))}</small>` : ''}</td>`).join('')}</tr>`; }).join('');
        return L ? `<tbody><tr class="t"><th colspan="${E.length + 1}">${LL(f, a)}</th></tr>${L}</tbody>` : ''; }).join('');
      const mx = Math.max(...W), pays = E.some(e => e.p);
      h += `<div class="raf-w n${E.length}">${E.map((e, i) => `<div class="${W[i] === mx && mx ? 'top' : ''}"><span class="q">${e.logo}${esc(e.n)}${e.e ? `<small>${esc(e.e)}</small>` : ''}</span><b>${iso(W[i])}</b></div>`).join('')}</div>
        <p class="raf-i1">${LL(`Nombre de comparaisons gagnées sur <b>${nb}</b>${eg ? `, et <b>${eg}</b> à égalité` : ''}.`, `عدد المقارنات التي يتفوّق فيها كلّ طرف، من أصل <b>${iso(nb)}</b>${eg ? `، مع <b>${iso(eg)}</b> بالتساوي` : ''}.`)}${pays ? ' ' + LL('Un pays additionne tous ses clubs ; pour une série, une vitesse, une édition ou un match, c’est son meilleur club, nommé dans la case.', 'تجمع الدولة أرقام كلّ أنديتها؛ أمّا السلاسل والسرعة والنسخة الواحدة والمباراة الواحدة فتُمثّلها أفضل أنديتها، واسمه في الخانة.') : ''}${E.some(e => e.e) ? ' ' + LL('Un club choisi n’est pas compté dans son pays.', 'النادي المختار لا يُحتسب ضمن بلده.') : ''}</p>
        <div class="raf-tw"><table class="raf-k n${E.length}"><thead><tr><th></th>${E.map(e => `<th scope="col">${esc(e.n)}${e.e ? `<small>${esc(e.e)}</small>` : ''}</th>`).join('')}</tr></thead>${corps}</table></div></section>`;
      return h;
    }

    const garde = (r, sans) => (!S.theme || r.t === S.theme) && (!S.phase || r.p === S.phase) && (!S.lieu || r.l === S.lieu) && norm(S.q).split(/\s+/).filter(Boolean).every(m => r.k.includes(m)) &&
      (sans || !S.club || S.voir === 'tous' || (S.voir === 'podium' ? med(r, S.club) : S.voir === 'siens' ? tient(r, S.club) : S.voir === 'portee' ? portee(r, S.club) : !tient(r, S.club)));

    const carte = r => {
      const c = S.club, moi = c && tient(r, c);
      let tenants, suite = '', liste;
      if (r.jou) {
        const H = r.j.filter(x => x[3] === r.v), N = r.j.find(x => x[3] < r.v);
        tenants = H.map(x => `<span>${logo(x[2])}${esc(AR ? x[1] : x[0])}</span>`).join('');
        if (N) suite = L('Derrière : ', 'خلفه: ') + `${esc(AR ? N[1] : N[0])} ${iso(N[3])}`;
        liste = r.j.map(x => `<li class="${x[2] === c ? 'me' : ''}">${logo(x[2])}<span>${esc(AR ? x[1] : x[0])}${x[4] ? ` <small>${iso(x[4])}</small>` : ''}</span><b>${iso(x[3])}</b></li>`).join('');
      } else {
        const H = r.top.filter(x => x[3] === 1), N = r.top.find(x => x[3] > 1), m = c && rk(r, c), nb = H.length;
        const ord = moi ? [...H.filter(x => x[0] === c), ...H.filter(x => x[0] !== c)] : H;
        tenants = ord.slice(0, 3).map(x => `<span>${logo(x[0])}${esc(nom(x[0]))}</span>`).join('') + (nb > 3 ? `<span class="pl">${L(`+ ${nb - 3} autre${nb > 4 ? 's' : ''}`, `+ ${iso(nb - 3)}`)}</span>` : '');
        if (c && !moi) {
          const g = portee(r, c);
          suite = m ? `${esc(nom(c))} : ${L(`<b>${m[1]}<sup>e</sup></b>`, `<b>المرتبة ${iso(m[1])}</b>`)} · ${val(r, m[0])}${g ? ` <em>${L(`à ${g} du record`, `على بُعد ${iso(g)}`)}</em>` : ''}${m[2] ? `<i>${detH(m[2])}</i>` : ''}` : `${esc(nom(c))} : –`;
        } else if (nb > 1) suite = L('Record partagé', 'رقم مشترك') + (N ? ` · ${L('derrière : ', 'خلفهم: ')}${esc(nom(N[0]))} ${val(r, N[1])}` : '');
        else suite = N ? `${L('Derrière : ', 'خلفه: ')}${esc(nom(N[0]))} ${val(r, N[1])}` : L('Seul club à l’avoir atteint', 'النادي الوحيد الذي بلغه');
        const D = ord.length === 1 && H[0][2] ? det(H[0][2]) : '';
        if (D) suite = `<i>${detH(H[0][2])}</i>` + suite;
        const dix = r.top.slice(0, 10);
        liste = dix.map(x => `<li class="${x[0] === c ? 'me' : ''}"><u>${iso(x[3])}</u>${logo(x[0])}<span>${esc(nom(x[0]))}${x[2] ? ` <small>${detH(x[2])}</small>` : ''}</span><b>${val(r, x[1])}</b></li>`).join('') +
          (m && !dix.some(x => x[0] === c) ? `<li class="me"><u>${iso(m[1])}</u>${logo(c)}<span>${esc(nom(c))}${m[2] ? ` <small>${detH(m[2])}</small>` : ''}</span><b>${val(r, m[0])}</b></li>` : '');
      }
      return `<article class="raf-c${moi ? ' or' : ''}" id="r-${r.id}"><h3>${esc(lib(r))}</h3><p class="raf-x"><b>${val(r, r.v)}</b> <span>${unit(r)}</span></p><div class="raf-h">${tenants}</div><p class="raf-s">${suite}</p>
        <details data-r="${r.id}"><summary>${L('Le classement', 'الترتيب')}</summary><ol>${liste}</ol><p class="raf-a"><button type="button" class="ck-img" data-img="${r.id}">${L('Image à poster', 'صورة للنشر')}</button>${r.lien ? ` <a href="${r.lien}">${L('En savoir plus', 'المزيد')}</a>` : ''}</p></details></article>`;
    };

    function image(r) {
      const c = r.jou ? null : r.top.filter(x => x[3] === 1).map(x => x[0]), est = c && c.includes(J.est), na = x => (J.noms[x] || [x, x])[1];
      const li = r.jou ? r.j.slice(0, 5).map(x => ({ y: String(x[3]), t: x[1] })) : r.top.slice(0, 5).map(x => ({ y: r.f === '%' ? x[1] + '%' : r.f === '+' && x[1] > 0 ? '+' + x[1] : String(x[1]), t: na(x[0]) }));
      return { kicker: 'الأرقام القياسية · رابطة أبطال إفريقيا', title: r.jou ? r.j[0][1] : est ? 'الترجي الرياضي التونسي' : na(c[0]), big: li[0].y, sub: r.ar, lines: li.slice(r.jou || li.length < 2 ? 0 : 1) };
    }

    function draw() {
      document.querySelectorAll('#rafT button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === S.vue));
      $('#raf').dataset.vue = S.vue;
      if (S.vue !== 'records') {
        ['#rafV', '#rafN', '#rafJ', '#rafL'].forEach(x => { $(x).innerHTML = ''; });
        $('#rafX').innerHTML = S.vue === 'classement' ? classement() : comparer(); return;
      }
      $('#rafX').innerHTML = '';
      const c = S.club, base = R.filter(r => garde(r, 1));
      $('#rafV').innerHTML = c ? VO.map(([k, f, a]) => { const n = k === 'tous' ? base.length : base.filter(r => k === 'podium' ? med(r, c) : k === 'siens' ? tient(r, c) : k === 'portee' ? portee(r, c) : !tient(r, c)).length;
        return `<button type="button" data-v="${k}" aria-pressed="${S.voir === k}">${k === 'siens' && c === J.est ? L('Records de l’Espérance', 'أرقام الترجي القياسية') : k === 'podium' && c === J.est ? L('Médailles de l’Espérance', 'ميداليات الترجي') : L(f, a)} <b>${iso(n)}</b></button>`; }).join('') : '';
      const X = R.filter(r => garde(r)), n = X.length, filtre = S.theme || S.phase || S.lieu || S.q || S.voir !== 'tous' || S.club !== J.est;
      const seul = c ? X.filter(r => tient(r, c)) : [];
      const m3 = c && S.voir === 'podium' ? [1, 2, 3].map(k => X.filter(r => med(r, c) === k).length) : null;
      $('#rafN').innerHTML = (n && m3 ? L(`<b>${esc(nom(c))}</b> : ${m3[0]} or, ${m3[1]} argent, ${m3[2]} bronze`, `<b>${esc(nom(c))}</b>: ${iso(m3[0])} ذهب، ${iso(m3[1])} فضّة، ${iso(m3[2])} برونز`) : n ? L(`<b>${n}</b> record${n > 1 ? 's' : ''}`, `<b>${iso(n)}</b> رقمًا قياسيًّا`) : L('Aucun record avec ces filtres.', 'لا يوجد رقم قياسي بهذه الاختيارات.')) +
        (c && n && S.voir === 'tous' ? L(`, dont <b>${seul.length}</b> pour ${c === J.est ? 'l’' : ''}${esc(nom(c))}`, ` · ${esc(nom(c))}: <b>${iso(seul.length)}</b>`) : '') + (filtre ? ` <button type="button" id="rafZ">${L('Effacer les filtres', 'مسح الاختيارات')}</button>` : '');
      // journal et records à portée : seulement sur la vue de départ
      let h = '';
      if (!filtre) {
        const P = R.filter(r => portee(r, c)).sort((a, b) => portee(a, c) - portee(b, c));
        if (P.length) h += `<section class="raf-g raf-p"><h2>${L('Les prochains à tomber', 'الأرقام القادمة')} <small>${L('L’Espérance est tout près du record', 'الترجي قريب جدًّا من الرقم القياسي')}</small></h2><div class="raf-gr">${P.slice(0, 4).map(carte).join('')}</div></section>`;
        if (J.journal.length) { const by = Object.fromEntries(R.map(r => [r.id, r])), T = { pris: ['record battu', 'رقم جديد'], 'partagé': ['record égalé', 'معادلة الرقم'], perdu: ['record perdu', 'فقدان الرقم'] };
          h += `<section class="raf-g"><h2>${L('Les derniers changements', 'آخر التغييرات')}</h2><ul class="raf-j">${J.journal.filter(j => by[j.id]).map(j => `<li><time>${iso(j.date.split('-').reverse().join('/'))}</time> <b>${L(...T[j.type])}</b> ${esc(lib(by[j.id]))} : ${iso(j.valeur)}</li>`).join('')}</ul></section>`; }
      }
      $('#rafJ').innerHTML = h;
      if (c && S.voir === 'podium') {
        $('#rafL').innerHTML = [['o', 'Or : record détenu', 'الذهب: صاحب الرقم القياسي'], ['a', 'Argent : 2<sup>e</sup> place', 'الفضّة: المرتبة الثانية'], ['b', 'Bronze : 3<sup>e</sup> place', 'البرونز: المرتبة الثالثة']].map(([k, f, a], i) => {
          const G = X.filter(r => med(r, c) === i + 1); return G.length ? `<section class="raf-g"><h2><i class="raf-md ${k}"></i>${L(f, a)} <small>${iso(G.length)}</small></h2><div class="raf-gr">${G.map(carte).join('')}</div></section>` : ''; }).join('');
      } else $('#rafL').innerHTML = TH.map(([k, f, a]) => { const G = X.filter(r => r.t === k); if (!G.length) return ''; if (c) G.sort((x, y) => tient(y, c) - tient(x, c));
        return `<section class="raf-g"><h2>${L(f, a)} <small>${iso(G.length)}</small></h2><div class="raf-gr">${G.map(carte).join('')}</div></section>`; }).join('');
      const z = $('#rafZ'); if (z) z.onclick = () => { Object.assign(S, { club: J.est, voir: 'tous', theme: '', phase: '', lieu: '', q: '' }); ['Club', 'Theme', 'Phase', 'Lieu', 'Q'].forEach(x => { $('#raf' + x).value = S[x === 'Q' ? 'q' : x.toLowerCase()]; }); maj(); };
    }
    function maj() {
      const p = new URLSearchParams();
      if (S.vue !== 'classement' || S.phase || S.lieu || S.theme || S.q) p.set('vue', S.vue);
      if (S.vue === 'classement' && S.par !== 'club') p.set('par', S.par);
      if (S.vue === 'comparer') p.set('x', S.x.join(','));
      if (S.vue === 'records' && S.club !== J.est) p.set('club', S.club);
      if (S.vue === 'records' && S.voir !== 'tous') p.set('voir', S.voir);
      ['phase', 'lieu', 'theme', 'q'].forEach(k => { if (S[k]) p.set(k, S[k]); });
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') ); draw();
    }
    $('#rafClub').onchange = e => { S.club = e.target.value; if (!S.club) S.voir = 'tous'; maj(); };
    $('#rafTheme').onchange = e => { S.theme = e.target.value; maj(); };
    $('#rafPhase').onchange = e => { S.phase = e.target.value; maj(); };
    $('#rafLieu').onchange = e => { S.lieu = e.target.value; maj(); };
    $('#rafT').onclick = e => { const b = e.target.closest('button'); if (b) { S.vue = b.dataset.t; maj(); } };
    const va = tr => { if (S.par === 'pays') { S.x = ['c:' + J.est, 'p:' + tr.dataset.go]; S.vue = 'comparer'; } else if (J.clubs.includes(tr.dataset.go)) { S.club = tr.dataset.go; $('#rafClub').value = S.club; S.voir = 'podium'; S.vue = 'records'; } else return; maj(); $('#rafT').scrollIntoView({ block: 'start' }); };
    $('#rafX').onclick = e => {
      const tr = e.target.closest('tr[data-go]'), b = e.target.closest('button'); if (tr) return va(tr); if (!b) return;
      if (b.dataset.par) { S.par = b.dataset.par; S.tout = 0; } else if (b.dataset.tri) S.tri = b.dataset.tri; else if (b.dataset.tout) S.tout = S.tout ? 0 : 1; else if (b.dataset.id) S.x = IDEES[b.dataset.id][0].slice();
      maj();
    };
    $('#rafX').onkeydown = e => { const tr = e.target.closest('tr[data-go]'); if (e.key === 'Enter' && tr) va(tr); };
    $('#rafX').onchange = e => { const i = e.target.dataset.x; if (i === undefined) return; const v = e.target.value; if (v) S.x[+i] = v; else S.x.splice(+i, 1); maj(); };
    let t; $('#rafQ').oninput = e => { clearTimeout(t); t = setTimeout(() => { S.q = e.target.value.trim(); maj(); }, 180); };
    $('#rafV').onclick = e => { const b = e.target.closest('button'); if (b) { S.voir = b.dataset.v; maj(); } };
    $('#raf').addEventListener('toggle', e => { const d = e.target, b = d.open && d.querySelector && d.querySelector('[data-img]'); if (b && !b.dataset.ok && window.TAcardButton) { b.dataset.ok = 1; const r = R.find(x => x.id === b.dataset.img); window.TAcardButton(b, () => image(r), 'record-' + r.id); } }, true);
    draw();
    const a = location.hash.slice(1); if (a.startsWith('r-') && document.getElementById(a)) document.getElementById(a).scrollIntoView();
  });
})();
