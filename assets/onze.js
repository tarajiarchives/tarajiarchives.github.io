// Mon onze de légende (mon-onze.html) : composer un onze de légendes de l'Espérance et le lancer en Ligue des champions.
// Données : assets/data/onze.json (livre/build_onze.py). Français et arabe (window.TA_LANG).
(function () {
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  const mr = k => k == 1 ? 'مرّة واحدة' : k == 2 ? 'مرّتين' : k <= 10 ? k + ' مرّات' : k + ' مرّة';
  const saH = x => AR ? '<bdi dir="ltr">' + x + '</bdi>' : x;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const smooth = el => el.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
  fetch((window.TA_ROOT || '') + 'assets/data/onze.json', { cache: 'no-cache' }).then(r => r.json()).then(go);

  function go(D) {
    const LG = D.L, ADV = D.adv, byId = Object.fromEntries(LG.map(p => [p.id, p]));
    const LAB = { G: L('Gardien', 'حارس مرمى'), AG: L('Arrière gauche', 'ظهير أيسر'), AD: L('Arrière droit', 'ظهير أيمن'), DC: L('Défenseur central', 'قلب دفاع'), MDF: L('Milieu défensif', 'وسط ميدان دفاعي'), MO: L('Milieu offensif', 'وسط ميدان هجومي'), AIL: L('Ailier', 'جناح'), ATT: L('Attaquant', 'مهاجم') };
    const PLU = { G: L('Gardiens', 'حرّاس المرمى'), AG: L('Arrières gauches', 'الظهيرون الأيسرون'), AD: L('Arrières droits', 'الظهيرون الأيمنون'), DC: L('Défenseurs centraux', 'قلوب الدفاع'), MDF: L('Milieux défensifs', 'لاعبو الوسط الدفاعيون'), MO: L('Milieux offensifs', 'لاعبو الوسط الهجوميون'), AIL: L('Ailiers', 'الأجنحة'), ATT: L('Attaquants', 'المهاجمون') };
    const AB = { G: L('G', 'ح'), AG: L('AG', 'ظ.أ'), AD: L('AD', 'ظ.م'), DC: L('DC', 'ق.د'), MDF: L('MDF', 'و.د'), MO: L('MO', 'و.هـ'), AIL: L('AIL', 'جناح'), ATT: L('ATT', 'مهاجم') };
    const F = {
      '4-3-3': [[50, 90, ['G'], 'g'], [14, 70, ['AG'], 'd'], [37, 74, ['DC'], 'd'], [63, 74, ['DC'], 'd'], [86, 70, ['AD'], 'd'], [50, 57, ['MDF'], 'm'], [28, 46, ['MO', 'MDF'], 'm'], [72, 46, ['MO', 'MDF'], 'm'], [17, 22, ['AIL'], 'a'], [50, 15, ['ATT'], 'a'], [83, 22, ['AIL'], 'a']],
      '4-4-2': [[50, 90, ['G'], 'g'], [14, 70, ['AG'], 'd'], [37, 74, ['DC'], 'd'], [63, 74, ['DC'], 'd'], [86, 70, ['AD'], 'd'], [14, 44, ['AIL'], 'm'], [38, 52, ['MDF'], 'm'], [62, 52, ['MO', 'MDF'], 'm'], [86, 44, ['AIL'], 'm'], [37, 18, ['ATT'], 'a'], [63, 18, ['ATT'], 'a']],
      '4-2-3-1': [[50, 90, ['G'], 'g'], [14, 70, ['AG'], 'd'], [37, 74, ['DC'], 'd'], [63, 74, ['DC'], 'd'], [86, 70, ['AD'], 'd'], [36, 57, ['MDF'], 'm'], [64, 57, ['MDF'], 'm'], [16, 33, ['AIL'], 'a'], [50, 38, ['MO'], 'm'], [84, 33, ['AIL'], 'a'], [50, 15, ['ATT'], 'a']],
      '3-5-2': [[50, 90, ['G'], 'g'], [27, 74, ['DC'], 'd'], [50, 77, ['DC'], 'd'], [73, 74, ['DC'], 'd'], [11, 48, ['AG'], 'd'], [50, 57, ['MDF'], 'm'], [32, 44, ['MO', 'MDF'], 'm'], [68, 44, ['MO', 'MDF'], 'm'], [89, 48, ['AD'], 'd'], [37, 18, ['ATT'], 'a'], [63, 18, ['ATT'], 'a']]
    };
    const BUDGET = 900, ME = L('Espérance', 'الترجي');
    const U0 = new URLSearchParams(location.search);
    let boost = 0, mode = 'libre', form = '4-3-3', xi = Array(11).fill(null), comp = 'caf', cur = -1, era = 'tout', budget = false, rnd = Math.random, draftPos = 0, finale = null;
    const NC = { caf: L("Ligue des champions d'Afrique", 'رابطة أبطال إفريقيا'), uefa: L("Ligue des champions d'Europe", 'رابطة أبطال أوروبا') };

    // ---------- noms ----------
    const nomP = p => AR && p.a ? p.a : p.n;
    function ini(p) {
      const w = p.n.replace(/«[^»]*»/g, '').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(x => x.length > 1);
      return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase();
    }
    function court0(n) { const m = n.match(/«\s*([^»]+?)\s*»/); if (m) return m[1]; const w = n.split(' '); return w.length > 2 && /^(Ben|El|Bel)$/i.test(w[w.length - 2]) ? w.slice(-2).join(' ') : w[w.length - 1]; }
    function court0a(a) { const m = a.match(/«\s*([^»]+?)\s*»/); if (m) return m[1]; const w = a.replace(/\(.*?\)/g, '').trim().split(' '); return w.length > 2 && /^(بن|بلحاج|بن)$/.test(w[w.length - 2]) ? w.slice(-2).join(' ') : w[w.length - 1]; }
    const CNT = {}; LG.forEach(p => { const c = court0(p.n); CNT[c] = (CNT[c] || 0) + 1; });
    function court(p) {
      if (AR && p.a) { const c = court0a(p.a); return CNT[court0(p.n)] > 1 && !/«/.test(p.a) ? p.a.replace(/\s*«.*?»/, '') : c; }
      const c = court0(p.n); return CNT[c] > 1 && !/«/.test(p.n) ? p.n.trim()[0] + '. ' + c : c;
    }
    const cn = o => AR && o.a ? o.a : o.n;
    function base(p, acc) { let b = 0; for (const a of acc) if (p.pos[a] != null) b = Math.max(b, p.pos[a]); return b || Math.max(...Object.values(p.pos)) - 8; }
    function debut(p) { const m = (p.p || '').match(/(19|20)\d\d/); return m ? +m[0] : 2000; }
    function per(p) { if (p.per) return saH(p.per); let s = p.p || ''; if (AR) s = s.replace(/^depuis /, 'منذ ').replace(/^champion /, 'بطل ').replace(/années /, 'سنوات ').replace(/^fin des /, 'أواخر ').replace(/^jusqu'en /, 'حتّى ').replace(/ et /, ' و'); return saH(s); }
    function seed(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

    // ---------- liens entre coéquipiers ----------
    const LK = {}; D.liens.forEach(([a, b, t, s, n]) => { (LK[a] = LK[a] || {})[b] = [t, s, n]; (LK[b] = LK[b] || {})[a] = [t, s, n]; });
    function liensXI() { const r = []; for (let i = 0; i < 11; i++) for (let j = i + 1; j < 11; j++) { const a = xi[i], b = xi[j]; if (a && b && LK[a] && LK[a][b]) r.push([i, j, LK[a][b]]); } return r; }
    function bonus(i, ls) { const k = ls.filter(l => l[0] == i || l[1] == i).length; return k >= 3 ? 2 : k >= 1 ? 1 : 0; }
    function noteXI(i, ls) { return base(byId[xi[i]], F[form][i][2]) + bonus(i, ls); }
    function phrase(l) {
      return l[0] == 'c' ? L(`champions ensemble en ${l[1]}${l[2] > 1 ? ` et ${l[2] - 1} autre${l[2] > 2 ? 's' : ''} fois` : ''}`, `بطلان معًا في ${saH(l[1])}${l[2] > 1 ? (l[2] == 2 ? ' ومرّة أخرى' : ` و${mr(l[2] - 1)} أخرى`) : ''}`)
        : L(`ensemble en ${l[1]}`, `معًا في ${saH(l[1])}`);
    }
    // ---------- page ----------
    const R = $('onze');
    R.querySelector('.on-forms') || null;
    // garder le onze dans l'adresse : changer de langue (lien FR/AR) ou recharger ne perd plus rien
    function garde() {
      try {
        const q = xi.some(Boolean) ? '?f=' + form + '&xi=' + xi.map(x => x || '').join(',') : '';
        history.replaceState(null, '', location.pathname + q + location.hash);
        document.querySelectorAll('a.lang-sw').forEach(a => { a.href = a.getAttribute('href').split('?')[0] + q; });
      } catch (e) { }
    }
    function render() {
      garde();
      $('onForms').innerHTML = Object.keys(F).map(f => `<button class="${f == form ? 'on' : ''}" data-f="${f}" dir="ltr">${f}</button>`).join('') + (mode == 'libre' ? `<label class="on-sw"><input type="checkbox" id="onBt" ${budget ? 'checked' : ''}> ${L('Budget', 'الميزانية')} ${BUDGET}</label>` : '');
      const bt = $('onBt'); if (bt) bt.onchange = () => { budget = bt.checked; render(); };
      const pit = $('onPitch'); pit.querySelectorAll('.on-slot').forEach(e => e.remove());
      const ls = liensXI();
      F[form].forEach((s, i) => {
        const p = xi[i] && byId[xi[i]], b = document.createElement('button');
        b.className = 'on-slot' + (p ? '' : ' empty'); b.style.left = s[0] + '%'; b.style.top = s[1] + '%'; b.style.right = 'auto'; b.style.transform = 'translate(-50%,-50%)';
        const bn = p ? bonus(i, ls) : 0;
        b.innerHTML = p ? `<div class="on-disc">${ini(p)}</div><span class="nm">${esc(court(p))}</span><span class="nt">${base(p, s[2])}${bn ? `<i>+${bn}</i>` : ''}</span>`
          : `<div class="on-disc">+</div><span class="nm ps">${s[2].map(a => AB[a]).join('/')}</span>`;
        b.setAttribute('aria-label', p ? nomP(p) : s[2].map(a => LAB[a]).join(' / '));
        b.onclick = () => { if (mode == 'draft') return; p ? carte(p.id, i) : openPick(i); };
        pit.appendChild(b);
      });
      $('onLk').innerHTML = ls.map(([i, j, l]) => { const a = F[form][i], b = F[form][j]; return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${l[0] == 'c' ? '#E5AE0B' : '#ffffff'}" stroke-opacity=".6" vector-effect="non-scaling-stroke" style="stroke-width:${l[0] == 'c' ? 3 : 2}px"/>`; }).join('');
      stats(ls);
    }
    function stats(ls) {
      const S = F[form]; let t = [], l = { d: [], m: [], a: [], g: [] }, cost = 0;
      S.forEach((s, i) => { const p = xi[i] && byId[xi[i]]; if (p) { const n = noteXI(i, ls); t.push(n); l[s[3]].push(n); cost += base(p, s[2]); } });
      const av = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : '–';
      $('onG').textContent = av(t); $('onD').textContent = av(l.d.concat(l.g)); $('onM').textContent = av(l.m); $('onA').textContent = av(l.a);
      const nc = ls.filter(x => x[2][0] == 'c').length;
      $('onChem').innerHTML = xi.some(Boolean)
        ? L(`Liens entre coéquipiers : <b>${ls.length}</b>${nc ? ` (dont <b>${nc}</b> champions ensemble)` : ''}. Un joueur lié gagne +1, trois liens ou plus : +2. Touche un joueur pour voir sa carte.`,
          `روابط بين الزملاء: <b>${ls.length}</b>${nc ? ` (منها <b>${nc}</b> بين لاعبين توّجوا معًا)` : ''}. يربح اللاعب المرتبط +1، وثلاث روابط أو أكثر: +2. المس لاعبًا لترى بطاقته.`)
        : L('Touche une case pour choisir un joueur. Les joueurs qui ont joué ensemble se relient et gagnent un bonus.', 'المس خانة لتختار لاعبًا. اللاعبون الذين لعبوا معًا يرتبطون ويربحون مكافأة.');
      const B = $('onBud'); B.hidden = !(budget && mode == 'libre');
      if (!B.hidden) { B.textContent = L(`Budget : ${cost} / ${BUDGET} (chaque joueur coûte sa note)`, `الميزانية: ${cost} / ${BUDGET} (كلّ لاعب يكلّف علامته)`); B.className = 'on-bud' + (cost > BUDGET ? ' ko' : ''); }
      const full = xi.every(Boolean), ok = full && !(budget && mode == 'libre' && cost > BUDGET) && (mode != 'defi' || defiOK());
      const pl = $('onPlay'); pl.disabled = !ok;
      pl.textContent = ok ? (mode == 'histoire' ? L('▶ Jouer la finale', '▶ العب النهائي') : L('▶ Lancer la compétition', '▶ انطلاق المسابقة'))
        : !full ? L('Complète ton onze pour jouer', 'أكمل تشكيلتك لتلعب') : mode == 'defi' ? L('Ton onze ne respecte pas le défi', 'تشكيلتك لا تحترم التحدّي') : L('Budget dépassé', 'تجاوزت الميزانية');
      if (mode == 'defi') defiTxt();
    }

    // ---------- choix d'un joueur ----------
    const ERAS = [['tout', L('Toutes les époques', 'كلّ الحقب')], ['a56', L('avant 1956', 'قبل 1956')], ['56', saH('1956-1979')], ['80', saH('1980-1999')], ['00', L('depuis 2000', 'منذ 2000')]];
    function openPick(i) {
      cur = i; const s = F[form][i]; $('onDt').textContent = s[2].map(a => LAB[a]).join(L(' ou ', ' أو ')); $('onQ').value = ''; era = 'tout';
      $('onEras').innerHTML = ERAS.map(([k, t]) => `<button data-e="${k}" class="${k == era ? 'on' : ''}">${t}</button>`).join('');
      lst(); $('onDlg').showModal();
    }
    function inEra(p) { const d = debut(p); return era == 'tout' || (era == 'a56' && d < 1956) || (era == '56' && d >= 1956 && d < 1980) || (era == '80' && d >= 1980 && d < 2000) || (era == '00' && d >= 2000); }
    function lst() {
      const s = F[form][cur], qq = $('onQ').value.trim().toLowerCase();
      const c = LG.filter(p => s[2].some(a => p.pos[a] != null) && inEra(p) && (!qq || p.n.toLowerCase().includes(qq) || (p.a || '').includes(qq))).sort((a, b) => base(b, s[2]) - base(a, s[2]));
      $('onList').innerHTML = c.map(p => {
        const u = xi.includes(p.id) && xi[cur] != p.id;
        return `<div class="on-row${u ? ' used' : ''}" data-id="${p.id}"><div class="on-disc">${ini(p)}</div><div><div class="n">${esc(nomP(p))}</div><div class="p">${per(p)}${u ? L(' · déjà dans ton onze', ' · موجود في تشكيلتك') : ''}</div></div><div class="nt">${base(p, s[2])}</div><button class="on-inf" data-i="${p.id}" aria-label="${esc(L('Carte de ', 'بطاقة ') + nomP(p))}">i</button></div>`;
      }).join('') || `<p>${L('Aucun joueur.', 'لا يوجد لاعب.')}</p>`;
    }
    $('onList').onclick = e => {
      const inf = e.target.closest('.on-inf'); if (inf) { carte(inf.dataset.i); return; }
      const r = e.target.closest('.on-row'); if (!r || r.classList.contains('used')) return;
      xi[cur] = r.dataset.id; $('onDlg').close(); vu(r.dataset.id); reset(); render();
    };
    $('onEras').onclick = e => { const b = e.target.closest('button'); if (!b) return; era = b.dataset.e; $('onEras').querySelectorAll('button').forEach(x => x.classList.toggle('on', x == b)); lst(); };
    $('onQ').oninput = lst; $('onDx').onclick = () => $('onDlg').close(); $('onCx').onclick = () => $('onCard').close();

    // ---------- carte du joueur ----------
    function carte(id, slot) {
      const p = byId[id];
      const pos = Object.entries(p.pos).map(([k, v]) => `<span>${LAB[k]}<b>${v}</b></span>`).join('');
      const tit = p.tit && p.tit.length ? `<p class="tit">${L('Champion de Tunisie', 'بطل تونس')} : <b>${p.per ? '' : L('au moins ', 'على الأقلّ ')}${AR ? mr(p.tit.length) : p.tit.length + ' fois'}</b> (${p.tit.map(saH).join(L(', ', '، '))})</p>` : '';
      const st = p.m ? `<p class="tit">${L(`Depuis 2011-12 : <b>${p.m} matchs</b> et <b>${p.b} buts</b> avec l'Espérance (toutes compétitions).`, `منذ ${saH('2011-12')}: <b>${p.m} مباراة</b> و<b>${p.b} هدفًا</b> مع الترجي (كلّ المسابقات).`)}</p>` : '';
      const mates = xi.filter(x => x && x != id && LK[id] && LK[id][x]).map(x => `<b>${esc(court(byId[x]))}</b> : ${phrase(LK[id][x])}`);
      const mt = mates.length ? `<div class="mates">${L('Dans ton onze, lié à', 'في تشكيلتك، مرتبط بـ')} :<br>${mates.join('<br>')}</div>` : '';
      const pl = (p.pal || []).filter(x => x[0] != 'Championnat de Tunisie').map(x => `<p class="tit">${esc(AR ? x[1] : x[0])} : <b>${AR ? mr(x[2].length) : x[2].length + " fois"}</b> (${x[2].map(saH).join(L(', ', '، '))})</p>`).join('');
      const fiche = p.f ? `<p><a href="encyclopedie.html#${p.id}">${L("Lire sa fiche dans l'Encyclopédie →", 'اقرأ بطاقته في الموسوعة ←')}</a></p>` : '';
      $('onPc').innerHTML = `<div class="top"><div class="on-disc">${ini(p)}</div><div><h4>${esc(nomP(p))}</h4>${AR ? `<div class="ar" dir="ltr">${esc(p.n)}</div>` : `<div class="ar" lang="ar" dir="rtl">${esc(p.a || '')}</div>`}<div class="on-mtt">${per(p)}</div></div></div><div class="tags">${pos}</div>${tit}${pl}${st}${mt}${fiche}${slot != null && mode != 'draft' ? `<button class="on-btn" id="onChg">${L('Changer ce joueur', 'غيّر هذا اللاعب')}</button>` : ''}`;
      const ch = $('onChg'); if (ch) ch.onclick = () => { $('onCard').close(); openPick(slot); };
      vu(id); $('onCard').showModal();
    }

    // ---------- album ----------
    let ALB = new Set(); try { ALB = new Set(JSON.parse(localStorage.getItem('onze_album') || '[]')); } catch (e) { }
    function vu(id) { if (ALB.has(id)) return; ALB.add(id); try { localStorage.setItem('onze_album', JSON.stringify([...ALB])); } catch (e) { } }
    function album() {
      const n = LG.filter(p => ALB.has(p.id)).length; let tr = 0; try { tr = +localStorage.getItem('onze_trophees') || 0; } catch (e) { }
      $('onAlbum').innerHTML = `<div class="on-card"><h2>${L('Ton album des légendes', 'ألبوم أساطيرك')}</h2><p>${L(`<b>${n} / ${LG.length}</b> légendes découvertes · <b>${tr}</b> trophée${tr > 1 ? 's' : ''} gagné${tr > 1 ? 's' : ''}`, `<b>${n} / ${LG.length}</b> أسطورة مكتشفة · <b>${tr}</b> لقبًا`)}</p><div class="on-bar"><i style="width:${Math.round(100 * n / LG.length)}%"></i></div>
      <p class="on-note">${L("Une légende se découvre quand tu la mets dans ton onze ou que tu ouvres sa carte. L'album reste dans ce navigateur.", 'تكتشف الأسطورة حين تضعها في تشكيلتك أو تفتح بطاقتها. يبقى الألبوم في هذا المتصفّح.')}</p>
      ${['G', 'AG', 'AD', 'DC', 'MDF', 'MO', 'AIL', 'ATT'].map(k => `<h2 style="margin-top:16px">${PLU[k]}</h2><div class="on-alb">${LG.filter(p => Object.keys(p.pos)[0] == k).sort((a, b) => debut(a) - debut(b)).map(p => ALB.has(p.id) ? `<button data-id="${p.id}"><div class="on-disc">${ini(p)}</div><div class="n">${esc(court(p))}</div></button>` : `<button class="off" disabled><div class="on-disc">?</div><div class="n">${per(p)}</div></button>`).join('')}</div>`).join('')}</div>`;
    }
    $('onAlbum').onclick = e => { const b = e.target.closest('button[data-id]'); if (b) carte(b.dataset.id); };

    // ---------- remplir ----------
    function fill(best) {
      const used = new Set(); let left = BUDGET;
      xi = F[form].map((s, k) => {
        let c = LG.filter(p => !used.has(p.id) && s[2].some(a => p.pos[a] != null) && (mode != 'defi' || defiCand(p)));
        if (budget && mode == 'libre' && !best) { const reste = 10 - k; c = c.filter(p => left - base(p, s[2]) >= reste * 72); }
        c.sort((a, b) => base(b, s[2]) - base(a, s[2]));
        const p = best ? c[0] : c[Math.floor(Math.random() * c.length)]; if (!p) return null; used.add(p.id); left -= base(p, s[2]); return p.id;
      });
      xi.forEach(id => id && vu(id)); reset(); render();
    }
    $('onAuto').onclick = () => fill(false); $('onBest').onclick = () => fill(true); $('onClear').onclick = () => { xi = Array(11).fill(null); reset(); render(); };
    $('onForms').onclick = e => { const b = e.target.closest('button[data-f]'); if (!b) return; form = b.dataset.f; xi = Array(11).fill(null); reset(); if (mode == 'draft') draftStart(); else render(); };
    $('onComp').onclick = e => { const b = e.target.closest('button'); if (!b) return; comp = b.dataset.c; $('onComp').querySelectorAll('button').forEach(x => x.classList.toggle('on', x == b)); reset(); };
    function reset() { $('onRes').innerHTML = ''; $('onShare').hidden = true; $('onPrev').hidden = true; $('onMsg').textContent = ''; }
    $('onCafS').textContent = L(`saison ${ADV.caf.saison}, phase de groupes`, `موسم ${sa(ADV.caf.saison.replace('–', '-'))}، دور المجموعات`);
    $('onUefaS').textContent = L(`saison ${ADV.uefa.saison}, phase de ligue`, `موسم ${sa(ADV.uefa.saison.replace('–', '-'))}، مرحلة الدوري`);

    // ---------- draft ----------
    function draftStart() { xi = Array(11).fill(null); draftPos = 0; rnd = Math.random; render(); draftStep(); }
    function draftStep() {
      const Rr = $('onRes'); Rr.innerHTML = '';
      if (draftPos >= 11) { render(); $('onMsg').textContent = L('Ton onze du draft est prêt.', 'تشكيلتك جاهزة.'); return; }
      const s = F[form][draftPos], c = LG.filter(p => !xi.includes(p.id) && s[2].some(a => p.pos[a] != null)).sort(() => Math.random() - .5).slice(0, 3);
      Rr.innerHTML = `<div class="on-tour">${L('Draft', 'القرعة')} · ${draftPos + 1} / 11 · ${s[2].map(a => LAB[a]).join(L(' ou ', ' أو '))}</div><p class="on-note">${L('Choisis un joueur parmi trois.', 'اختر لاعبًا من ثلاثة.')}</p><div class="on-draft">${c.map(p => `<button data-id="${p.id}"><div class="on-disc">${ini(p)}</div><div class="n">${esc(nomP(p))}</div><div class="p">${per(p)}</div><div class="nt">${base(p, s[2])}</div></button>`).join('')}</div>`;
      Rr.querySelector('.on-draft').onclick = e => { const b = e.target.closest('button'); if (!b) return; xi[draftPos++] = b.dataset.id; vu(b.dataset.id); render(); draftStep(); };
    }

    // ---------- défi du jour ----------
    const AUJ = new Date(), JOUR = `${AUJ.getFullYear()}-${String(AUJ.getMonth() + 1).padStart(2, '0')}-${String(AUJ.getDate()).padStart(2, '0')}`, JFR = JOUR.split('-').reverse().join('/');
    const DEFIS = [
      { t: L('Que des joueurs ayant débuté avant 1990', 'لاعبون بدؤوا قبل 1990 فقط'), c: p => debut(p) < 1990 },
      { t: L('Que des joueurs ayant débuté depuis 1990', 'لاعبون بدؤوا منذ 1990 فقط'), c: p => debut(p) >= 1990 },
      { t: L('Aucun joueur noté plus de 88', 'لا لاعب علامته فوق 88'), c: p => Math.max(...Object.values(p.pos)) <= 88 },
      { t: L('Au moins 5 joueurs ayant débuté avant 1980', '5 لاعبين على الأقلّ بدؤوا قبل 1980'), x: () => xi.filter(id => id && debut(byId[id]) < 1980).length >= 5 },
      { t: L('Au moins 8 liens entre coéquipiers', '8 روابط على الأقلّ بين الزملاء'), x: () => liensXI().length >= 8 },
      { t: L('Pas plus de 3 joueurs de la même décennie', 'لا أكثر من 3 لاعبين من العشرية نفسها'), x: () => { const c = {}; return xi.filter(Boolean).every(id => { const d = Math.floor(debut(byId[id]) / 10); return (c[d] = (c[d] || 0) + 1) <= 3; }); } },
      { t: L('Note générale de 85 au maximum', 'علامة عامّة لا تتجاوز 85'), x: () => +$('onG').textContent <= 85 }];
    const dR = seed('defi' + JOUR), DEF = DEFIS[Math.floor(dR() * DEFIS.length)], DCOMP = dR() < .5 ? 'caf' : 'uefa';
    const defiCand = p => !DEF.c || DEF.c(p);
    const defiOK = () => xi.every(id => id && defiCand(byId[id])) && (!DEF.x || DEF.x());
    function defiTxt() { const o = defiOK() && xi.every(Boolean); $('onMsg').textContent = L(`Défi du ${JFR} : ${DEF.t}. ${o ? '✓ Ton onze respecte le défi.' : 'Ton onze ne respecte pas encore le défi.'}`, `تحدّي ${sa(JFR)}: ${DEF.t}. ${o ? '✓ تشكيلتك تحترم التحدّي.' : 'تشكيلتك لا تحترم التحدّي بعد.'}`); }

    // ---------- simulation ----------
    function pois(l) { let L0 = Math.exp(-l), k = 0, p = 1; do { k++; p *= rnd(); } while (p > L0); return k - 1; }
    function game(ra, rb, home) { const d = (ra - rb) / 10 + (home == 1 ? .15 : home == 2 ? -.15 : 0); return [pois(1.3 * Math.exp(d / 2.8)), pois(1.3 * Math.exp(-d / 2.8))]; }
    const W = { G: 0, DC: .6, AG: .8, AD: .8, MDF: 1.2, MO: 3, AIL: 3.5, ATT: 5 }, WP = { G: 0, D: .7, M: 3, A: 5 };
    function buteur() { const ls = liensXI(), c = F[form].map((s, i) => [byId[xi[i]], Math.max(...s[2].map(a => W[a])) * (noteXI(i, ls) / 80) ** 3]); let r = rnd() * c.reduce((x, y) => x + y[1], 0); for (const [p, w] of c) { if ((r -= w) <= 0) return p; } return c[10][0]; }
    function buteurAdv(o) { const j = (o.j || []).filter(x => WP[x[1]]); if (!j.length) return null; let r = rnd() * j.reduce((x, y) => x + WP[y[1]], 0); for (const x of j) { if ((r -= WP[x[1]]) <= 0) return x[0]; } return j[0][0]; }
    function anecdote(p) {
      const f = [], n = nomP(p);
      if (p.tit && p.tit.length && p.per) f.push(L(`${n} a été champion de Tunisie ${p.tit.length} fois avec l'Espérance.`, `أحرز ${n} لقب بطل تونس ${mr(p.tit.length)} مع الترجي.`));
      if (p.m) f.push(L(`${n} : ${p.m} matchs et ${p.b} buts avec l'Espérance depuis 2011-12.`, `${n}: ${p.m} مباراة و${p.b} هدفًا مع الترجي منذ ${sa('2011-12')}.`));
      for (const x of (p.pal || []).filter(x => x[0] != 'Championnat de Tunisie')) f.push(L(`${n} a gagné la ${x[0]} ${x[2].length} fois avec l'Espérance (${x[2].join(', ')}).`, `أحرز ${n} ${x[1]} ${mr(x[2].length)} مع الترجي.`));
      if (p.per) f.push(L(`${n} a joué à l'Espérance en ${p.per}.`, `لعب ${n} مع الترجي في ${sa(p.per)}.`));
      return f.length ? f[Math.floor(rnd() * f.length)] : '';
    }
    function btn(txt, fn, cl = 'on-btn red big') { const b = document.createElement('button'); b.className = cl; b.textContent = txt; b.onclick = () => { b.remove(); fn(); }; $('onRes').appendChild(b); smooth(b); return b; }
    function div(cls, txt) { const d = document.createElement('div'); d.className = cls; if (txt != null) d.textContent = txt; $('onRes').appendChild(d); return d; }
    function live(titre, o, home, done) {
      const me = +$('onG').textContent + boost, g = game(me, o.note, home), ev = [];
      for (let i = 0; i < g[0]; i++) ev.push({ m: 1 + Math.floor(rnd() * 90), me: 1, p: buteur() });
      for (let i = 0; i < g[1]; i++) ev.push({ m: 1 + Math.floor(rnd() * 90), me: 0, who: buteurAdv(o) });
      ev.sort((a, b) => a.m - b.m);
      const box = div('on-live'), H = home == 2 ? [cn(o), ME] : [ME, cn(o)];
      box.innerHTML = `<div class="on-lt">${esc(titre)}</div><div class="on-sb" dir="ltr" style="direction:ltr"><span class="${home == 2 ? '' : 'est'}" style="text-align:right">${esc(H[0])}</span><b class="on-sc">0 - 0</b><span class="${home == 2 ? 'est' : ''}" style="text-align:left">${esc(H[1])}</span></div><div class="on-mn">0'</div><div class="on-ev"></div><div class="on-fact" hidden></div><button class="on-skip">${L('Passer ⏩', 'تخطَّ ⏩')}</button>`;
      smooth(box);
      const sc = box.querySelector('.on-sc'), mn = box.querySelector('.on-mn'), evb = box.querySelector('.on-ev'), fa = box.querySelector('.on-fact');
      let m = 0, k = 0, a = 0, b = 0, fast = calme, ft = false;
      box.querySelector('.on-skip').onclick = () => fast = true;
      const fait = (t, pre) => { if (t) { fa.hidden = false; fa.textContent = pre + L('Le saviez-vous ? ', 'هل تعلم؟ ') + t; ft = true; } };
      function step() {
        while (k < ev.length && ev[k].m <= m) {
          const e = ev[k++]; e.me ? a++ : b++;
          const l = document.createElement('div'); l.className = e.me ? 'on-g est' : 'on-g';
          l.textContent = `${e.m}' ⚽ ${e.me ? court(e.p) : e.who ? e.who + ' (' + cn(o) + ')' : L('But de ', 'هدف لـ') + cn(o)}`; evb.appendChild(l);
          if (e.me && !ft) fait(anecdote(e.p), '');
          sc.textContent = home == 2 ? `${b} - ${a}` : `${a} - ${b}`; sc.classList.remove('flash'); void sc.offsetWidth; sc.classList.add('flash');
        }
        mn.textContent = m + "'";
        if (m == 45 && !fast && !ft) fait(anecdote(byId[xi[Math.floor(rnd() * 11)]]), L('Mi-temps · ', 'استراحة · '));
        if (m >= 90) { mn.textContent = L('Fin du match', 'نهاية المباراة'); box.querySelector('.on-skip').remove(); done(a, b); return; }
        m++; fast ? step() : setTimeout(step, ev.some(e => e.m == m) ? 650 : (m == 45 ? 900 : 70));
      }
      step();
    }
    function tab(o, done) {
      const me = +$('onG').textContent + boost, box = div('on-live');
      box.innerHTML = `<div class="on-lt">${L('Séance de tirs au but', 'ركلات الترجيح')}</div><div class="on-tb"><div><b>${ME}</b><span class="r1"></span></div><div><b>${esc(cn(o))}</b><span class="r2"></span></div></div>`;
      const r1 = box.querySelector('.r1'), r2 = box.querySelector('.r2'); let n = 0, a = 0, b = 0; const pa = .76 + (me - o.note) / 200, pb = .76 - (me - o.note) / 200;
      (function tir() {
        const moi = n % 2 == 0, ok = rnd() < (moi ? pa : pb); if (ok) moi ? a++ : b++; (moi ? r1 : r2).textContent += ok ? '✅' : '❌'; n++;
        const re1 = Math.max(0, 5 - Math.ceil(n / 2)), re2 = Math.max(0, 5 - Math.floor(n / 2));
        if ((n <= 10 && (a > b + re2 || b > a + re1)) || (n >= 10 && n % 2 == 0 && a != b)) { done(a > b); return; }
        setTimeout(tir, calme ? 0 : 700);
      })();
    }
    function quiz(done) {
      const avec = LG.filter(p => p.tit && p.tit.length), p = avec[Math.floor(rnd() * avec.length)], n = nomP(p); let Q, bon, ch;
      if (rnd() < .5) {
        bon = p.tit[Math.floor(rnd() * p.tit.length)];
        const faux = [...new Set(LG.flatMap(x => x.tit || []))].filter(v => !p.tit.includes(v)).sort(() => rnd() - .5).slice(0, 2);
        Q = L(`Lors de quelle saison ${n} a-t-il été champion de Tunisie avec l'Espérance ?`, `في أيّ موسم أحرز ${n} لقب بطل تونس مع الترجي؟`); ch = [bon, ...faux];
      } else {
        const k = p.tit.length; bon = String(k);
        Q = L(`Combien de fois ${n} a-t-il été champion de Tunisie avec l'Espérance ?`, `كم مرّة أحرز ${n} لقب بطل تونس مع الترجي؟`);
        ch = [bon, ...[k + 1, k + 2, k - 1, k - 2].filter(x => x > 0).sort(() => rnd() - .5).slice(0, 2).map(String)];
      }
      ch.sort(() => rnd() - .5);
      const q = div('on-quiz');
      q.innerHTML = `<p>${L('Question bonus', 'سؤال المكافأة')} · ${esc(Q)}</p>${ch.map(c => `<button data-c="${c}">${saH(c)}</button>`).join('')}<div class="on-note">${L('Bonne réponse : +1 à la note de ton équipe pour le prochain match. Mauvaise réponse : -1.', 'إجابة صحيحة: +1 لعلامة فريقك في المباراة القادمة. إجابة خاطئة: -1.')}</div><button class="on-skip">${L('Passer la question', 'تخطَّ السؤال')}</button>`;
      smooth(q);
      q.onclick = e => {
        const b = e.target.closest('button'); if (!b || q.dataset.done) return; q.dataset.done = 1; q.querySelector('.on-skip').remove();
        if (b.classList.contains('on-skip')) return done(null);
        const ok = b.dataset.c == bon; b.classList.add(ok ? 'ok' : 'ko'); if (!ok) q.querySelector(`[data-c="${bon}"]`).classList.add('ok');
        const r = document.createElement('div'); r.className = 'on-note';
        r.innerHTML = ok ? L('<b>Bonne réponse !</b> +1 pour le prochain match.', '<b>إجابة صحيحة!</b> +1 للمباراة القادمة.') : L('Raté : -1 pour le prochain match. Ouvre sa carte pour en savoir plus : ', 'خطأ: -1 للمباراة القادمة. افتح بطاقته لتعرف أكثر: ');
        if (!ok) { const a = document.createElement('button'); a.className = 'on-btn'; a.textContent = n; a.onclick = ev => { ev.stopPropagation(); carte(p.id); }; r.appendChild(a); }
        q.appendChild(r); vu(p.id); done(ok);
      };
    }
    const tag = b => b === true ? L(' (bonus +1)', ' (مكافأة +1)') : b === false ? L(' (malus -1)', ' (عقوبة -1)') : '';
    const setB = b => { boost = b === true ? 1 : b === false ? -1 : 0; };
    function fin(gagne, txt) {
      const v = div('on-verdict ' + (gagne ? 'win' : 'out'), txt); smooth(v);
      if (gagne && mode != 'histoire') { try { localStorage.setItem('onze_trophees', (+localStorage.getItem('onze_trophees') || 0) + 1); } catch (e) { } }
      $('onShare').hidden = false; majWa(txt);
    }
    function table(T, qual) {
      const rows = rang(T);
      return `<div class="on-scroll"><table class="on-cl"><tr><th>#</th><th>${L('Club', 'النادي')}</th><th>${L('J', 'لعب')}</th><th>${L('Diff', 'الفارق')}</th><th>${L('Pts', 'ن')}</th></tr>${rows.map((k, i) => { const v = T[k]; return `<tr class="${k == 'me' ? 'me' : ''} ${qual(i) ? 'q' : ''}"><td>${i + 1}</td><td>${esc(v.n)}</td><td>${v.j}</td><td dir="ltr">${v.bp - v.bc > 0 ? '+' : ''}${v.bp - v.bc}</td><td>${v.pts}</td></tr>`; }).join('')}</table></div>`;
    }
    const enr = (T, a, b, ga, gb) => { for (const [k, g1, g2] of [[a, ga, gb], [b, gb, ga]]) { const t = T[k]; t.j++; t.bp += g1; t.bc += g2; t.pts += g1 > g2 ? 3 : g1 == g2 ? 1 : 0; } };
    const rang = T => Object.keys(T).sort((a, b) => T[b].pts - T[a].pts || (T[b].bp - T[b].bc) - (T[a].bp - T[a].bc) || T[b].bp - T[a].bp);
    function ko(titre, o, unique, suite) {
      div('on-tour', `${titre} · ${L('adversaire', 'المنافس')} : ${cn(o)}`);
      if (unique) return btn(L("▶ Coup d'envoi", '▶ ضربة البداية') + tag(boost > 0 ? true : boost < 0 ? false : null), () => live(titre, o, 0, (a, b) => { if (a != b) return suite(a > b); tab(o, suite); }));
      btn(L('▶ Match aller, à Radès', '▶ مباراة الذهاب في رادس') + tag(boost > 0 ? true : boost < 0 ? false : null), () => live(titre + L(', aller', '، ذهاب'), o, 1, (a1, b1) =>
        btn(L('▶ Match retour', '▶ مباراة الإياب'), () => live(titre + L(', retour chez ', '، إياب عند ') + cn(o), o, 2, (a2, b2) => {
          const A = a1 + a2, B = b1 + b2; div('on-agg', L(`Cumul : ${ME} ${A} - ${B} ${cn(o)}`, `المجموع: ${ME} ${A} - ${B} ${cn(o)}`));
          if (A != B) return suite(A > B); tab(o, suite);
        }))));
    }
    function enchaine(tours, i, adv, nomC) {
      if (i >= tours.length) return fin(true, L(`🏆 Ton Espérance de légende remporte la ${nomC} !`, `🏆 ترجي الأساطير يُحرز ${nomC}!`));
      const [t, unique] = tours[i], o = adv();
      ko(t, o, unique, ok => {
        if (!ok) return fin(false, L(`Éliminée en ${t.toLowerCase()} par ${cn(o)}.`, `أُقصي في ${t} أمام ${cn(o)}.`));
        boost = 0;
        if (i + 1 < tours.length) quiz(b => { setB(b); enchaine(tours, i + 1, adv, nomC); });
        else enchaine(tours, i + 1, adv, nomC);
      });
    }
    const T_QF = L('Quarts de finale', 'ربع النهائي'), T_SF = L('Demi-finales', 'نصف النهائي'), T_F = L('Finale', 'النهائي'), T_8 = L('Huitièmes de finale', 'ثمن النهائي'), T_PO = L('Barrages', 'الملحق');
    function jouerCAF() {
      const C = ADV.caf, G = JSON.parse(JSON.stringify(C.groupes)), est = k => /esp-rance/.test(k);
      const gMe = Object.keys(G).find(g => G[g].some(est)) || 'A';
      G[gMe] = G[gMe].map(c => est(c) ? 'me' : c); if (!G[gMe].includes('me')) G[gMe][G[gMe].length - 1] = 'me';
      const club = k => k == 'me' ? { n: ME, a: ME, note: +$('onG').textContent } : C.clubs[k];
      const T = {}; G[gMe].forEach(k => T[k] = { n: cn(club(k)), j: 0, bp: 0, bc: 0, pts: 0 });
      const others = G[gMe].filter(k => k != 'me'), cal = others.map(o => [o, 1]).concat(others.map(o => [o, 2]));
      div('on-tour', L(`Phase de groupes · groupe ${gMe} (${others.map(k => cn(C.clubs[k])).join(', ')})`, `دور المجموعات · المجموعة ${gMe} (${others.map(k => cn(C.clubs[k])).join('، ')})`));
      div('').innerHTML = table(T, i => i < 2);
      function journee(n) {
        if (n >= 6) {
          const r = rang(T), pos = r.indexOf('me');
          if (pos > 1) return fin(false, L(`Éliminée en phase de groupes (${pos + 1}e du groupe ${gMe}).`, `أُقصي في دور المجموعات (المرتبة ${pos + 1} في المجموعة ${gMe}).`));
          const restants = Object.values(C.clubs).filter(c => !/Espérance/.test(c.n) && !others.some(k => C.clubs[k] == c)).sort(() => rnd() - .5); let k = 0;
          return btn(L('Qualifiée ! ▶ Quarts de finale', 'تأهّل! ▶ ربع النهائي'), () => enchaine([[T_QF, 0], [T_SF, 0], [T_F, 0]], 0, () => restants[k++], NC.caf));
        }
        const [ok, home] = cal[n], o = club(ok);
        btn(L(`▶ Journée ${n + 1} : `, `▶ الجولة ${n + 1}: `) + (home == 1 ? ME + ' - ' + cn(o) : cn(o) + ' - ' + ME) + tag(boost > 0 ? true : boost < 0 ? false : null), () => live(L(`Groupe ${gMe}, journée ${n + 1}`, `المجموعة ${gMe}، الجولة ${n + 1}`), o, home, (a, b) => {
          enr(T, 'me', ok, a, b);
          const au = others.filter(x => x != ok);
          if (au.length == 2) { const g = game(club(au[0]).note, club(au[1]).note, n < 3 ? 1 : 2); enr(T, au[0], au[1], g[0], g[1]); div('on-agg', L(`Autre match : ${cn(club(au[0]))} ${g[0]} - ${g[1]} ${cn(club(au[1]))}`, `مباراة أخرى: ${cn(club(au[0]))} ${g[0]} - ${g[1]} ${cn(club(au[1]))}`)); }
          div('').innerHTML = table(T, i => i < 2); boost = 0;
          if (n < 5) quiz(b2 => { setB(b2); journee(n + 1); }); else journee(n + 1);
        }));
      }
      journee(0);
    }
    function jouerUEFA() {
      const U = ADV.uefa, ids = Object.keys(U.clubs), out = U.pots[3][Math.floor(rnd() * U.pots[3].length)], pool = ids.filter(k => k != out);
      const T = { me: { n: ME, j: 0, bp: 0, bc: 0, pts: 0 } }; pool.forEach(k => T[k] = { n: cn(U.clubs[k]), j: 0, bp: 0, bc: 0, pts: 0 });
      const adv = []; U.pots.forEach(p => { const c = p.filter(k => k != out).sort(() => rnd() - .5).slice(0, 2); adv.push([c[0], 1], [c[1], 2]); }); adv.sort(() => rnd() - .5);
      div('on-tour', L(`Phase de ligue · 8 matchs · ton Espérance remplace ${cn(U.clubs[out])}`, `مرحلة الدوري · 8 مباريات · ترجيك يعوّض ${cn(U.clubs[out])}`));
      function autres() { pool.forEach(k => { if (T[k].j < T.me.j) { const o = pool[Math.floor(rnd() * pool.length)]; T[k].j++; if (o != k) { const g = game(U.clubs[k].note, U.clubs[o].note, 1); T[k].bp += g[0]; T[k].bc += g[1]; T[k].pts += g[0] > g[1] ? 3 : g[0] == g[1] ? 1 : 0; } } }); }
      function journee(n) {
        if (n >= 8) {
          const r = rang(T), pos = r.indexOf('me') + 1;
          div('on-agg', L('Classement final de la phase de ligue (8 premiers : huitièmes ; 9e à 24e : barrages)', 'الترتيب النهائي لمرحلة الدوري (الثمانية الأوائل: ثمن النهائي؛ من 9 إلى 24: الملحق)'));
          div('').innerHTML = table(T, i => i < 24);
          if (pos > 24) return fin(false, L(`Éliminée en phase de ligue (${pos}e).`, `أُقصي في مرحلة الدوري (المرتبة ${pos}).`));
          const reste = pool.filter(k => r.indexOf(k) < 24).map(k => U.clubs[k]).sort(() => rnd() - .5); let k = 0;
          const tours = (pos <= 8 ? [] : [[T_PO, 0]]).concat([[T_8, 0], [T_QF, 0], [T_SF, 0], [T_F, 1]]);
          return btn(L(`${pos}e de la phase de ligue ▶ ${tours[0][0]}`, `المرتبة ${pos} في مرحلة الدوري ▶ ${tours[0][0]}`), () => enchaine(tours, 0, () => reste[k++], NC.uefa));
        }
        const [ok, home] = adv[n], o = U.clubs[ok];
        btn(L(`▶ Journée ${n + 1} : `, `▶ الجولة ${n + 1}: `) + (home == 1 ? ME + ' - ' + cn(o) : cn(o) + ' - ' + ME) + tag(boost > 0 ? true : boost < 0 ? false : null), () => live(L(`Phase de ligue, journée ${n + 1}`, `مرحلة الدوري، الجولة ${n + 1}`), o, home, (a, b) => {
          const t = T.me; t.j++; t.bp += a; t.bc += b; t.pts += a > b ? 3 : a == b ? 1 : 0;
          const t2 = T[ok]; t2.j++; t2.bp += b; t2.bc += a; t2.pts += b > a ? 3 : a == b ? 1 : 0; autres();
          const pos = rang(T).indexOf('me') + 1;
          div('on-agg', L(`Après ${n + 1} journée${n ? 's' : ''} : ${pos}e sur 36 · ${t.pts} pts`, `بعد ${n + 1} جولات: المرتبة ${pos} من 36 · ${t.pts} نقطة`)); boost = 0;
          if (n < 7) quiz(b2 => { setB(b2); journee(n + 1); }); else journee(n + 1);
        }));
      }
      journee(0);
    }

    // ---------- finales ----------
    const FN = { '1994': 84, '1999': 84, '2000': 82, '2010': 85, '2011': 82, '2012': 86, '2018': 85, '2018-19': 84, '2023-24': 87 };
    const isE = t => /Espérance/.test(t[0]), cnt = t => AR ? t[1] || t[0] : t[0];
    const LEG = { aller: L('aller', 'ذهاب'), retour: L('retour', 'إياب') };
    function hist() {
      const eds = [...new Set(D.finales.map(f => f.ed))];
      $('onHist').innerHTML = `<div class="on-card"><h2>${L("Rejouer l'histoire", 'أعد كتابة التاريخ')}</h2><p>${L("Les finales de Ligue des champions d'Afrique de l'Espérance, avec le vrai onze aligné ce jour-là. Choisis une finale, compose ton onze de légende et fais au moins aussi bien qu'en vrai.", 'نهائيات رابطة أبطال إفريقيا التي لعبها الترجي، مع التشكيلة الحقيقية يومها. اختر نهائيًّا، كوّن تشكيلة أساطيرك وافعل على الأقلّ ما فعله الترجي في الواقع.')}</p>
      <div class="on-fin">${eds.map(ed => {
        const m = D.finales.filter(f => f.ed == ed), o = isE(m[0].h) ? m[0].a : m[0].h, w = D.won.includes(ed);
        return `<button data-ed="${ed}" class="${w ? '' : 'lost'}"><b>${saH(ed)}</b>${L('contre', 'ضدّ')} ${esc(cnt(o))}<br>${m.map(f => `${esc(cnt(f.h))} <span dir="ltr">${f.sh}-${f.sa}</span> ${esc(cnt(f.a))}`).join('<br>')}<br>${w ? L('🏆 Espérance championne', '🏆 الترجي بطلًا') : L('Finaliste', 'وصيف')}</button>`;
      }).join('')}</div></div>`;
    }
    $('onHist').onclick = e => { const b = e.target.closest('button[data-ed]'); if (!b) return; finale = b.dataset.ed; setMode('histoire2'); };
    function histIntro() {
      const m = D.finales.filter(f => f.ed == finale), o = isE(m[0].h) ? m[0].a : m[0].h, w = D.won.includes(finale);
      return `<b>${L('Finale', 'نهائي')} ${saH(finale)} ${L('contre', 'ضدّ')} ${esc(cnt(o))}</b><div class="on-real">${L('En vrai', 'في الواقع')} : ${m.map(f => `${LEG[f.leg] || f.leg}، ${esc(cnt(f.h))} <span dir="ltr">${f.sh}-${f.sa}</span> ${esc(cnt(f.a))}`.replace('،', L(',', '،'))).join(' · ')} → ${w ? L("l'Espérance championne d'Afrique.", 'الترجي بطلًا لإفريقيا.') : L("l'Espérance finaliste.", 'الترجي وصيفًا.')}<br>${L("Le onze de l'Espérance au match aller (en rouge, nos légendes ; touche un nom pour sa carte) :", 'تشكيلة الترجي في مباراة الذهاب (بالأحمر أساطيرنا؛ المس اسمًا لترى بطاقته):')}<ul>${m[0].onze.map(x => x[2] ? `<li class="lg" data-id="${x[2]}">${esc(AR && x[1] ? x[1] : x[0])}</li>` : `<li>${esc(AR && x[1] ? x[1] : x[0])}</li>`).join('')}</ul></div><p class="on-note">${L(`Note de ${esc(cnt(o))} pour cette finale : ${FN[finale] || 84}.`, `علامة ${esc(cnt(o))} في هذا النهائي: ${FN[finale] || 84}.`)}</p>`;
    }
    $('onIntro').onclick = e => { const li = e.target.closest('li.lg'); if (li) carte(li.dataset.id); };
    function jouerHist() {
      const m = D.finales.filter(f => f.ed == finale), oT = isE(m[0].h) ? m[0].a : m[0].h, o = { n: oT[0], a: oT[1], note: FN[finale] || 84, j: [] };
      let A = 0, B = 0;
      (function leg(k) {
        if (k >= m.length) {
          div('on-agg', L(`Cumul : ${ME} ${A} - ${B} ${cn(o)}`, `المجموع: ${ME} ${A} - ${B} ${cn(o)}`));
          const vrai = D.won.includes(finale);
          const conc = r => fin(r, r ? (vrai ? L(`🏆 Comme en ${finale}, ton Espérance est championne d'Afrique !`, `🏆 كما في ${finale}، ترجيك بطل إفريقيا!`) : L(`🏆 Tu as réécrit l'histoire : champion là où l'Espérance de ${finale} avait perdu !`, `🏆 أعدت كتابة التاريخ: بطل حيث خسر ترجي ${finale}!`))
            : (vrai ? L(`Raté : en ${finale}, l'Espérance avait gagné cette finale.`, `للأسف: في ${finale} فاز الترجي بهذا النهائي.`) : L(`Comme en ${finale}, la coupe t'échappe.`, `كما في ${finale}، تفلت منك الكأس.`)));
          if (A != B) return conc(A > B); return tab(o, conc);
        }
        const f = m[k], home = isE(f.h) ? 1 : 2;
        btn(L(`▶ Finale ${finale}, ${LEG[f.leg] || f.leg}`, `▶ نهائي ${finale}، ${LEG[f.leg] || f.leg}`), () => live(L(`Finale ${finale}, ${f.leg} (en vrai : ${f.h[0]} ${f.sh}-${f.sa} ${f.a[0]})`, `نهائي ${finale}، ${LEG[f.leg] || f.leg} (في الواقع: ${cnt(f.h)} ${f.sh}-${f.sa} ${cnt(f.a)})`), o, home, (a, b) => { A += a; B += b; leg(k + 1); }));
      })(0);
    }

    // ---------- modes ----------
    function setMode(m) {
      const mm = m == 'histoire2' ? 'histoire' : m; mode = mm; rnd = Math.random;
      $('onNav').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m == mm));
      const jeu = m != 'album' && m != 'histoire';
      $('onJeu').hidden = !jeu; $('onAlbum').hidden = m != 'album'; $('onHist').hidden = m != 'histoire';
      $('onTools').hidden = m == 'draft'; $('onCompBox').hidden = m == 'defi' || m == 'histoire2'; reset();
      const I = {
        libre: L('<b>Composer</b><br>Choisis tes 11 légendes poste par poste, ou tire un onze au hasard. Option « Budget » : chaque joueur coûte sa note, 900 points pour 11.', '<b>التشكيل</b><br>اختر أساطيرك الأحد عشر مركزًا بمركز، أو اسحب تشكيلة عشوائية. خيار «الميزانية»: كلّ لاعب يكلّف علامته، 900 نقطة لأحد عشر لاعبًا.'),
        draft: L('<b>Draft</b><br>À chaque poste, trois légendes tirées au sort : tu en gardes une. Chaque partie est différente.', '<b>القرعة</b><br>في كلّ مركز ثلاث أساطير بالقرعة: تحتفظ بواحدة. كلّ مباراة مختلفة.'),
        defi: L(`<b>Défi du jour · ${JFR}</b><br>${DEF.t}. Compétition imposée : ${NC[DCOMP]}. Tout le monde a le même défi aujourd'hui : partage ton résultat !`, `<b>تحدّي اليوم · ${sa(JFR)}</b><br>${DEF.t}. المسابقة المفروضة: ${NC[DCOMP]}. للجميع التحدّي نفسه اليوم: شارك نتيجتك!`)
      };
      $('onIntro').hidden = m == 'album' || m == 'histoire'; $('onIntro').innerHTML = m == 'histoire2' ? histIntro() : I[m] || '';
      if (m == 'album') album(); if (m == 'histoire') hist();
      if (m == 'defi') comp = DCOMP;
      if (m == 'draft') { draftStart(); return; }
      if (jeu) render();
    }
    $('onNav').onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); };
    $('onPlay').onclick = () => {
      reset(); boost = 0; xi.forEach(id => vu(id)); rnd = mode == 'defi' ? seed(JOUR + xi.join()) : Math.random; $('onPlay').textContent = L('↻ Rejouer', '↻ أعد اللعب');
      if (mode == 'histoire') return jouerHist(); (comp == 'caf' ? jouerCAF : jouerUEFA)();
    };

    // ---------- partage ----------
    const lien = () => location.origin + location.pathname + '?f=' + form + '&xi=' + xi.join(',');
    function majWa(txt) { $('onWa').href = 'https://wa.me/?text=' + encodeURIComponent((mode == 'defi' ? L(`Défi du jour ${JFR} · `, `تحدّي اليوم ${JFR} · `) : '') + L(`Mon onze de légende de l'Espérance (note ${$('onG').textContent}) : `, `تشكيلة أساطير الترجي الخاصّة بي (العلامة ${$('onG').textContent}): `) + txt + ' ' + lien()); }
    $('onLink').onclick = () => { try { navigator.clipboard.writeText(lien()).catch(() => { }); } catch (e) { } $('onMsg').textContent = L("Lien copié : ton onze s'ouvrira tel quel chez celui qui le reçoit.", 'نُسخ الرابط: ستُفتح تشكيلتك كما هي عند من يتلقّاه.'); };
    $('onImg').onclick = () => {
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), FT = AR ? "'Noto Naskh Arabic','Cairo'" : "'Source Sans 3'";
      x.fillStyle = '#19120F'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#E5AE0B'; x.textAlign = 'center';
      x.font = AR ? "700 66px 'Noto Naskh Arabic'" : "800 64px 'Playfair Display'"; x.fillText(L('Mon onze de légende', 'تشكيلة الأساطير'), 540, 100);
      x.fillStyle = '#F3EBDD'; x.font = `700 34px ${FT}`; x.fillText(L('Espérance Sportive de Tunis · note ', 'الترجي الرياضي التونسي · العلامة ') + $('onG').textContent, 540, 152);
      const P = { x: 90, y: 190, w: 900, h: 1020 };
      for (let i = 0; i < 11; i++) { x.fillStyle = i % 2 ? '#2a7334' : '#2f7d3a'; x.fillRect(P.x, P.y + i * P.h / 11, P.w, P.h / 11 + 1); }
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 4; x.strokeRect(P.x + 20, P.y + 20, P.w - 40, P.h - 40); x.beginPath(); x.moveTo(P.x + 20, P.y + P.h / 2); x.lineTo(P.x + P.w - 20, P.y + P.h / 2); x.stroke(); x.beginPath(); x.arc(540, P.y + P.h / 2, 90, 0, 7); x.stroke();
      liensXI().forEach(([i, j, l]) => { const a = F[form][i], b = F[form][j]; x.strokeStyle = l[0] == 'c' ? '#E5AE0B' : '#fff'; x.lineWidth = 5; x.beginPath(); x.moveTo(P.x + a[0] / 100 * P.w, P.y + a[1] / 100 * P.h); x.lineTo(P.x + b[0] / 100 * P.w, P.y + b[1] / 100 * P.h); x.stroke(); });
      F[form].forEach((s, i) => {
        const p = byId[xi[i]], cx = P.x + s[0] / 100 * P.w, cy = P.y + s[1] / 100 * P.h;
        x.fillStyle = '#B5121B'; x.beginPath(); x.arc(cx, cy, 48, 0, 7); x.fill(); x.strokeStyle = '#E5AE0B'; x.lineWidth = 6; x.stroke();
        x.fillStyle = '#fff'; x.font = '44px Anton'; x.textBaseline = 'middle'; x.fillText(ini(p), cx, cy + 2); x.textBaseline = 'alphabetic';
        x.font = `700 28px ${FT}`; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(court(p), cx, cy + 84); x.fillText(court(p), cx, cy + 84);
      });
      x.fillStyle = '#E5AE0B'; x.font = "700 38px 'Source Sans 3'"; x.fillText('tarajiarchives.com', 540, 1300);
      const url = c.toDataURL('image/png'); $('onPrev').src = url; $('onPrev').hidden = false;
      const a = document.createElement('a'); a.download = 'mon-onze-de-legende.png'; a.href = url; document.body.appendChild(a); a.click(); a.remove();
      $('onMsg').textContent = L('Image 1080 x 1350 téléchargée, prête à poster.', 'تمّ تنزيل الصورة (1080 × 1350)، جاهزة للنشر.');
    };
    const u = U0;
    if (u.get('f') && F[u.get('f')]) { form = u.get('f'); const ids = (u.get('xi') || '').split(','); if (ids.length == 11 && ids.every(i => !i || byId[i])) xi = ids.map(i => i || null); }
    setMode('libre');
  }
})();
