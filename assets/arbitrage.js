// « L'arbitrage en images » : graphiques, filtres, cartes et lecteur (données assets/data/arbitrage.json, build_arbitrage.py)
(() => {
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f, ROOT = window.TA_ROOT || '';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TY = {
    pen_refuse: ['Penalty non sifflé', 'ضربة جزاء لم تُحتسب'], pen_donne: ['Penalty imaginaire', 'ضربة جزاء غير مستحقّة'],
    rouge_oublie: ['Carton oublié', 'بطاقة لم تُرفع'], rouge_injuste: ['Rouge injuste', 'طرد ظالم'], but_annule: ['But annulé', 'هدف ملغى'],
    but_hj: ['But hors-jeu validé', 'هدف من تسلّل'], avantage: ['Avantage refusé', 'أفضلية لم تُترك'], autre: ['Autre décision', 'قرار آخر'],
    note: ['Pour mémoire', 'للتذكير'], temoin: ['Témoignage', 'شهادة']
  };
  const CL = {
    ca: ['Club Africain', 'النادي الإفريقي'], ess: ['Étoile du Sahel', 'النجم الساحلي'], css: ['CS Sfaxien', 'النادي الصفاقسي'],
    usmo: ['US Monastir', 'الاتحاد المنستيري'], esm: ['ES Métlaoui', 'مستقبل المتلوي'], usbg: ['US Ben Guerdane', 'اتحاد بن قردان'],
    esz: ['ES Zarzis', 'الترجي الجرجيسي'], eshs: ['ES Hammam-Sousse', 'النجم الرياضي بحمام سوسة'], cshl: ['CS Hammam-Lif', 'النادي الرياضي بحمام الأنف'],
    cab: ['CA Bizertin', 'النادي البنزرتي'], '': ['Autres', 'أخرى']
  };
  const nm = k => (CL[k] || CL[''])[AR ? 1 : 0], ty = k => TY[k][AR ? 1 : 0];
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const lg = c => c ? `<img src="${ROOT}assets/logos/${c}.png" alt="" width="34" height="34" loading="lazy">` : '<i class="nolg">?</i>';
  let YT = '';
  const modal = (t, titre) => {
    let m = $('arbM');
    if (!m) {
      m = document.createElement('div'); m.id = 'arbM'; m.className = 'arb-m'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      document.body.appendChild(m);
      m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) close(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    }
    m.innerHTML = `<div class="box"><button type="button" class="x" aria-label="${L('Fermer', 'إغلاق')}">✕</button>
      <div class="fr"><iframe src="https://www.youtube-nocookie.com/embed/${YT}?start=${t}&autoplay=1&rel=0" title="${esc(titre)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
      <p>${esc(titre)}</p></div>`;
    m.classList.add('on'); document.body.style.overflow = 'hidden';
  };
  const close = () => { const m = $('arbM'); if (m) { m.classList.remove('on'); m.innerHTML = ''; document.body.style.overflow = ''; } };

  fetch(ROOT + 'assets/data/arbitrage.json').then(r => r.json()).then(J => {
    YT = J.yt; const A = J.a;
    const P = $('arbPlay');
    if (P) P.onclick = () => { P.outerHTML = `<div class="arb-fr"><iframe src="https://www.youtube-nocookie.com/embed/${YT}?autoplay=1&rel=0" title="${L("L'arbitrage en images", 'التحكيم بالصورة')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`; };
    const C = A.filter(a => a.sens === 'contre'), Pr = A.filter(a => a.sens === 'pour');
    // --- graphiques ---
    const bars = (titre, rows, cls) => {
      const mx = Math.max(...rows.map(r => r[1]));
      return `<figure class="arb-bars ${cls}"><figcaption>${titre}</figcaption>${rows.map(r =>
        `<div class="b"><span class="l">${r[2] || ''}${esc(r[0])}</span><span class="t"><i style="width:${(100 * r[1] / mx).toFixed(1)}%"></i></span><b>${r[1]}</b></div>`).join('')}</figure>`;
    };
    const cnt = (xs, f) => { const m = new Map(); xs.forEach(x => m.set(f(x), (m.get(f(x)) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
    $('arbTypes').innerHTML = bars(L("Les erreurs contre l'Espérance, par type", 'الأخطاء ضدّ الترجي، حسب النوع'), cnt(C, a => a.type).map(([k, n]) => [ty(k), n]), 'red');
    const adv = cnt(C, a => ['ca', 'ess', 'css'].includes(a.opp) ? a.opp : 'x');
    $('arbAdv').innerHTML = bars(L('Contre qui ?', 'أمام من؟'), adv.map(([k, n]) => [k === 'x' ? L('Les autres clubs', 'بقيّة الأندية') : nm(k), n, k === 'x' ? '' : lg(CL[k] ? { ca: 'club-africain', ess: 'etoile-sahel', css: 'cs-sfaxien' }[k] : '')]), 'red adv')
      + bars(L('Les décisions en faveur des rivaux', 'القرارات لصالح المنافسين'), cnt(Pr, a => a.opp).map(([k, n]) => [nm(k), n]), 'gold');
    // --- filtres ---
    const st = { s: 'tout', t: '', o: '' };
    const hs = new URLSearchParams(location.search);
    if (hs.get('s')) st.s = hs.get('s'); if (hs.get('t')) st.t = hs.get('t'); if (hs.get('o')) st.o = hs.get('o');
    const F = $('arbF');
    const chip = (g, v, lab, n) => `<button type="button" class="ch${st[g] === v ? ' on' : ''}" data-g="${g}" data-v="${v}">${lab}${n != null ? ` <small>${n}</small>` : ''}</button>`;
    const drawF = () => {
      const base = A.filter(a => a.sens === 'contre' || a.sens === 'pour');
      F.innerHTML = `<div class="row">${chip('s', 'tout', L('Tout', 'الكلّ'), base.length)}${chip('s', 'contre', L("Contre l'Espérance", 'ضدّ الترجي'), C.length)}${chip('s', 'pour', L('En faveur des rivaux', 'لصالح المنافسين'), Pr.length)}</div>
        <div class="row">${chip('t', '', L('Tous les types', 'كلّ الأنواع'))}${cnt(base, a => a.type).map(([k, n]) => chip('t', k, ty(k), n)).join('')}</div>
        <div class="row">${chip('o', '', L('Tous les clubs', 'كلّ الأندية'))}${cnt(base, a => a.opp).filter(([k]) => k).map(([k, n]) => chip('o', k, nm(k), n)).join('')}</div>`;
    };
    F.addEventListener('click', e => {
      const b = e.target.closest('.ch'); if (!b) return;
      st[b.dataset.g] = b.dataset.v; drawF(); drawG();
      const q = new URLSearchParams(); if (st.s !== 'tout') q.set('s', st.s); if (st.t) q.set('t', st.t); if (st.o) q.set('o', st.o);
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + '#actions');
    });
    // --- cartes ---
    const G = $('arbG');
    const card = a => {
      const pour = a.sens === 'pour', note = a.sens === 'note';
      const num = note ? L('Pour mémoire', 'للتذكير') : pour ? L('Décision n° ', 'قرار رقم ') + a.n : L('Erreur n° ', 'خطأ رقم ') + a.n;
      const lab = AR ? a.lab_ar : a.lab_fr, cap = AR ? a.cap_ar : a.cap_fr;
      const vs = pour ? `<span class="vs1">${lg(a.lg)}<em>${L('Bénéficiaire :', 'المستفيد:')} ${esc(nm(a.opp))}</em></span>`
        : `<span class="vs2">${lg('esperance-tunis')}<i>×</i>${lg(a.lg)}</span>`;
      return `<article class="ac ${a.sens}" id="${a.id}">
        <button type="button" class="im" data-t="${a.yt}" data-c="${esc(cap)}" aria-label="${L("Voir l'action", 'شاهد الحالة')} : ${esc(cap)}">
          <img src="${ROOT}img/arbitrage/${a.img}" alt="" loading="lazy"><span class="pl" aria-hidden="true">▶</span>
          <span class="num">${num}</span><span class="tm">${mmss(a.yt)}</span></button>
        <div class="tx"><p class="ty t-${a.type}">${ty(a.type)}</p><p class="cp">${esc(cap)}</p>
        <p class="mt">${vs}${pour && lab === nm(a.opp) ? '' : '<span class="lb">' + esc(lab)}${a.saison && !lab.includes(a.saison.slice(0, 4)) ? ' · <span dir="ltr">' + a.saison + '</span>' : ''}${pour && lab === nm(a.opp) ? '' : '</span>'}</p></div></article>`;
    };
    const drawG = () => {
      const xs = A.filter(a => a.sens !== 'temoin' && (st.s === 'tout' || a.sens === st.s || (a.sens === 'note' && st.s === 'contre')) && (!st.t || a.type === st.t) && (!st.o || a.opp === st.o));
      const nc = xs.filter(a => a.sens === 'contre').length, np = xs.filter(a => a.sens === 'pour').length;
      const t1 = AR ? `<b>${nc}</b> خطأً ضدّ الترجي` : `<b>${nc}</b> erreur${nc > 1 ? 's' : ''} contre l'Espérance`;
      const t2 = AR ? `<b class="g">${np}</b> قرارًا لصالح المنافسين` : `<b class="g">${np}</b> décision${np > 1 ? 's' : ''} en faveur des rivaux`;
      $('arbN').innerHTML = [nc ? t1 : '', np ? t2 : ''].filter(Boolean).join(' · ');
      G.innerHTML = xs.map(card).join('') || `<p class="arb-0">${L('Aucune action pour ce choix.', 'لا توجد حالة لهذا الاختيار.')}</p>`;
    };
    G.addEventListener('click', e => { const b = e.target.closest('.im'); if (b) modal(+b.dataset.t, b.dataset.c); });
    document.querySelectorAll('.arb-temoin .im').forEach(x => x.addEventListener('click', e => {
      const b = A.find(a => a.sens === 'temoin'); if (!b) return; e.preventDefault(); modal(b.yt, AR ? b.cap_ar : b.cap_fr);
    }));
    drawF(); drawG();
    const SB = $('arbSend');
    if (SB) SB.onclick = () => {
      const box = $('arbSendF'); SB.hidden = true;
      box.innerHTML = `<iframe data-tally-src="${SB.dataset.src}${AR ? '&lang=ar' : ''}" loading="lazy" width="100%" height="900" frameborder="0" title="${L('Signaler une erreur d\'arbitrage', 'أرسل خطأً تحكيميًا')}"></iframe>`;
      const sc = document.createElement('script'); sc.src = 'https://tally.so/widgets/embed.js'; sc.async = true;
      sc.onload = () => window.Tally && Tally.loadEmbeds(); document.body.appendChild(sc);
      window.addEventListener('message', e => {
        if (!/tally\.so$/.test((e.origin || '').replace(/^https?:\/\//, ''))) return;
        let x = e.data; try { if (typeof x === 'string') x = JSON.parse(x); } catch (_) { return; }
        if (x && x.event === 'Tally.FormSubmitted') box.innerHTML = `<p class="arb-merci">${L('Merci ! Votre envoi est bien arrivé. Nous le vérifions avant de le publier ici.', 'شكرًا! وصلنا إرسالك. سنتحقّق منه قبل نشره هنا.')}</p>`;
      });
    };
    if (location.hash && /^#a\d+$/.test(location.hash)) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  });
})();
