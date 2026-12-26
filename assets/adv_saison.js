/* Taraji Archives — adversaire.html?c=<club> et saison.html?s=<saison> : remplies depuis adv.json, saisons.json, joueurs.json */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#avHead')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f, ROOT = window.TA_ROOT || '';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : String(x);
  const P = new URLSearchParams(location.search), SEASON = /saison\.html/.test(location.pathname);
  const MOIS = AR ? ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] : ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const dt = d => d && d.length >= 10 ? sa(`${+d.slice(8, 10)} ${MOIS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`) : '';
  const get = f => fetch(ROOT + 'assets/data/' + f).then(r => r.json());
  const sec = (id, h, body, sub) => body ? `<section id="${id}"><h2>${h}</h2>${sub ? `<p class="jo-sub">${sub}</p>` : ''}${body}</section>` : '';
  const logo = (A, id, cls = '') => A.c[id] && A.c[id][2] ? `<img class="av-lg ${cls}" src="${ROOT}assets/logos/${esc(id)}.png" alt="">` : `<span class="av-lg av-in ${cls}">${esc((cn(A, id) || '?')[0])}</span>`;
  const cn = (A, id) => id === A.est ? L('Espérance', 'الترجي') : A.c[id] ? (AR && A.c[id][1] ? A.c[id][1] : A.c[id][0]) : id;
  const vsHero = (na, nb, v, n, d, sub) => `<div class="vs-hero"><div class="vh-g"><div class="vh-n">${esc(na)}</div><div class="vh-vs">${L('VS', 'ضدّ')}</div><div class="vh-n">${esc(nb)}</div>
    <div class="a"><b dir="ltr">${v}</b><span>${L('victoires', 'انتصارًا')}</span></div><div class="n"><b dir="ltr">${n}</b><span>${L('nuls', 'تعادلًا')}</span></div><div class="c"><b dir="ltr">${d}</b><span>${L('victoires', 'انتصارًا')}</span></div></div>
    <div class="vh-bar"><i style="flex:${v};background:#D5AE55"></i><i style="flex:${n};background:#5a5250"></i><i style="flex:${d};background:#ff4b5c"></i></div><p class="vh-t">${v + n + d} ${L('matchs', 'مباراة')}${sub ? ' · ' + sub : ''}</p></div>`;
  // une ligne de match : m = [club, s, date, comp, tour, estDom, a, b, r, x, vid, saison]
  function row(A, m, showSeason = true) {
    const h = m[5] ? A.est : m[0], w = m[5] ? m[0] : A.est, sh = m[5] ? m[6] : m[7], sw = m[5] ? m[7] : m[6];
    const lab = A.l[m[3]], comp = AR ? lab[1] : lab[0];
    const meta = [showSeason ? sa(m[1]) : '', comp + (m[4] && m[4] !== 'Championnat' ? ` (${esc(m[4])})` : ''), dt(m[2])].filter(Boolean).join(' · ');
    const opp = `<a href="adversaire.html?c=${encodeURIComponent(m[0])}">${esc(cn(A, m[0]))}</a>`;
    const nh = h === A.est ? esc(cn(A, h)) : opp, nw = w === A.est ? esc(cn(A, w)) : opp;
    return `<li class="r-${m[8]}"><span class="mm">${meta}</span><span class="ms">${nh} <b dir="ltr">${AR ? sw + '-' + sh : sh + '-' + sw}</b> ${nw}${m[9] ? ` <small>${esc(m[9])}</small>` : ''}</span>${m[10] ? `<a class="av-v" href="https://www.youtube.com/watch?v=${esc(m[10])}" target="_blank" rel="noopener" aria-label="${L('Vidéo', 'فيديو')}">▶</a>` : ''}</li>`;
  }
  const list = (A, M, showSeason) => `<ul class="av-ml">${M.map(m => row(A, m, showSeason)).join('')}</ul>`;
  const bil = M => M.reduce((o, m) => { o[m[8]]++; o.bp += m[6]; o.bc += m[7]; return o; }, { v: 0, n: 0, d: 0, bp: 0, bc: 0 });

  if (!SEASON) {
    get('adv.json').then(A => {
      const id = P.get('c') || '';
      const M = A.m.filter(m => m[0] === id).sort((a, b) => (a[11] + a[2]).localeCompare(b[11] + b[2]));
      if (!M.length) { $('#avHead').innerHTML = `<h1>${L('Club introuvable', 'نادٍ غير موجود')}</h1><p class="lead"><a href="comparer.html">${L('Face à face entre deux clubs →', 'المواجهات بين ناديين ←')}</a></p>`; return; }
      const nm = cn(A, id), B = bil(M);
      document.title = L(`Espérance – ${nm}`, `الترجي – ${nm}`) + ' – Taraji Archives';
      $('#avHead').innerHTML = `<p class="jo-kick">${L('Toutes compétitions officielles', 'كلّ المسابقات الرسمية')}</p>
        <div class="av-vs">${logo(A, A.est, 'est')}<h1>${L('Espérance', 'الترجي')} <span>–</span> ${esc(nm)}</h1>${logo(A, id)}</div>
        ${vsHero(L('Espérance', 'الترجي'), nm, B.v, B.n, B.d, L('buts', 'الأهداف') + ' ' + (AR ? `<bdi dir="ltr">${B.bc}-${B.bp}</bdi>` : B.bp + '-' + B.bc))}`;
      // par compétition
      const byC = {}; M.forEach(m => (byC[m[3]] = byC[m[3]] || []).push(m));
      const compH = `<div class="jo-tw"><table class="jo-tab"><thead><tr><th>${L('Compétition', 'المسابقة')}</th><th>${L('J', 'لعب')}</th><th>${L('V', 'فوز')}</th><th>${L('N', 'تعادل')}</th><th>${L('D', 'هزيمة')}</th><th>${L('Buts', 'الأهداف')}</th></tr></thead><tbody>${Object.entries(byC).map(([c, G]) => { const b = bil(G); return `<tr><td>${esc(AR ? A.l[c][1] : A.l[c][0])}</td><td class="n">${G.length}</td><td class="n">${b.v}</td><td class="n">${b.n}</td><td class="n">${b.d}</td><td class="n" dir="ltr">${AR ? b.bc + '-' + b.bp : b.bp + '-' + b.bc}</td></tr>`; }).join('')}</tbody></table></div>`;
      // à domicile / à l'extérieur
      const hd = bil(M.filter(m => m[5])), ex = bil(M.filter(m => !m[5]));
      const kp = (t, b) => `<div class="av-k"><h3>${t}</h3><p><b>${b.v}</b> ${L('V', 'ف')} · <b>${b.n}</b> ${L('N', 'ت')} · <b>${b.d}</b> ${L('D', 'هـ')}</p></div>`;
      const hdH = `<div class="av-ks">${kp(L('À domicile', 'في الديار'), hd)}${kp(L("À l'extérieur", 'خارج الديار'), ex)}</div>`;
      // records
      const diff = m => m[6] - m[7];
      const big = M.filter(m => diff(m) > 0).sort((a, b) => diff(b) - diff(a) || b[6] - a[6]).slice(0, 5);
      const worst = M.filter(m => diff(m) < 0).sort((a, b) => diff(a) - diff(b) || b[7] - a[7]).slice(0, 5);
      let best = 0, cur = 0; M.forEach(m => { cur = m[8] === 'd' ? 0 : cur + 1; best = Math.max(best, cur); });
      let bestW = 0, cw = 0; M.forEach(m => { cw = m[8] === 'v' ? cw + 1 : 0; bestW = Math.max(bestW, cw); });
      const recH = `<div class="av-ks"><div class="av-k"><h3>${L('Plus longue série sans défaite', 'أطول سلسلة دون هزيمة')}</h3><p><b>${best}</b> ${L('matchs', 'مباراة')}</p></div><div class="av-k"><h3>${L('Plus longue série de victoires', 'أطول سلسلة انتصارات')}</h3><p><b>${bestW}</b> ${L('matchs', 'مباراة')}</p></div></div>
        ${big.length ? `<h3 class="av-h3">${L('Les plus larges victoires', 'أكبر الانتصارات')}</h3>${list(A, big, 1)}` : ''}${worst.length ? `<h3 class="av-h3">${L('Les plus lourdes défaites', 'أثقل الهزائم')}</h3>${list(A, worst, 1)}` : ''}`;
      // buteurs (Ligue des champions)
      const sc = A.sc[id] || [];
      const scH = sc.length ? `<ol class="av-sc">${sc.map(s => `<li><a href="joueur.html?j=${encodeURIComponent(s[2])}">${esc(AR && s[1] ? s[1] : s[0])}</a> <b>${s[3]}</b></li>`).join('')}</ol>` : '';
      // vidéos
      const V = M.filter(m => m[10]).slice(-12).reverse();
      const vH = V.length ? `<div class="av-vids">${V.map(m => `<a href="https://www.youtube.com/watch?v=${esc(m[10])}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${esc(m[10])}/mqdefault.jpg" alt="" loading="lazy"><span>${sa(m[1])} · ${esc(m[5] ? L('Espérance', 'الترجي') : cn(A, m[0]))} <b dir="ltr">${m[5] ? m[6] + '-' + m[7] : m[7] + '-' + m[6]}</b> ${esc(m[5] ? cn(A, m[0]) : L('Espérance', 'الترجي'))}</span></a>`).join('')}</div>` : '';
      const last = M.slice(-1)[0];
      const more = [A.big.includes(id) ? `<a class="jp-btn" href="reponse-bilan-${esc(id)}.html">${L('La réponse à partager', 'الجواب للمشاركة')}</a>` : '',
        `<a class="jp-btn o" href="comparer.html?a=${esc(A.est)}&b=${esc(id)}">${L('Outil face-à-face', 'أداة المواجهات')}</a>`].join('');
      $('#avBody').innerHTML = [
        sec('dernier', L('Le dernier match', 'آخر مباراة'), list(A, [last], 1)),
        sec('competitions', L('Par compétition', 'حسب المسابقة'), compH + hdH),
        sec('records', L('Les records', 'الأرقام القياسية'), recH),
        sec('buteurs', L('Nos buteurs contre eux en Ligue des champions', 'هدّافونا ضدّهم في رابطة الأبطال'), scH, L('Buts dont le buteur est connu.', 'الأهداف المعروف مسجّلها.')),
        sec('videos', L('En vidéo', 'بالفيديو'), vH),
        sec('matchs', L(`Tous les matchs (${M.length})`, `كلّ المباريات (${M.length})`), `<div class="av-all${M.length > 30 ? ' cut' : ''}">${list(A, M.slice().reverse(), 1)}</div>${M.length > 30 ? `<p class="jo-more"><button type="button" id="avAll">${L('Voir tous les matchs', 'عرض كلّ المباريات')}</button></p>` : ''}`),
        `<section><div class="jp-share">${more}</div></section>`].join('');
      const ab = $('#avAll'); if (ab) ab.onclick = () => { $('.av-all').classList.remove('cut'); ab.remove(); };
    });
    return;
  }

  // ------------------------------------------------ saison
  Promise.all([get('adv.json'), get('saison_page.json'), get('joueurs.json')]).then(([A, S, J]) => {
    const s = P.get('s') || S.s[S.s.length - 1], i = S.s.indexOf(s);
    if (i < 0) { $('#avHead').innerHTML = `<h1>${L('Saison introuvable', 'موسم غير موجود')}</h1><p class="lead"><a href="saisons-esperance.html">${L('Saison par saison →', 'موسمًا بموسم ←')}</a></p>`; return; }
    document.title = L(`La saison ${s} de l'Espérance`, `موسم ${s} للترجي`) + ' – Taraji Archives';
    const cl = S.cl[s] || [], me = cl.find(r => r[0] === A.est), T = S.t[s] || [];
    const M = A.m.filter(m => m[11] === s).sort((a, b) => (a[2] || '9').localeCompare(b[2] || '9'));
    const B = bil(M);
    const prev = S.s[i - 1], next = S.s[i + 1];
    const nav = `<div class="av-nav">${prev ? `<a href="saison.html?s=${prev}">${AR ? '→' : '←'} ${sa(prev)}</a>` : '<span></span>'}${next ? `<a href="saison.html?s=${next}">${sa(next)} ${AR ? '←' : '→'}</a>` : '<span></span>'}</div>`;
    const rang = me ? (me[1] === '1' ? L('Championne de Tunisie', 'بطل تونس') : me[1] ? L(`${me[1]}e de la Ligue 1`, `المرتبة ${me[1]} في الرابطة الأولى`) : L('Saison interrompue', 'موسم لم يكتمل')) : '';
    const kp = (v, t, hot) => `<div${hot ? ' class="hot"' : ''}><b>${v}</b><span>${t}</span></div>`;
    $('#avHead').innerHTML = `${nav}<p class="jo-kick">${L("L'Espérance", 'الترجي')}${rang ? ' · ' + esc(rang) : ''}</p><h1>${L('La saison', 'موسم')} ${sa(s)}</h1>
      <div class="jo-kpis">${[T.length ? kp(T.length, L(T.length > 1 ? 'titres' : 'titre', 'ألقاب'), 1) : '', me ? kp(me[8] || '–', L('points en Ligue 1', 'نقطة في البطولة')) : '',
        M.length ? kp(M.length, L('matchs officiels', 'مباراة رسمية')) : '', M.length ? kp(B.v, L('victoires', 'انتصارًا')) : ''].filter(Boolean).join('')}</div>`;
    const titH = T.length ? `<div class="jp-pal">${T.map(t => `<div class="jp-tr"><b>🏆</b><div><h3>${esc(AR ? t[3] : t[2])}</h3><p>${esc(AR ? t[1] : t[0])}</p></div></div>`).join('')}</div>` : '';
    const clH = cl.length ? `<div class="jo-tw"><table class="jo-tab av-cl"><thead><tr><th>#</th><th>${L('Club', 'النادي')}</th><th>${L('J', 'لعب')}</th><th>${L('V', 'فوز')}</th><th>${L('N', 'تعادل')}</th><th>${L('D', 'هزيمة')}</th><th>${L('Buts', 'الأهداف')}</th><th>${L('Pts', 'نقاط')}</th></tr></thead>
      <tbody>${cl.map(r => `<tr${r[0] === A.est ? ' class="est"' : ''}><td>${r[1] || '–'}</td><td>${r[0] === A.est ? esc(cn(A, r[0])) : `<a href="adversaire.html?c=${encodeURIComponent(r[0])}">${esc(cn(A, r[0]))}</a>`}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td><td class="n">${r[4]}</td><td class="n">${r[5]}</td><td class="n" dir="ltr">${AR ? r[7] + '-' + r[6] : r[6] + '-' + r[7]}</td><td class="n"><b>${r[8]}</b></td></tr>`).join('')}</tbody></table></div>` : '';
    // effectif : joueurs avec des matchs cette saison, puis champions de la saison (annexe 9)
    const si = J.s.indexOf(s), ti = J.ts.indexOf(s), tot = new Map();
    if (si >= 0) J.a.forEach(a => { if (a[1] === si) { const o = tot.get(a[0]) || [0, 0]; o[0] += a[3]; o[1] += a[4]; tot.set(a[0], o); } });
    if (ti >= 0) J.t.forEach(([k, x]) => { if (x === ti && !tot.has(k)) tot.set(k, [0, 0]); });
    const eff = [...tot].filter(([, o]) => o[0] || si < 0).sort((a, b) => b[1][0] - a[1][0] || J.j[a[0]][0].localeCompare(J.j[b[0]][0]));
    const ini = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    const effH = eff.length ? `<div class="jp-mates">${eff.map(([k, o]) => `<a href="joueur.html?j=${encodeURIComponent(J.id[k])}"><span class="jp-in">${esc(ini(J.j[k][0]))}</span><b>${esc(AR && J.j[k][1] ? J.j[k][1] : J.j[k][0])}</b><small>${o[0] ? L(`${o[0]} matchs${o[1] ? ', ' + o[1] + ' buts' : ''}`, `${o[0]} مباراة${o[1] ? '، ' + o[1] + ' هدفًا' : ''}`) : esc(AR ? J.j[k][6] : J.j[k][5])}</small></a>`).join('')}</div>` : '';
    const V = M.filter(m => m[10]);
    const vH = V.length ? `<div class="av-vids">${V.map(m => `<a href="https://www.youtube.com/watch?v=${esc(m[10])}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${esc(m[10])}/mqdefault.jpg" alt="" loading="lazy"><span>${esc(cn(A, m[5] ? A.est : m[0]))} <b dir="ltr">${m[5] ? m[6] + '-' + m[7] : m[7] + '-' + m[6]}</b> ${esc(cn(A, m[5] ? m[0] : A.est))}</span></a>`).join('')}</div>` : '';
    const byC = {}; M.forEach(m => (byC[m[3]] = byC[m[3]] || []).push(m));
    const mH = Object.entries(byC).map(([c, G]) => { const b = bil(G); return `<h3 class="av-h3">${esc(AR ? A.l[c][1] : A.l[c][0])} <small>${G.length} ${L('matchs', 'مباراة')} · ${b.v} ${L('V', 'ف')} · ${b.n} ${L('N', 'ت')} · ${b.d} ${L('D', 'هـ')}</small></h3>${list(A, G, 0)}`; }).join('');
    $('#avBody').innerHTML = [
      sec('titres', L('Les titres de la saison', 'ألقاب الموسم'), titH, L('Tous les sports.', 'كلّ الاختصاصات.')),
      sec('classement', L('Le classement final de Ligue 1', 'الترتيب النهائي للبطولة'), clH),
      sec('matchs', L('Tous les matchs', 'كلّ المباريات'), mH),
      sec('effectif', L("L'effectif", 'الرصيد البشري'), effH, si >= 0 ? L('Joueurs avec au moins un match officiel, classés par nombre de matchs.', 'اللاعبون الذين خاضوا مباراة رسمية على الأقلّ، حسب عدد المباريات.') : L("Joueurs de l'effectif champion (Dr Mohamed Dhifallah, annexe 9, informations utilisées avec l'accord de l'auteur).", 'لاعبو الرصيد البشري البطل (الدكتور محمد ضيف الله، الملحق 9، تُستعمل المعلومات بموافقة المؤلّف).')),
      sec('videos', L('En vidéo', 'بالفيديو'), vH),
      `<section>${nav}<p class="jo-more"><a class="jo-lk" href="saisons-esperance.html">${L('Toutes les saisons →', 'كلّ المواسم ←')}</a></p></section>`].join('');
  });
})();
