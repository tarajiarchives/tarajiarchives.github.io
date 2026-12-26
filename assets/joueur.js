/* Taraji Archives — page d'un joueur (joueur.html?j=<identifiant>) : remplie depuis joueurs.json + jp.json */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#jpHead')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f, ROOT = window.TA_ROOT || '';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : String(x);
  const ini = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const COMP = { L1: L('Ligue 1', 'البطولة'), CUP: L('Coupe', 'الكأس'), LDC: L('Ligue des champions', 'رابطة الأبطال'), CC: L('Confédération', 'الكونفدرالية'),
    SC: L('Supercoupe', 'الكأس الممتازة'), ARAB: L('Coupe arabe', 'البطولة العربية'), AUT: L('Autres', 'أخرى') };
  const POSL = { G: L('Gardien', 'حارس مرمى'), DC: L('Défenseur central', 'مدافع محوري'), DD: L('Latéral droit', 'ظهير أيمن'), DG: L('Latéral gauche', 'ظهير أيسر'),
    AD: L('Latéral droit', 'ظهير أيمن'), AG: L('Latéral gauche', 'ظهير أيسر'), MDF: L('Milieu défensif', 'لاعب وسط دفاعي'), MC: L('Milieu', 'لاعب وسط'),
    MO: L('Milieu offensif', 'لاعب وسط هجومي'), MOF: L('Milieu offensif', 'لاعب وسط هجومي'), AILD: L('Ailier', 'جناح'), AILG: L('Ailier', 'جناح'), AIL: L('Ailier', 'جناح'),
    ATT: L('Attaquant', 'مهاجم'), BU: L('Attaquant', 'مهاجم') };
  const q = new URLSearchParams(location.search).get('j') || '';
  Promise.all([fetch(ROOT + 'assets/data/joueurs.json').then(r => r.json()), fetch(ROOT + 'assets/data/jp.json').then(r => r.json())]).then(([D, P]) => {
    const J = D.j, ID = D.id, i = ID.indexOf(q);
    const jn = k => (AR && J[k][1]) ? J[k][1] : J[k][0];
    const link = k => `<a class="jp-lk" href="joueur.html?j=${encodeURIComponent(ID[k])}">${esc(jn(k))}</a>`;
    const cn = c => (AR && c[1]) ? c[1] : c[0];
    if (i < 0) {
      $('#jpHead').innerHTML = `<h1>${L('Joueur introuvable', 'لاعب غير موجود')}</h1><p class="lead"><a href="joueurs-esperance.html">${L('Voir tous les joueurs →', 'كلّ اللاعبين ←')}</a></p>`;
      return;
    }
    const x = J[i], leg = P.l[i] || {}, fi = P.f[i];
    // ---------------------------------------------- données du joueur
    const rows = D.a.filter(a => a[0] === i);
    const titS = new Set(D.t.filter(t => t[0] === i).map(t => D.ts[t[1]]));
    (leg.pal || []).filter(p => p[0] === 'Championnat de Tunisie').forEach(p => p[2].forEach(s => titS.add(s)));
    const tit = [...titS].sort();
    const fins = D.fp.filter(f => f[1] === i);
    const buts = P.b.filter(b => b[0] === i);
    const sel = leg.sel || [];
    const m = rows.reduce((t, a) => t + a[3], 0), g = rows.reduce((t, a) => t + a[4], 0);
    const pal = (leg.pal && leg.pal.length) ? leg.pal.map(p => p[0] === 'Championnat de Tunisie' ? [p[0], p[1], tit] : p) : (tit.length ? [['Championnat de Tunisie', 'البطولة', tit]] : []);
    const ntr = pal.reduce((t, p) => t + p[2].length, 0);
    const mini = !!leg.pp;   // palmarès sans période sûre : « au moins »
    const per = leg.per ? (leg.perp ? L('au moins ', 'على الأقلّ ') : '') + (AR ? leg.per.replace(/depuis /g, 'منذ ') : leg.per) : (fi ? fi[2] : '');
    const pos = leg.pos ? Object.keys(leg.pos).map(k => POSL[k] || '').filter(Boolean) : [];
    const poste = [...new Set(pos.length ? pos : [AR ? x[6] : x[5]].filter(Boolean))].join(' / ');
    const nat = AR ? (x[3] || x[2]) : x[2];
    const nai = x[4] ? L('né le ', 'مواليد ') + sa(x[4].split('-').reverse().join('/')) : '';
    document.title = jn(i) + ' – Taraji Archives';
    // ---------------------------------------------- en-tête
    const ph = x[8] ? `<img class="jp-ph" src="${ROOT}img/ency/${esc(x[8])}.jpg" alt="${esc(jn(i))}">` : `<span class="jp-ph jp-in">${esc(ini(x[0]))}</span>`;
    const kp = (v, t, hot) => `<div${hot ? ' class="hot"' : ''}><b>${v}</b><span>${t}</span></div>`;
    const kpis = [
      tit.length ? kp((mini ? '≥ ' : '') + tit.length, L(tit.length > 1 ? 'titres de champion' : 'titre de champion', 'لقب بطولة'), 1) : '',
      ntr > tit.length ? kp((mini ? '≥ ' : '') + ntr, L('trophées au total', 'لقبًا في المجموع')) : '',
      fins.length ? kp(fins.length, L(fins.length > 1 ? 'matchs de finale africaine' : 'match de finale africaine', 'مباراة نهائية إفريقية')) : '',
      buts.length || x[9] ? kp(Math.max(buts.length, x[9]), L('buts en Ligue des champions', 'هدفًا في رابطة الأبطال')) : '',
      sel.length ? kp(sel.length, L(sel.length > 1 ? 'années en sélection' : 'année en sélection', 'سنوات مع المنتخب')) : '',
      m ? kp(m, L('matchs officiels depuis 2011-12', 'مباراة رسمية منذ ') + (AR ? sa('2011-12') : '')) : '',
    ].filter(Boolean).slice(0, 4).join('');
    $('#jpHead').innerHTML = `<div class="jp-id">${ph}<div>
      <p class="jo-kick">${esc([poste, nat].filter(Boolean).join(' · ') || L("Joueur de l'Espérance", 'لاعب الترجي'))}</p>
      <h1>${esc(jn(i))}</h1>
      ${AR || !x[1] ? '' : `<p class="jp-ar" dir="rtl" lang="ar">${esc(x[1])}</p>`}
      <p class="lead">${per ? `${L("À l'Espérance", 'مع الترجي')} : <bdi>${esc(per)}</bdi>` : ''}${per && nai ? ' · ' : ''}${esc(nai)}</p></div></div>
      ${kpis ? `<div class="jo-kpis">${kpis}</div>` : ''}`;
    // ---------------------------------------------- corps
    const sec = (id, h, body) => body ? `<section id="${id}"><h2>${h}</h2>${body}</section>` : '';
    const chip = (t, d) => `<span class="jo-chip${d ? ' d' : ''}">${t}</span>`;
    // palmarès
    const palH = pal.length ? `<div class="jp-pal">${pal.map(p => `<div class="jp-tr"><b>${p[2].length}</b><div><h3>${esc(AR ? p[1] : p[0])}</h3><p>${p[2].map(s => chip(sa(s), 1)).join('')}</p></div></div>`).join('')}</div>
      ${mini ? `<p class="jo-note">${L("Années au club incomplètes dans nos sources : seuls les titres où il figure dans l'effectif champion sont comptés (au moins).", 'سنواته مع النادي غير مكتملة في مصادرنا: تُحتسب فقط الألقاب التي كان فيها ضمن الرصيد البشري للفريق البطل (على الأقلّ).')}</p>` : ''}` : '';
    // saison par saison
    const ss = [...new Set(rows.map(a => D.s[a[1]]).concat(tit))].sort();
    const cs = D.c.filter((c, k) => rows.some(a => a[2] === k));
    const cell = (s, c) => { const a = rows.find(r => D.s[r[1]] === s && D.c[r[2]] === c); return a ? `${a[3]}${a[4] ? ` <small>(${a[4]})</small>` : ''}` : '–'; };
    const saiH = ss.length ? `<div class="jo-tw"><table class="jo-tab jp-tab"><thead><tr><th>${L('Saison', 'الموسم')}</th>${cs.map(c => `<th>${esc(COMP[c])}</th>`).join('')}<th>${L('Titre', 'اللقب')}</th></tr></thead>
      <tbody>${ss.map(s => `<tr${titS.has(s) ? ' class="est"' : ''}><td><a href="saison.html?s=${encodeURIComponent(s)}">${sa(s)}</a></td>${cs.map(c => `<td class="n">${cell(s, c)}</td>`).join('')}<td>${titS.has(s) ? '🏆 ' + L('Champion', 'بطل') : ''}</td></tr>`).join('')}</tbody>
      ${cs.length ? `<tfoot><tr><td>${L('Total', 'المجموع')}</td>${cs.map(c => { const r = rows.filter(a => D.c[a[2]] === c), mm = r.reduce((t, a) => t + a[3], 0), gg = r.reduce((t, a) => t + a[4], 0); return `<td class="n">${mm}${gg ? ` <small>(${gg})</small>` : ''}</td>`; }).join('')}<td></td></tr></tfoot>` : ''}</table></div>
      <p class="jo-note">${L('Matchs (buts entre parenthèses) : saisons 2011-12 et 2014-15 à aujourd\'hui ; les saisons 2012-13 et 2013-14 et les années plus anciennes ne sont pas détaillées dans nos sources.', 'المباريات (الأهداف بين قوسين): موسم ') + (AR ? `${sa('2011-12')} ومن ${sa('2014-15')} إلى اليوم؛ موسما ${sa('2012-13')} و${sa('2013-14')} والسنوات الأقدم غير مفصّلة في مصادرنا.` : '')}</p>` : '';
    // finales
    const finH = fins.length ? `<ul class="jp-list">${fins.map(([f, , t]) => { const mm = D.fm[f]; const won = D.won.includes(mm[0]);
      return `<li><span class="jp-d">${sa(mm[0])}${mm[6] && mm[6] !== 'unique' ? ' · ' + (mm[6] === 'aller' ? L('aller', 'ذهاب') : mm[6] === 'retour' ? L('retour', 'إياب') : '') : ''}</span>
        <span>${esc(cn(mm[2]))} <b dir="ltr">${mm[4]}-${mm[5]}</b> ${esc(cn(mm[3]))}</span><small>${t ? L('titulaire', 'أساسي') : L('entré en jeu', 'دخل بديلًا')}${won ? ' · 🏆' : ''}</small></li>`; }).join('')}</ul>` : '';
    // buts en LdC
    const butH = buts.length ? `<ul class="jp-list">${buts.map(b => `<li><span class="jp-d">${sa(b[1])}${/^\d{4}-\d\d-\d\d$/.test(b[2] || '') ? ' · ' + sa(b[2].split('-').reverse().join('/')) : ''}</span>
        <span>${esc(AR ? P.ph[b[3]]?.[1] || '' : P.ph[b[3]]?.[0] || '')} · ${L('contre', 'ضدّ')} ${esc(AR && b[5] ? b[5] : b[4])} <b dir="ltr">${b[6]}-${b[7]}</b></span>
        <small>${b[8] ? sa(b[8] + "'") : ''}${b[9] ? '' : ' · ' + L("à l'extérieur", 'خارج الديار')}</small></li>`).join('')}</ul>
      ${x[9] > buts.length ? `<p class="jo-note">${L('Les autres buts sont comptés sans le détail du match.', 'بقيّة الأهداف محتسبة دون تفاصيل المباراة.')}</p>` : ''}
      <p><a class="jo-lk" href="buteurs-ldc.html">${L('Tous les buteurs de la Ligue des champions →', 'كلّ هدّافي رابطة الأبطال ←')}</a></p>` : '';
    // sélection
    const selH = sel.length ? `<p>${sel.map(y => chip(sa(y))).join('')}</p><p><a class="jo-lk" href="internationaux.html">${L('Les Espérantistes en sélection →', 'الترجّيون في المنتخب ←')}</a></p>` : '';
    // coéquipiers : titres gagnés ensemble, puis saisons jouées ensemble
    const mates = new Map();
    D.t.forEach(([k, s]) => { if (k !== i && titS.has(D.ts[s])) mates.set(k, (mates.get(k) || 0) + 10); });
    const mySeas = new Set(rows.filter(a => a[3]).map(a => a[1]));
    const seen = new Set();
    D.a.forEach(a => { const key = a[0] + ':' + a[1]; if (a[0] !== i && a[3] && mySeas.has(a[1]) && !seen.has(key)) { seen.add(key); mates.set(a[0], (mates.get(a[0]) || 0) + 1); } });
    const top = [...mates].sort((a, b) => b[1] - a[1]).slice(0, 10);
    const matH = top.length ? `<p class="jo-sub">${L('Ceux avec qui il a gagné le plus de titres de champion, puis joué le plus de saisons.', 'الذين فاز معهم بأكثر ألقاب البطولة، ثمّ لعب معهم أكثر المواسم.')}</p><div class="jp-mates">${top.map(([k, v]) => `<a href="joueur.html?j=${encodeURIComponent(ID[k])}"><span class="jp-in">${esc(ini(J[k][0]))}</span><b>${esc(jn(k))}</b><small>${Math.floor(v / 10) ? L(`${Math.floor(v / 10)} titre${v >= 20 ? 's' : ''} ensemble`, `${Math.floor(v / 10)} لقب معًا`) : L(`${v} saison${v > 1 ? 's' : ''} ensemble`, `${v} موسم معًا`)}</small></a>`).join('')}</div>` : '';
    // histoire (fiche de l'Encyclopédie)
    const hisH = fi ? `<div class="jp-txt"><p class="jo-kick">${esc(AR ? fi[1] : fi[0])}${fi[2] ? ' · ' + sa(fi[2]) : ''}</p><p>${esc(AR ? fi[5] : fi[4])}</p>
      <p class="jo-note">${L(`Source : Dr Mohamed Dhifallah, encyclopédie de l'Espérance (1919-2019), édition papier, p. ${fi[3]}. Informations utilisées avec l'accord de l'auteur.`, `المصدر: الدكتور محمد ضيف الله، موسوعة الترجي الرياضي التونسي في مائة عام، النسخة الورقية، ص. ${fi[3]}. تُستعمل المعلومات بموافقة المؤلّف.`)}</p>
      <p><a class="jo-lk" href="encyclopedie.html#${esc(x[7])}">${L("Sa fiche dans l'Encyclopédie →", 'بطاقته في الموسوعة ←')}</a></p></div>` : '';
    const url = 'https://tarajiarchives.com/' + (AR ? 'ar/' : '') + 'joueur.html?j=' + encodeURIComponent(ID[i]);
    const txt = L(`${x[0]} à l'Espérance`, `${x[1] || x[0]} مع الترجي`) + ' · tarajiarchives.com';
    const shareH = `<div class="jp-share"><a class="jp-btn" href="https://wa.me/?text=${encodeURIComponent(txt + ' ' + url)}" target="_blank" rel="noopener">${L('Partager sur WhatsApp', 'شارك على واتساب')}</a>
      <button type="button" class="jp-btn o" id="jpCopy">${L('Copier le lien', 'انسخ الرابط')}</button><a class="jp-btn o" href="mon-onze.html">${L('Le mettre dans mon onze', 'ضعه في تشكيلتي')}</a></div>`;
    $('#jpBody').innerHTML = [
      sec('histoire', L('Son histoire', 'قصّته'), hisH),
      sec('palmares', L('Son palmarès', 'ألقابه'), palH),
      sec('finales', L('Ses finales de Ligue des champions', 'نهائياته في رابطة الأبطال'), finH),
      sec('buts', L('Ses buts en Ligue des champions', 'أهدافه في رابطة الأبطال'), butH),
      sec('saisons', L('Saison par saison', 'موسمًا بموسم'), saiH),
      sec('selection', L('En équipe nationale', 'مع المنتخب'), selH),
      sec('coequipiers', L('Ses coéquipiers', 'رفاقه'), matH),
      `<section>${shareH}<p class="jo-more"><a class="jo-lk" href="joueurs-esperance.html#tous">${L('← Tous les joueurs', 'كلّ اللاعبين →')}</a></p></section>`,
    ].join('');
    const cp = $('#jpCopy'); if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(url); cp.textContent = L('Lien copié', 'تمّ النسخ'); } catch (e) {} };
  }).catch(() => { $('#jpHead').innerHTML = `<p class="lead">${L('Chargement impossible.', 'تعذّر التحميل.')}</p>`; });
})();
