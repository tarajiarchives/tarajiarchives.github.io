/* Taraji Archives — afrique-records.html : toutes les sections pour le club choisi (et le club comparé).
   Appelé par afrique_terres.js : window.TAclubs(J, club1, club2). Données : terres.json (clé « d »). */
(() => {
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  const pc = x => Math.round(100 * x) + (AR ? '%' : ' %');
  const nk = x => AR ? String(x) : String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const sc = s => AR ? String(s).replace('-', ' – ') : s;
  const LAB = ['1-15', '16-30', '31-45', '46-60', '61-75', '76-90', '90+'];
  let J;
  const nom = c => (J.noms[c] || [c, c])[AR ? 1 : 0];
  const pn = p => AR ? (J.pays[p] || [0, p])[1] : p;
  const tr = t => (J.tours[t] || [t, t])[AR ? 1 : 0];
  const kpi = L_ => `<div class="afr-kpi">${L_.map(([v, f, a]) => `<div><b>${v}</b><span>${L(f, a)}</span></div>`).join('')}</div>`;
  const lst = (items, vide) => items.length ? `<ul class="afr-l">${items.join('')}</ul>` : `<p class="afr-hint">${vide}</p>`;

  const R = {
    terres(c) {
      const T = J.clubs[c] || {}, X = Object.values(T);
      const m = X.reduce((a, x) => a + x[0], 0), v = X.reduce((a, x) => a + x[1], 0);
      const maud = Object.entries(T).filter(([, x]) => x[1] === 0 && x[0] >= 2).sort((a, b) => b[1][0] - a[1][0]);
      const best = Object.entries(T).filter(([, x]) => x[1] > 0).sort((a, b) => b[1][1] - a[1][1] || a[1][0] - b[1][0]).slice(0, 3);
      return kpi([[m, 'matchs à l\'extérieur', 'مباراة خارج الديار'], [Object.keys(T).length, 'pays', 'دولة'], [pc(m ? v / m : 0), 'de victoires', 'نسبة الانتصارات'], [maud.length, 'pays sans victoire', 'دول بلا فوز']]) +
        `<p>${L('Où il gagne le plus : ', 'أين ينتصر أكثر: ')}${best.map(([p, x]) => `<b>${esc(pn(p))}</b> (${x[1]}/${x[0]})`).join(', ') || '–'}</p>` +
        `<p>${L('Jamais gagné (2 matchs minimum) : ', 'لم ينتصر أبدًا (مباراتان على الأقلّ): ')}${maud.map(([p, x]) => `${esc(pn(p))} (${x[0]})`).join(', ') || L('aucun', 'لا شيء')}</p>`;
    },
    km(c) {
      const K = J.d[c].km;
      if (!K) return `<p class="afr-hint">${L('Lieu du stade inconnu.', 'مكان الملعب غير معروف.')}</p>`;
      return kpi([[nk(K.tot), 'km aller-retour', 'كلم ذهابًا وإيابًا'], [(K.tot / 40075).toFixed(1).replace('.', AR ? '.' : ','), 'fois le tour de la Terre', 'مرّة دوران الأرض'], [K.n, 'déplacements', 'سفرة']]) +
        `<h4>${L('Les plus longs voyages', 'أبعد السفرات')}</h4><ol class="afr-l">${K.loin.map(([d, a, e]) => `<li><b>${nk(d)} km</b> ${esc(nom(a))}, ${sa(e)}</li>`).join('')}</ol>` +
        `<h4>${L('Les saisons les plus voyageuses', 'المواسم الأكثر سفرًا')}</h4><ol class="afr-l">${K.sais.map(([e, d]) => `<li><b>${nk(d)} km</b> ${L('saison', 'موسم')} ${sa(e)}</li>`).join('')}</ol>`;
    },
    dom(c) {
      const D = J.d[c].dom;
      let h = kpi([[D.m, 'matchs à domicile', 'مباراة على أرضه'], [D.v, 'victoires', 'انتصار'], [D.n, 'nuls', 'تعادل'], [D.d, 'défaites', 'هزيمة']]);
      if (D.ser) h += `<p>${L('Plus longue série sans défaite à domicile : ', 'أطول سلسلة دون هزيمة على أرضه: ')}<b>${D.ser[0]} ${L('matchs', 'مباراة')}</b> (${sa(D.ser[1])} → ${sa(D.ser[2])}), ${D.rang === 1 ? L('<b>record d\'Afrique</b>', '<b>رقم قياسي إفريقي</b>') : L(`${D.rang}<sup>e</sup> en Afrique`, `المرتبة ${sa(D.rang)} إفريقيًا`)}.</p>`;
      return h + `<p>${L('Série en cours : ', 'السلسلة الحالية: ')}<b>${D.cur}</b>.</p>`;
    },
    rem(c) {
      const D = J.d[c], ok = D.tab.filter(x => x[3]).length;
      return `<p>${L('Aller perdu, puis qualifié : ', 'خسر الذهاب ثم تأهّل: ')}<b>${D.rem.length} ${L('fois', 'مرّة')}</b></p>` +
        lst(D.rem.map(([e, t, a, al, re]) => `<li><b>${esc(nom(a))}</b> · ${sa(e)}, ${esc(tr(t))}<br><span class="afr-sc">${L('aller', 'الذهاب')} ${sc(al)}, ${L('puis retour', 'ثم الإياب')} ${sc(re)}</span></li>`), L('Aucune.', 'لا شيء.')) +
        `<h4>${L('Les tirs au but', 'ضربات الترجيح')}</h4><p>${L(`${ok} qualification${ok > 1 ? 's' : ''} sur ${D.tab.length}`, `${sa(ok)} تأهّل من ${sa(D.tab.length)}`)}</p>` +
        lst(D.tab.map(([e, t, a, o, s]) => `<li><span class="${o ? 'ok' : 'ko'}">${o ? '✔' : '✘'}</span> <b>${esc(nom(a))}</b> (${sc(s)}), ${sa(e)}, ${esc(tr(t))}</li>`), L('Aucune séance.', 'لا شيء.'));
    },
    adv(c) {
      const D = J.d[c];
      const tab = (Lx) => Lx.length ? `<div class="afr-tw"><table class="afr-t"><tr><th>${L('Adversaire', 'المنافس')}</th><th>${L('J', 'م')}</th><th>${L('V', 'ف')}</th><th>${L('N', 'ت')}</th><th>${L('D', 'هـ')}</th><th>${L('Buts', 'الأهداف')}</th></tr>` +
        Lx.map(x => `<tr><td>${esc(nom(x[0]))}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td><td>${x[4]}</td><td>${x[5]}-${x[6]}</td></tr>`).join('') + '</table></div>' : `<p class="afr-hint">${L('Aucun.', 'لا شيء.')}</p>`;
      return `<h4>${L('Victimes préférées', 'الضحايا المفضّلون')}</h4>${tab(D.vic)}<h4>${L('Bêtes noires', 'الخصوم العنيدون')}</h4>${tab(D.noi)}`;
    },
    min(c) {
      const M = J.d[c].min;
      if (!M.n) return `<p class="afr-hint">${L('Pas assez de matchs dont on connaît les minutes.', 'لا تتوفّر دقائق الأهداف.')}</p>`;
      const mx = Math.max(...M.t, ...M.tc, 1), bi = M.t.indexOf(Math.max(...M.t));
      return `<p>${L('Le quart d\'heure le plus prolifique : ', 'الربع ساعة الأكثر تهديفًا: ')}<b>${LAB[bi]}'</b> · ${L(`${M.n} matchs dont on connaît la minute de tous les buts`, `${sa(M.n)} مباراة نعرف فيها دقيقة كلّ الأهداف`)}</p>` +
        `<div class="afr-bars">${LAB.map((l, i) => `<div class="afr-br"><span class="afr-bl">${l}'</span><span class="afr-bb"><i class="p" style="width:${(100 * M.t[i] / mx).toFixed(1)}%"></i><b>${M.t[i]}</b></span><span class="afr-bb"><i class="c" style="width:${(100 * M.tc[i] / mx).toFixed(1)}%"></i><b>${M.tc[i]}</b></span></div>`).join('')}</div>` +
        `<h4>${L('Buts décisifs après la 85<sup>e</sup>', 'أهداف حاسمة بعد الدقيقة 85')} : ${M.tard.length}</h4>` +
        lst(M.tard.map(([e, a, s, mi, j, g]) => `<li><b>${esc(j)}</b> (${mi}${L('<sup>e</sup>', '')}) ${L('contre', 'ضدّ')} ${esc(nom(a))}, ${sa(e)} : ${g ? L('victoire', 'فوز') : L('nul', 'تعادل')} ${sc(s)}</li>`), L('Aucun.', 'لا شيء.')) +
        `<h4>${L('Matchs renversés (l\'adversaire marque d\'abord)', 'مباريات قلبها (سجّل المنافس أوّلًا)')} : ${M.renv.length}</h4>` +
        lst(M.renv.map(([e, a, s]) => `<li>${esc(nom(a))} (${sc(s)}), ${sa(e)}</li>`), L('Aucun.', 'لا شيء.'));
    },
    bour(c) {
      const B = J.d[c].min.bour;
      return B.length ? `<div class="afr-tw"><table class="afr-t"><tr><th>${L('Joueur', 'اللاعب')}</th><th>${L('Club', 'النادي')}</th><th>${L('Buts', 'أهداف')}</th><th>${L('Saisons', 'المواسم')}</th></tr>` +
        B.map(([j, cl, n, e]) => `<tr><td>${esc(j)}</td><td>${esc(nom(cl))}</td><td><b>${n}</b></td><td>${e.map(sa).join(', ')}</td></tr>`).join('') + '</table></div>' : `<p class="afr-hint">${L('Aucun.', 'لا شيء.')}</p>`;
    },
  };
  const BOX = { terres: '#cxTerres', km: '#cxKm', dom: '#cxDom', rem: '#cxRem', adv: '#cxAdv', min: '#cxMin', bour: '#cxBour' };
  window.TAclubs = (data, c1, c2) => {
    J = data;
    if (!J.d) return;
    const cs = [c1, c2].filter(c => c && J.d[c]);
    Object.entries(BOX).forEach(([k, sel]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.classList.toggle('two', cs.length > 1);
      el.innerHTML = cs.map(c => `<div class="afr-col">${cs.length > 1 ? `<h3 class="afr-cn">${esc(nom(c))}</h3>` : ''}${R[k](c)}</div>`).join('');
    });
  };
})();
