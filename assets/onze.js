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
    const ld = document.getElementById('onLoad'); if (ld) { ld.classList.add('out'); setTimeout(() => ld.remove(), 500); }
    const SON = document.getElementById('onSon');
    if (SON) { let au = null; const on = () => { try { return localStorage.getItem('onze_son') == '1'; } catch (e) { return false; } };
      const maj = v => { SON.classList.toggle('on', v); SON.setAttribute('aria-pressed', v); };
      SON.onclick = () => { const v = !SON.classList.contains('on'); try { localStorage.setItem('onze_son', v ? '1' : '0'); } catch (e) { }
        if (!au) { au = new Audio((window.TA_ROOT || '') + 'assets/onze-sud.mp3'); au.loop = true; au.volume = .45; }
        v ? au.play().catch(() => { }) : au.pause(); maj(v); };
      maj(false); if (on()) SON.classList.add('wait'); }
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
    const BUDGET = 950, ME = L('Espérance', 'الترجي');
    const U0 = new URLSearchParams(location.search);
    let ENT = 0, lastRes = null;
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
    // ---------- cartes (style FUT) : palier selon la note ----------
    const topN = p => Math.max(...Object.values(p.pos));
    const tier = n => n >= 90 ? 'ic' : n >= 84 ? 'or' : n >= 78 ? 'ag' : 'br';
    const TIERN = { ic: L('Icône', 'أيقونة'), or: L('Or', 'ذهبية'), ag: L('Argent', 'فضّية'), br: L('Bronze', 'برونزية') };
    const dec = p => { const d = debut(p); return d < 1956 ? L('avant 1956', 'قبل 1956') : AR ? sa(Math.floor(d / 10) * 10) + 'ات' : Math.floor(d / 10) * 10 + 's'; };
    const ROOT = window.TA_ROOT || '';
    function confetti(host, n = 36) {
      if (calme) return; const w = document.createElement('div'); w.className = 'on-conf';
      for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.style.left = (Math.random() * 100) + '%'; c.style.animationDelay = (Math.random() * .35) + 's'; c.style.background = ['#B5121B', '#E5AE0B', '#fff', '#F5D060'][i % 4]; c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); w.appendChild(c); }
      host.appendChild(w); setTimeout(() => w.remove(), 1800);
    }
    const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };
    let justAdded = new Set();
    // visage du joueur dans une carte : détouré si possible, sinon la photo fondue dans la carte, sinon les initiales
    const face = (p, cls = '') => p.ct ? `<span class="fu-cut ${cls}" style="background-image:url('${ROOT}assets/cut/${p.ct}.webp')"></span>`
      : p.pt ? `<span class="fu-pt ${cls}" style="background-image:url('${ROOT}assets/pt/${p.pt}.jpg')"></span>` : `<span class="fu-i">${ini(p)}</span>`;
    function base(p, acc) { let b = 0; for (const a of acc) if (p.pos[a] != null) b = Math.max(b, p.pos[a]); return b || Math.max(...Object.values(p.pos)) - 8; }
    function debut(p) { const m = (p.per || p.p || '').match(/(19|20)\d\d/); return m ? +m[0] : 2000; }
    function per(p) { if (p.per) { let t = p.per; if (AR) t = t.replace(/depuis /g, 'منذ ').replace(/, /g, '، '); return (p.perp ? L('au moins ', 'على الأقلّ ') : '') + saH(t); } let s = p.p || ''; if (AR) s = s.replace(/^depuis /, 'منذ ').replace(/^champion /, 'بطل ').replace(/années /, 'سنوات ').replace(/^fin des /, 'أواخر ').replace(/^jusqu'en /, 'حتّى ').replace(/ et /, ' و'); return saH(s); }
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
      const st = pit.closest('.on-stad');
      if (st && !st.querySelector('.on-3d')) {
        let v = true; try { v = localStorage.getItem('onze_3d') != '0'; } catch (e) { }
        st.classList.toggle('v3d', v);
        const b3 = document.createElement('button'); b3.type = 'button'; b3.className = 'on-3d'; b3.textContent = v ? L('Vue 2D', 'عرض ثنائي') : L('Vue 3D', 'عرض ثلاثي');
        b3.onclick = () => { const on = !st.classList.contains('v3d'); st.classList.toggle('v3d', on); b3.textContent = on ? L('Vue 2D', 'عرض ثنائي') : L('Vue 3D', 'عرض ثلاثي'); try { localStorage.setItem('onze_3d', on ? '1' : '0'); } catch (e) { } };
        st.appendChild(b3);
      }
      const ls = liensXI();
      F[form].forEach((s, i) => {
        const p = xi[i] && byId[xi[i]], b = document.createElement('button');
        b.className = 'on-slot' + (p ? ' ' + tier(topN(p)) : ' empty') + (p && justAdded.has(p.id) ? ' drop' : ''); if (p && justAdded.has(p.id)) b.style.animationDelay = (justAdded.size > 1 ? i * 45 : 0) + 'ms'; b.style.left = s[0] + '%'; b.style.top = s[1] + '%'; b.style.right = 'auto'; b.style.transform = 'translate(-50%,-50%)';
        const bn = p ? bonus(i, ls) : 0;
        b.innerHTML = p ? `<div class="fut sm ${tier(topN(p))}${p.ct || p.pt ? ' wph' : ''}">${face(p)}<b class="fu-n">${base(p, s[2]) + bn}</b><i class="fu-p">${AB[s[2][0]]}</i></div><span class="nm">${esc(court(p))}${bn ? `<em class="on-bn">+${bn}</em>` : ''}</span>`
          : `<div class="on-disc">+</div><span class="nm ps">${s[2].map(a => AB[a]).join('/')}</span>`;
        b.setAttribute('aria-label', p ? nomP(p) : s[2].map(a => LAB[a]).join(' / '));
        b.dataset.i = i;
        b.onclick = () => { if (dragged) { dragged = false; return; } if (mode == 'draft') return; p ? carte(p.id, i) : openPick(i); };
        pit.appendChild(b);
      });
      justAdded = new Set();
      $('onLk').innerHTML = ls.map(([i, j, l]) => { const a = F[form][i], b = F[form][j]; return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${l[0] == 'c' ? 'lc' : 'lj'}" stroke="${l[0] == 'c' ? '#F5C842' : '#ffffff'}" stroke-opacity="${l[0] == 'c' ? .95 : .55}" vector-effect="non-scaling-stroke" style="stroke-width:${l[0] == 'c' ? 3 : 2}px"/>`; }).join('');
      stats(ls);
    }
    // glisser-déposer : échanger deux joueurs, seulement si chacun joue au poste de l'autre case (25/12/2026)
    let dragged = false;
    const peut = (id, k) => !id || F[form][k][2].some(a => byId[id].pos[a] != null);
    // la 3D trompe parfois le navigateur sur la case touchée : on cherche la carte sous le doigt nous-mêmes
    $('onPitch').addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      let b = null;
      $('onPitch').querySelectorAll('.on-slot').forEach(q => { const r = (q.querySelector('.fut,.on-disc') || q).getBoundingClientRect(); if (e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4) b = q; });
      if (!b) return;
      const i = +b.dataset.i, natif = b.contains(e.target);
      if (xi[i] && mode != 'draft') dragStart(e, i, b, natif); else if (!natif) { const u = () => { window.removeEventListener('pointerup', u); b.click(); }; window.addEventListener('pointerup', u); }
    });
    function dragStart(e, i, b, natif = true) {
      const pit = $('onPitch'), x0 = e.clientX, y0 = e.clientY; let gh = null, cible = null;
      const mv = ev => {
        if (!gh) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
          dragged = true; const r = b.getBoundingClientRect();
          gh = b.querySelector('.fut').cloneNode(true); gh.classList.add('on-ghost');
          gh.style.width = b.querySelector('.fut').getBoundingClientRect().width + 'px'; R.appendChild(gh);
          b.classList.add('on-src');
          pit.querySelectorAll('.on-slot').forEach(o => { const k = +o.dataset.i; if (k == i) return; o.classList.add(peut(xi[i], k) && peut(xi[k], i) ? 'dz-ok' : 'dz-no'); });
        }
        ev.preventDefault();
        gh.style.left = ev.clientX + 'px'; gh.style.top = ev.clientY + 'px';
        let o = null, dm = 1e9;
        pit.querySelectorAll('.on-slot.dz-ok').forEach(q => { const r = (q.querySelector('.fut,.on-disc') || q).getBoundingClientRect(), d = Math.hypot(ev.clientX - (r.left + r.width / 2), ev.clientY - (r.top + r.height / 2)); if (d < Math.max(r.width, r.height) * .9 && d < dm) { dm = d; o = q; } });
        pit.querySelectorAll('.dz-on').forEach(x => x.classList.remove('dz-on')); cible = o ? +o.dataset.i : null; if (o) o.classList.add('dz-on');
      };
      const up = () => {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (!gh) { if (!natif) b.click(); return; }
        gh.remove();
        if (cible != null) { [xi[i], xi[cible]] = [xi[cible], xi[i]]; justAdded = new Set([xi[i], xi[cible]].filter(Boolean)); vib && vib(20); reset(); render(); }
        else pit.querySelectorAll('.on-slot').forEach(o => o.classList.remove('dz-ok', 'dz-no', 'dz-on', 'on-src'));
        setTimeout(() => { dragged = false; }, 50);
      };
      window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    }
    function stats(ls) {
      const S = F[form]; let t = [], l = { d: [], m: [], a: [], g: [] }, cost = 0;
      S.forEach((s, i) => { const p = xi[i] && byId[xi[i]]; if (p) { const n = noteXI(i, ls); t.push(n); l[s[3]].push(n); cost += base(p, s[2]); } });
      const av = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : '–';
      $('onG').textContent = av(t); $('onD').textContent = av(l.d.concat(l.g)); $('onM').textContent = av(l.m); $('onA').textContent = av(l.a);
      const nc = ls.filter(x => x[2][0] == 'c').length;
      const ent = Math.round(100 * S.reduce((t, s, i) => t + Math.min(3, ls.filter(l => l[0] == i || l[1] == i).length), 0) / 33);
      $('onChem').innerHTML = xi.some(Boolean)
        ? L(`Liens entre coéquipiers : <b>${ls.length}</b>${nc ? ` (dont <b>${nc}</b> champions ensemble)` : ''}. Un joueur lié gagne +1, trois liens ou plus : +2. Touche un joueur pour voir sa carte.`,
          `روابط بين الزملاء: <b>${ls.length}</b>${nc ? ` (منها <b>${nc}</b> بين لاعبين توّجوا معًا)` : ''}. يربح اللاعب المرتبط +1، وثلاث روابط أو أكثر: +2. المس لاعبًا لترى بطاقته.`)
        : L('Touche une case pour choisir un joueur. Les joueurs qui ont joué ensemble se relient et gagnent un bonus.', 'المس خانة لتختار لاعبًا. اللاعبون الذين لعبوا معًا يرتبطون ويربحون مكافأة.');
      if (xi.some(Boolean)) $('onChem').insertAdjacentHTML('afterbegin', `<span class="on-ent"><span>${L('Entente', 'الانسجام')}</span><span class="on-bar"><i style="width:${ent}%"></i></span><b>${ent}</b></span>`);
      ENT = ent;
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
        return `<div class="on-row${u ? ' used' : ''}" data-id="${p.id}"><div class="on-disc t-${tier(topN(p))}">${ini(p)}</div><div><div class="n">${esc(nomP(p))}</div><div class="p">${per(p)}${u ? L(' · déjà dans ton onze', ' · موجود في تشكيلتك') : ''}</div></div><div class="nt">${base(p, s[2])}</div><button class="on-inf" data-i="${p.id}" aria-label="${esc(L('Carte de ', 'بطاقة ') + nomP(p))}">i</button></div>`;
      }).join('') || `<p>${L('Aucun joueur.', 'لا يوجد لاعب.')}</p>`;
    }
    $('onList').onclick = e => {
      const inf = e.target.closest('.on-inf'); if (inf) { carte(inf.dataset.i); return; }
      const r = e.target.closest('.on-row'); if (!r || r.classList.contains('used')) return;
      xi[cur] = r.dataset.id; justAdded = new Set([r.dataset.id]); $('onDlg').close(); vu(r.dataset.id); reset(); render();
    };
    $('onEras').onclick = e => { const b = e.target.closest('button'); if (!b) return; era = b.dataset.e; $('onEras').querySelectorAll('button').forEach(x => x.classList.toggle('on', x == b)); lst(); };
    $('onQ').oninput = lst; $('onDx').onclick = () => $('onDlg').close(); $('onCx').onclick = () => $('onCard').close();

    // ---------- carte du joueur ----------
    function carte(id, slot) {
      const p = byId[id];
      const pos = Object.entries(p.pos).map(([k, v]) => `<span>${LAB[k]}<b>${v}</b></span>`).join('');
      const tit = p.tit && p.tit.length ? `<p class="tit">${L('Champion de Tunisie', 'بطل تونس')} : <b>${p.per && !p.pp ? '' : L('au moins ', 'على الأقلّ ')}${AR ? mr(p.tit.length) : p.tit.length + ' fois'}</b> (${p.tit.map(saH).join(L(', ', '، '))})</p>` : '';
      const st = p.m ? `<p class="tit">${L(`Depuis 2011-12 : <b>${p.m} matchs</b> et <b>${p.b} buts</b> avec l'Espérance (toutes compétitions ; les saisons 2012-13 et 2013-14 manquent).`, `منذ ${saH('2011-12')}: <b>${p.m} مباراة</b> و<b>${p.b} هدفًا</b> مع الترجي (كلّ المسابقات؛ دون موسمي ${saH('2012-13')} و${saH('2013-14')}).`)}</p>` : '';
      const mates = xi.filter(x => x && x != id && LK[id] && LK[id][x]).map(x => `<b>${esc(court(byId[x]))}</b> : ${phrase(LK[id][x])}`);
      const mt = mates.length ? `<div class="mates">${L('Dans ton onze, lié à', 'في تشكيلتك، مرتبط بـ')} :<br>${mates.join('<br>')}</div>` : '';
      const pl = (p.pal || []).filter(x => x[0] != 'Championnat de Tunisie').map(x => `<p class="tit">${esc(AR ? x[1] : x[0])} : <b>${AR ? mr(x[2].length) : x[2].length + " fois"}</b> (${x[2].map(saH).join(L(', ', '، '))})</p>`).join('');
      const fiche = `<p><a href="joueur.html?j=${encodeURIComponent(p.id)}">${L('Voir sa page →', 'صفحته ←')}</a>${p.f ? ` · <a href="encyclopedie.html#${p.id}">${L("Sa fiche dans l'Encyclopédie →", 'بطاقته في الموسوعة ←')}</a>` : ''}</p>`;
      const k0 = Object.keys(p.pos).sort((a, b) => p.pos[b] - p.pos[a])[0], T = tier(topN(p));
      const nTit = (p.tit || []).length, nTr = nTit + (p.pal || []).filter(x => x[0] != 'Championnat de Tunisie').reduce((t, x) => t + x[2].length, 0);
      const back = [nTit ? `<li><b>${nTit}</b> ${L('championnat' + (nTit > 1 ? 's' : ''), 'بطولة')}</li>` : ''].concat((p.pal || []).filter(x => x[0] != 'Championnat de Tunisie').map(x => `<li><b>${x[2].length}</b> ${esc(AR ? x[1] : x[0])}</li>`)).concat((p.fin || []).length ? [`<li><b>${p.fin.length}</b> ${L('finale' + (p.fin.length > 1 ? 's' : '') + ' africaine' + (p.fin.length > 1 ? 's' : '') + ' (titulaire)', 'نهائي إفريقي (أساسي)')}</li>`] : []).concat((p.sel || []).length ? [`<li><b>${p.sel.length}</b> ${L('année' + (p.sel.length > 1 ? 's' : '') + ' en sélection', 'سنوات مع المنتخب')}</li>`] : []).join('');
      $('onPc').innerHTML = `<div class="fut-wrap"><button type="button" class="fut big ${T}" id="onFut" aria-label="${L('Retourner la carte', 'اقلب البطاقة')}"><span class="fu-f">
        <b class="fu-n">${topN(p)}</b><i class="fu-p">${AB[k0]}</i><span class="fu-t">${TIERN[T]}</span>${face(p)}
        <span class="fu-nm">${esc(court(p))}</span><span class="fu-ar">${esc(AR ? p.n : (p.a || ''))}</span>
        <span class="fu-st"><span><b>${p.per && !p.pp ? nTr : '≥' + nTr}</b>${L('titres', 'لقب')}</span><span><b>${(p.fin || []).length}</b>${L((p.fin || []).length > 1 ? 'finales' : 'finale', 'نهائي')}</span><span><b>${(p.sel || []).length}</b>${L((p.sel || []).length > 1 ? 'sélections' : 'sélection', 'منتخب')}</span></span>
        <span class="fu-d">${dec(p)}</span></span>
        <span class="fu-bk"><span class="fu-bh">${L('Palmarès', 'الألقاب')}</span><ul>${back || `<li>${L('Pas de titre connu dans nos sources', 'لا لقب معروف في مصادرنا')}</li>`}</ul><span class="fu-d">${per(p)}</span></span></button>
        <p class="on-mtt">${L('Touche la carte pour la retourner', 'المس البطاقة لتقلبها')}</p></div>
        <div class="top"><div><h4>${esc(nomP(p))}</h4>${AR ? `<div class="ar" dir="ltr">${esc(p.n)}</div>` : `<div class="ar" lang="ar" dir="rtl">${esc(p.a || '')}</div>`}<div class="on-mtt">${per(p)}</div></div></div><div class="tags">${pos}</div>${tit}${pl}${st}${mt}${fiche}${slot != null && mode != 'draft' ? `<button class="on-btn" id="onChg">${L('Changer ce joueur', 'غيّر هذا اللاعب')}</button>` : ''}`;
      const ch = $('onChg'); if (ch) ch.onclick = () => { $('onCard').close(); openPick(slot); };
      $('onFut').onclick = () => $('onFut').classList.toggle('flip');
      vu(id); $('onCard').showModal();
    }

    // ---------- album ----------
    let ALB = new Set(); try { ALB = new Set(JSON.parse(localStorage.getItem('onze_album') || '[]')); } catch (e) { }
    function vu(id) { if (ALB.has(id)) return; ALB.add(id); try { localStorage.setItem('onze_album', JSON.stringify([...ALB])); } catch (e) { } }
    function album() {
      const n = LG.filter(p => ALB.has(p.id)).length; let tr = 0; try { tr = +localStorage.getItem('onze_trophees') || 0; } catch (e) { }
      $('onAlbum').innerHTML = `<div class="on-card"><h2>${L('Ton album des légendes', 'ألبوم أساطيرك')}</h2><p>${L(`<b>${n} / ${LG.length}</b> légendes découvertes · <b>${tr}</b> trophée${tr > 1 ? 's' : ''} gagné${tr > 1 ? 's' : ''}`, `<b>${n} / ${LG.length}</b> أسطورة مكتشفة · <b>${tr}</b> لقبًا`)}</p><div class="on-bar"><i style="width:${Math.round(100 * n / LG.length)}%"></i></div>
      ${badges()}
      <p class="on-note">${L("Une légende se découvre quand tu la mets dans ton onze ou que tu ouvres sa carte. L'album reste dans ce navigateur.", 'تكتشف الأسطورة حين تضعها في تشكيلتك أو تفتح بطاقتها. يبقى الألبوم في هذا المتصفّح.')}</p>
      ${['G', 'AG', 'AD', 'DC', 'MDF', 'MO', 'AIL', 'ATT'].map(k => `<h2 style="margin-top:16px">${PLU[k]}</h2><div class="on-alb">${LG.filter(p => Object.keys(p.pos)[0] == k).sort((a, b) => debut(a) - debut(b)).map(p => ALB.has(p.id) ? `<button data-id="${p.id}"><div class="fut md ${tier(topN(p))}${p.ct || p.pt ? ' wph' : ''}">${face(p)}<b class="fu-n">${topN(p)}</b><i class="fu-p">${AB[Object.keys(p.pos)[0]]}</i></div><div class="n">${esc(court(p))}</div></button>` : `<button class="off" disabled><div class="on-disc">?</div><div class="n">${per(p)}</div></button>`).join('')}</div>`).join('')}</div>`;
    }
    function badges() {
      const gen = {}; LG.forEach(p => (p.tit || []).forEach(t => (gen[t] = gen[t] || []).push(p)));
      const G = Object.entries(gen).filter(([, v]) => v.length >= 4).sort((a, b) => a[0] < b[0] ? -1 : 1);
      const fins = [...new Set(D.finales.map(f => f.ed))].map(ed => [ed, LG.filter(p => (p.fin || []).includes(ed))]).filter(([, v]) => v.length >= 3);
      const b = (t, v, ok) => `<div class="on-badge${ok ? ' ok' : ''}"><b>${t}</b><small>${v.filter(p => ALB.has(p.id)).length} / ${v.length}</small></div>`;
      const nv = niveau(xpGet()), nOk = G.filter(([, v]) => v.every(p => ALB.has(p.id))).length + fins.filter(([, v]) => v.every(p => ALB.has(p.id))).length;
      return `<p class="on-lvl">${L('Ton niveau', 'مستواك')} : <b>${nv.nom}</b> · ${xpGet()} XP · ${L('badges', 'الأوسمة')} : <b>${nOk} / ${G.length + fins.length}</b></p>
      <h2 style="margin-top:14px">${L('Les générations championnes', 'الأجيال البطلة')}</h2><p class="on-note">${L('Découvre toutes les légendes championnes d\'une saison pour gagner son badge.', 'اكتشف كلّ أساطير الموسم البطل لتربح وسامه.')}</p>
      <div class="on-badges">${G.map(([s, v]) => b(L('Champions ', 'أبطال ') + saH(s), v, v.every(p => ALB.has(p.id)))).join('')}</div>
      <h2 style="margin-top:14px">${L('Les onze des finales africaines', 'تشكيلات النهائيات الإفريقية')}</h2>
      <div class="on-badges">${fins.map(([ed, v]) => b(L('Finale ', 'نهائي ') + saH(ed), v, v.every(p => ALB.has(p.id)))).join('')}</div>`;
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
      justAdded = new Set(xi.filter(Boolean)); xi.forEach(id => id && vu(id)); reset(); render();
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
      Rr.innerHTML = `<div class="on-tour">${L('Draft', 'القرعة')} · ${draftPos + 1} / 11 · ${s[2].map(a => LAB[a]).join(L(' ou ', ' أو '))}</div><p class="on-note">${L('Choisis un joueur parmi trois.', 'اختر لاعبًا من ثلاثة.')}</p><div class="on-draft">${c.map(p => `<button data-id="${p.id}"><div class="fut md ${tier(topN(p))}${p.ct || p.pt ? ' wph' : ''}">${face(p)}<b class="fu-n">${base(p, s[2])}</b><i class="fu-p">${AB[s[2][0]]}</i></div><div class="n">${esc(nomP(p))}</div><div class="p">${per(p)}</div></button>`).join('')}</div>`;
      Rr.querySelector('.on-draft').onclick = e => { const b = e.target.closest('button'); if (!b) return; justAdded = new Set([b.dataset.id]); xi[draftPos++] = b.dataset.id; vu(b.dataset.id); render(); draftStep(); };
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
      if (p.tit && p.tit.length && p.per && !p.pp) f.push(L(`${n} a été champion de Tunisie ${p.tit.length} fois avec l'Espérance.`, `أحرز ${n} لقب بطل تونس ${mr(p.tit.length)} مع الترجي.`));
      if (p.m) f.push(L(`${n} : ${p.m} matchs et ${p.b} buts avec l'Espérance (saisons connues depuis 2011-12, sans 2012-13 ni 2013-14).`, `${n}: ${p.m} مباراة و${p.b} هدفًا مع الترجي (المواسم المعروفة منذ ${sa('2011-12')}، دون ${sa('2012-13')} و${sa('2013-14')}).`));
      for (const x of (p.pal || []).filter(x => x[0] != 'Championnat de Tunisie')) f.push(L(`${n} a gagné la ${x[0]} ${x[2].length} fois avec l'Espérance (${x[2].join(', ')}).`, `أحرز ${n} ${x[1]} ${mr(x[2].length)} مع الترجي.`));
      if (p.per) f.push(L(`${n} a joué à l'Espérance : ${p.perp ? 'au moins ' : ''}${p.per}.`, `لعب ${n} مع الترجي: ${p.perp ? 'على الأقلّ ' : ''}${sa(p.per.replace(/depuis /g, 'منذ '))}.`));
      return f.length ? f[Math.floor(rnd() * f.length)] : '';
    }
    function btn(txt, fn, cl = 'on-btn red big') { const b = document.createElement('button'); b.className = cl; b.textContent = txt; b.onclick = () => { b.remove(); fn(); }; $('onRes').appendChild(b); smooth(b); return b; }
    function div(cls, txt) { const d = document.createElement('div'); d.className = cls; if (txt != null) d.textContent = txt; $('onRes').appendChild(d); return d; }
    function live(titre, o, home, done) {
      const me = +$('onG').textContent + boost, g = game(me, o.note, home), ev = [];
      for (let i = 0; i < g[0]; i++) ev.push({ m: 1 + Math.floor(rnd() * 90), me: 1, p: buteur() });
      for (let i = 0; i < g[1]; i++) ev.push({ m: 1 + Math.floor(rnd() * 90), me: 0, who: buteurAdv(o) });
      ev.sort((a, b) => a.m - b.m);
      const box = div('on-live tv'), H = home == 2 ? [cn(o), ME] : [ME, cn(o)];
      const lg = me => me ? `<img class="tv-lg" src="${ROOT}assets/onze-est.png" alt="">` : o.lg ? `<img class="tv-lg" src="${ROOT}assets/logos/${esc(o.lg)}.png" alt="">` : `<span class="tv-lg tv-in">${esc((cn(o) || '?').trim()[0])}</span>`;
      const T0 = home == 2 ? [lg(0), lg(1)] : [lg(1), lg(0)];
      box.innerHTML = `<div class="tv-top"><span class="on-lt">${esc(titre)}</span><span class="tv-live">● ${L('EN DIRECT', 'مباشر')}</span></div><div class="on-sb" dir="ltr" style="direction:ltr"><span class="tv-tm ${home == 2 ? '' : 'est'}">${T0[0]}<span>${esc(H[0])}</span></span><span class="tv-mid"><b class="on-sc">0 - 0</b><span class="on-mn">0'</span></span><span class="tv-tm ${home == 2 ? 'est' : ''}">${T0[1]}<span>${esc(H[1])}</span></span></div><div class="tv-goal" aria-hidden="true"></div><div class="on-ev"></div><div class="on-fact" hidden></div><button class="on-skip">${L('Passer ⏩', 'تخطَّ ⏩')}</button>`;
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
          if (!fast) { const gl = box.querySelector('.tv-goal'); gl.textContent = e.me ? L('BUT !', 'هدف!') : L('But adverse', 'هدف للمنافس'); gl.className = 'tv-goal ' + (e.me ? 'me' : 'adv'); void gl.offsetWidth; gl.classList.add('go');
            box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); if (e.me) { confetti(box); vib([60, 40, 120]); } }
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
      box.innerHTML = `<div class="on-lt">${L('Séance de tirs au but', 'ركلات الترجيح')}</div><div class="pk"><div class="pk-goal"><i class="pk-gk"></i><i class="pk-ball"></i></div><div class="pk-who"></div></div><div class="on-tb"><div><b>${ME}</b><span class="r1"></span></div><div><b>${esc(cn(o))}</b><span class="r2"></span></div></div>`;
      const gk = box.querySelector('.pk-gk'), ball = box.querySelector('.pk-ball'), who = box.querySelector('.pk-who');
      const r1 = box.querySelector('.r1'), r2 = box.querySelector('.r2'); let n = 0, a = 0, b = 0; const pa = .76 + (me - o.note) / 200, pb = .76 - (me - o.note) / 200;
      (function tir() {
        const moi = n % 2 == 0, ok = rnd() < (moi ? pa : pb); if (ok) moi ? a++ : b++;
        if (!calme) { const sx = 10 + Math.random() * 80, sy = 18 + Math.random() * 50, side = sx < 50 ? -1 : 1, gx = ok ? -side * (10 + Math.random() * 25) : (sx - 50) * .9;
          who.textContent = moi ? ME : cn(o); ball.style.transition = 'none'; gk.style.transition = 'none'; ball.style.left = '50%'; ball.style.top = '120%'; gk.style.transform = 'translateX(-50%)'; void ball.offsetWidth;
          ball.style.transition = ''; gk.style.transition = ''; ball.style.left = sx + '%'; ball.style.top = sy + '%'; gk.style.transform = `translateX(calc(-50% + ${gx}%)) rotate(${gx > 0 ? 25 : -25}deg)`;
          box.querySelector('.pk-goal').classList.toggle('in', ok); if (ok && moi) vib(80); }
        (moi ? r1 : r2).textContent += ok ? '✅' : '❌'; n++;
        const re1 = Math.max(0, 5 - Math.ceil(n / 2)), re2 = Math.max(0, 5 - Math.floor(n / 2));
        if ((n <= 10 && (a > b + re2 || b > a + re1)) || (n >= 10 && n % 2 == 0 && a != b)) { done(a > b); return; }
        setTimeout(tir, calme ? 0 : 1100);
      })();
    }
    // ---------- questions (toutes tirées des données du jeu : titres, palmarès, finales, sélections, matchs depuis 2011-12) ----------
    const XPK = 'onze_xp';
    const xpGet = () => { try { return +localStorage.getItem(XPK) || 0; } catch (e) { return 0; } };
    const xpAdd = n => { try { localStorage.setItem(XPK, xpGet() + n); } catch (e) { } };
    const NIV = [[0, L('Supporter', 'محبّ')], [300, L('Habitué de la Pelouse', 'من روّاد البلوز')], [1000, L('Connaisseur', 'عارف')], [2500, L('Historien', 'مؤرّخ')], [5000, L('Encyclopédie vivante', 'موسوعة متنقّلة')]];
    const niveau = x => { let r = NIV[0], nx = null; for (let i = 0; i < NIV.length; i++) if (x >= NIV[i][0]) { r = NIV[i]; nx = NIV[i + 1] || null; } return { nom: r[1], min: r[0], nx }; };
    const pick = (a, r) => a[Math.floor(r() * a.length)];
    const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const yr = s => +String(s).slice(0, 4);
    // carrière connue (période à l'Espérance) : [début, fin] ; « depuis » = jusqu'à aujourd'hui
    const span = p => { const t = (p.per || '') + ' ' + (p.p || ''), y = (t.match(/(19|20)\d\d/g) || []).map(Number).concat((p.tit || []).map(yr), (p.fin || []).map(yr), p.sel || []); if (!y.length) return null; return [Math.min(...y), /depuis/.test(t) ? 2026 : Math.max(...y) + 1]; };
    const loin = (p, y, d) => { const s = span(p); return !!s && (y < s[0] - 3 || y > s[1] + 3); };   // y hors de sa carrière (marge 3 ans) : réponse sûrement fausse
    const mainPos = p => Object.keys(p.pos).sort((a, b) => p.pos[b] - p.pos[a])[0];
    const cup = p => (p.pal || []).find(x => x[0] == 'Coupe de Tunisie');
    const nums = (k, r, min = 0) => shuf([...new Set([k + 1, k + 2, k - 1, k - 2, k + 3].filter(x => x > min))], r).slice(0, 2).concat([k]);
    function makeQ(r, kinds) {
      const T = {
        titn() { const c = LG.filter(p => p.per && !p.pp && p.tit && p.tit.length), p = pick(c, r), k = p.tit.length;
          return { p, q: L(`Combien de fois ${nomP(p)} a-t-il été champion de Tunisie avec l'Espérance ?`, `كم مرّة أحرز ${nomP(p)} لقب بطل تونس مع الترجي؟`), ch: nums(k, r).map(String), good: String(k),
            ex: L(`${nomP(p)} : champion ${k} fois (${p.tit.join(', ')}).`, `${nomP(p)}: بطل ${mr(k)} (${p.tit.map(sa).join('، ')}).`) }; },
        tits() { const c = LG.filter(p => p.tit && p.tit.length), p = pick(c, r), good = pick(p.tit, r);
          const all = [...new Set(LG.flatMap(x => x.tit || []))].filter(v => !p.tit.includes(v) && ((p.per && !p.pp) || loin(p, yr(v), 3)));
          if (all.length < 2) return null;
          return { p, q: L(`Lors de quelle saison ${nomP(p)} a-t-il été champion de Tunisie avec l'Espérance ?`, `في أيّ موسم أحرز ${nomP(p)} لقب بطل تونس مع الترجي؟`), ch: shuf(all, r).slice(0, 2).concat([good]), good, sai: 1,
            ex: L(`Ses titres : ${p.tit.join(', ')}.`, `ألقابه: ${p.tit.map(sa).join('، ')}.`) }; },
        cupn() { const c = LG.filter(p => p.per && !p.pp && cup(p)), p = c.length && pick(c, r); if (!p) return null; const v = cup(p)[2], k = v.length;
          return { p, q: L(`Combien de Coupes de Tunisie ${nomP(p)} a-t-il gagnées avec l'Espérance ?`, `كم كأس تونس أحرز ${nomP(p)} مع الترجي؟`), ch: nums(k, r).map(String), good: String(k),
            ex: L(`${k} Coupe${k > 1 ? 's' : ''} de Tunisie (${v.join(', ')}).`, `كأس تونس ${mr(k)} (${v.map(sa).join('، ')}).`) }; },
        champ() { const s = pick([...new Set(LG.flatMap(x => x.tit || []))], r), y = yr(s), ok = LG.filter(p => (p.tit || []).includes(s)), no = LG.filter(p => !(p.tit || []).includes(s) && loin(p, y));
          if (!ok.length || no.length < 2) return null; const p = pick(ok, r), d = shuf(no, r).slice(0, 2);
          return { p, q: L(`Lequel de ces joueurs a été champion de Tunisie avec l'Espérance en ${s} ?`, `أيّ هؤلاء اللاعبين أحرز لقب البطولة مع الترجي في ${sa(s)}؟`), ch: d.map(nomP).concat([nomP(p)]), good: nomP(p),
            ex: L(`${nomP(p)} était dans l'équipe championne de ${s}.`, `${nomP(p)} كان ضمن الترجي البطل في ${sa(s)}.`) }; },
        fin() { const c = LG.filter(p => p.fin && p.fin.length), p = pick(c, r), ed = pick(p.fin, r), y = yr(ed), m = D.finales.find(f => f.ed == ed), o = isE(m.h) ? m.a : m.h;
          const no = LG.filter(x => !(x.fin || []).includes(ed) && loin(x, y)); if (no.length < 2) return null;
          return { p, q: L(`Lequel de ces joueurs était titulaire en finale de la Ligue des champions ${ed} contre ${cnt(o)} ?`, `أيّ هؤلاء اللاعبين كان أساسيًّا في نهائي رابطة الأبطال ${sa(ed)} ضدّ ${cnt(o)}؟`), ch: shuf(no, r).slice(0, 2).map(nomP).concat([nomP(p)]), good: nomP(p),
            ex: L(`${nomP(p)} a joué la finale ${ed}` + (D.won.includes(ed) ? ', gagnée par l\'Espérance.' : '.'), `لعب ${nomP(p)} نهائي ${sa(ed)}` + (D.won.includes(ed) ? '، وفاز به الترجي.' : '.')) }; },
        mate() { const c = D.liens.filter(l => l[2] == 'c'), l = pick(c, r), a = byId[l[0]], b = byId[l[1]]; if (!a || !b) return null; const [p, q2] = r() < .5 ? [a, b] : [b, a];
          const sp = span(p); if (!sp) return null; const no = LG.filter(x => { const s2 = span(x); return x.id != p.id && !(LK[p.id] && LK[p.id][x.id]) && s2 && (s2[1] < sp[0] - 2 || s2[0] > sp[1] + 2); }); if (no.length < 2) return null;
          return { p, q: L(`Avec lequel de ces joueurs ${nomP(p)} a-t-il été champion de Tunisie ?`, `مع أيّ هؤلاء اللاعبين أحرز ${nomP(p)} لقب البطولة؟`), ch: shuf(no, r).slice(0, 2).map(nomP).concat([nomP(q2)]), good: nomP(q2),
            ex: L(`Champions ensemble en ${l[3]}${l[4] > 1 ? ` (${l[4]} titres en commun)` : ''}.`, `بطلان معًا في ${sa(l[3])}${l[4] > 1 ? ` (${l[4]} ألقاب مشتركة)` : ''}.`) }; },
        sel() { const c = LG.filter(p => p.sel && p.sel.length), p = pick(c, r), good = pick(p.sel, r);
          const sp = span(p), ys = []; for (let y = 1936; y <= 2026; y++) if (p.sel.every(s => Math.abs(s - y) >= 6) && (!sp || y < sp[0] - 2 || y > sp[1] + 2)) ys.push(y); if (ys.length < 2) return null;
          return { p, q: L(`En quelle année ${nomP(p)}, joueur de l'Espérance, a-t-il été appelé en sélection de Tunisie ?`, `في أيّ سنة دُعي ${nomP(p)}، لاعب الترجي، إلى منتخب تونس؟`), ch: shuf(ys, r).slice(0, 2).map(String).concat([String(good)]), good: String(good),
            ex: L(`Sélectionné en ${p.sel.join(', ')} (livre du Dr Dhifallah et listes des tournois).`, `دُعي إلى المنتخب في ${p.sel.join('، ')}.`) }; },
        qui() { const c = LG.filter(p => (p.per || p.p) && ((p.tit && p.tit.length) || (p.sel && p.sel.length))), p = pick(c, r), mp = mainPos(p);
          const no = shuf(LG.filter(x => x.id != p.id && mainPos(x) == mp && Math.abs(debut(x) - debut(p)) >= 8), r).slice(0, 2); if (no.length < 2) return null;
          const ind = [L(`Je suis ${LAB[mp].toLowerCase()}.`, `ألعب في مركز ${LAB[mp]}.`), L(`J'ai joué à l'Espérance : ${p.perp ? 'au moins ' : ''}${p.per || p.p}.`, `لعبت مع الترجي: ${p.perp ? 'على الأقلّ ' : ''}${sa((p.per || p.p).replace(/depuis /g, 'منذ ').replace(/^champion /, 'بطل '))}.`)];
          if (p.tit && p.tit.length) ind.push(p.per && !p.pp ? L(`Champion de Tunisie ${p.tit.length} fois, dont ${p.tit[0]}.`, `بطل تونس ${mr(p.tit.length)}، أوّلها ${sa(p.tit[0])}.`) : L(`Champion de Tunisie en ${p.tit[0]}.`, `بطل تونس في ${sa(p.tit[0])}.`));
          else ind.push(L(`Appelé en sélection de Tunisie en ${p.sel[0]}.`, `دُعيت إلى منتخب تونس سنة ${p.sel[0]}.`));
          return { p, qui: ind, q: L('Qui suis-je ?', 'من أنا؟'), ch: no.map(nomP).concat([nomP(p)]), good: nomP(p), ex: L(`C'était ${nomP(p)}.`, `إنّه ${nomP(p)}.`) }; }
      };
      const ks = kinds || Object.keys(T);
      for (let n = 0; n < 40; n++) { try { const q = T[pick(ks, r)](); if (q && new Set(q.ch).size == q.ch.length) { q.ch = shuf(q.ch, r); return q; } } catch (e) { } }
      return T.titn();
    }
    // affichage d'une question ; opts : {pts, temps, onAnswer(ok, q)}
    let serie = 0;
    function poseQ(host, q, opts) {
      const box = document.createElement('div'); box.className = 'on-quiz' + (q.qui ? ' qui' : ''); host.appendChild(box);
      const lab = c => q.sai ? saH(c) : esc(c);
      let lv = 1;
      box.innerHTML = `<div class="on-qh"><span>${opts.titre || L('Question bonus', 'سؤال المكافأة')}</span>${serie > 1 ? `<span class="on-serie${serie >= 3 ? ' hot' : ''}">🔥 ${serie}</span>` : ''}</div>
        <p class="on-qq">${esc(q.q)}</p>${q.qui ? `<ol class="on-ind">${q.qui.map((t, i) => `<li${i ? ' hidden' : ''}>${esc(t)}</li>`).join('')}</ol><button class="on-btn on-plus">${L('Un autre indice', 'مؤشّر آخر')}</button>` : ''}
        ${opts.temps ? `<div class="on-ring"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" class="bg"/><circle cx="20" cy="20" r="17" class="fg"/></svg><b>${opts.temps}</b></div>` : ''}<div class="on-ch">${q.ch.map(c => `<button data-c="${esc(c)}">${lab(c)}</button>`).join('')}</div>
        ${opts.aide ? `<div class="on-note">${opts.aide}</div>` : ''}${opts.passer ? `<button class="on-skip">${L('Passer la question', 'تخطَّ السؤال')}</button>` : ''}`;
      smooth(box);
      const plus = box.querySelector('.on-plus');
      if (plus) plus.onclick = () => { const li = box.querySelectorAll('.on-ind li'); if (lv < li.length) li[lv++].hidden = false; if (lv >= li.length) plus.remove(); };
      let fini = false, t0 = Date.now(), tmr = null;
      const bar = box.querySelector('.on-ring .fg'), sec = box.querySelector('.on-ring b'); let tic = null;
      if (bar) { bar.style.animationDuration = opts.temps + 's'; tmr = setTimeout(() => repond(null), opts.temps * 1000);
        tic = setInterval(() => { const r = Math.max(0, Math.ceil(opts.temps - (Date.now() - t0) / 1000)); sec.textContent = r; box.querySelector('.on-ring').classList.toggle('low', r <= 5); }, 250); }
      function repond(bt) {
        if (fini) return; fini = true; clearTimeout(tmr); clearInterval(tic); if (bar) bar.style.animationPlayState = 'paused';
        const sk = box.querySelector('.on-skip'); if (sk) sk.remove(); if (plus && plus.isConnected) plus.remove();
        box.querySelectorAll('.on-ind li').forEach(li => li.hidden = false);
        if (bt && bt.classList.contains('on-skip')) return opts.onAnswer(null, q, 0);
        const ok = !!bt && bt.dataset.c == q.good;
        if (bt) bt.classList.add(ok ? 'ok' : 'ko'); box.querySelector(`[data-c="${CSS.escape(q.good)}"]`).classList.add('ok');
        serie = ok ? serie + 1 : 0;
        const reste = opts.temps ? Math.max(0, 1 - (Date.now() - t0) / (opts.temps * 1000)) : 0;
        const pts = ok ? Math.round((q.qui ? [150, 100, 60][lv - 1] : 100) + 50 * reste + 10 * Math.min(serie - 1, 5)) : 0;
        if (ok) { const n0 = niveau(xpGet()).nom; xpAdd(10 + Math.round(pts / 10)); const n1 = niveau(xpGet()).nom; if (n1 != n0) lvlUp(n1); if (serie >= 3) box.classList.add('fire'); }
        const r = document.createElement('div'); r.className = 'on-rep ' + (ok ? 'ok' : 'ko');
        r.innerHTML = `<b>${ok ? L('Bonne réponse !', 'إجابة صحيحة!') : bt ? L('Raté.', 'خطأ.') : L('Temps écoulé.', 'انتهى الوقت.')}</b> ${esc(q.ex)}${opts.ptsTxt && ok ? ` <span class="on-pts">+${pts}</span>` : ''}`;
        const a = document.createElement('button'); a.className = 'on-btn'; a.textContent = L('Sa carte', 'بطاقته') + ' · ' + nomP(q.p); a.onclick = ev => { ev.stopPropagation(); carte(q.p.id); }; r.appendChild(a);
        box.appendChild(r); vu(q.p.id); opts.onAnswer(ok, q, pts);
      }
      box.querySelector('.on-ch').onclick = e => { const b = e.target.closest('button[data-c]'); if (b) repond(b); };
      const sk = box.querySelector('.on-skip'); if (sk) sk.onclick = () => repond(sk);
    }
    function lvlUp(nom) {
      const d = document.createElement('div'); d.className = 'on-lvup'; d.innerHTML = `<b>${L('Niveau supérieur !', 'مستوى جديد!')}</b><span>${esc(nom)}</span>`;
      document.getElementById('onze').appendChild(d); confetti(d, 60); vib([80, 60, 160]); setTimeout(() => d.classList.add('out'), 2200); setTimeout(() => d.remove(), 2800);
    }
    function quiz(done) {
      const q = makeQ(rnd);
      poseQ($('onRes'), q, { passer: 1, aide: L('Bonne réponse : +1 à la note de ton équipe pour le prochain match. Mauvaise réponse : -1.', 'إجابة صحيحة: +1 لعلامة فريقك في المباراة القادمة. إجابة خاطئة: -1.'),
        onAnswer: ok => { const n = document.createElement('div'); n.className = 'on-note'; n.innerHTML = ok == null ? '' : ok ? L('<b>+1</b> pour le prochain match.', '<b>+1</b> للمباراة القادمة.') : L('<b>-1</b> pour le prochain match.', '<b>-1</b> للمباراة القادمة.'); $('onRes').appendChild(n); done(ok); } });
    }

    // ---------- le grand quiz (mode à part) ----------
    function quizMode(jour) {
      const S = $('onQuiz'), r = jour ? seed('quiz' + JOUR) : Math.random, N = 10; let i = 0, sc = 0, bons = 0; serie = 0;
      const best = (() => { try { return JSON.parse(localStorage.getItem('onze_quiz') || '{}'); } catch (e) { return {}; } })();
      S.innerHTML = `<div class="on-card on-qz"><div class="on-qzh"><h2>${jour ? L(`Le quiz du jour · ${JFR}`, `اختبار اليوم · ${sa(JFR)}`) : L('Quiz des légendes', 'اختبار الأساطير')}</h2><div class="on-qzs"><span id="onQn" dir="ltr">1 / ${N}</span><b id="onQs">0</b></div></div><div class="on-bar"><i id="onQb" style="width:0"></i></div><div id="onQz"></div></div>`;
      const H = $('onQz'), vus = new Set();
      function suivante() {
        if (i >= N) return finQ();
        $('onQn').textContent = `${i + 1} / ${N}`; $('onQb').style.width = (100 * i / N) + '%';
        H.innerHTML = ''; let q; for (let k = 0; k < 8; k++) { q = makeQ(r, i % 4 == 3 ? ['qui'] : null); if (!vus.has(q.p.id)) break; } vus.add(q.p.id);
        poseQ(H, q, { titre: q.qui ? L('Qui suis-je ? · moins d\'indices = plus de points', 'من أنا؟ · مؤشّرات أقلّ = نقاط أكثر') : L('Question', 'سؤال') + ' ' + (i + 1), temps: 20, ptsTxt: 1,
          onAnswer: (ok, q, pts) => { sc += pts; if (ok) bons++; $('onQs').textContent = sc; i++;
            const b = document.createElement('button'); b.className = 'on-btn red big'; b.textContent = i < N ? L('Question suivante ▶', 'السؤال التالي ◀') : L('Voir mon score', 'شاهد نتيجتي'); b.onclick = suivante; H.appendChild(b); smooth(b); } });
      }
      function finQ() {
        $('onQb').style.width = '100%'; const k = jour ? 'j' + JOUR : 'libre', rec = sc > (best[k] || 0); if (rec) { best[k] = sc; try { localStorage.setItem('onze_quiz', JSON.stringify(best)); } catch (e) { } }
        const x = xpGet(), nv = niveau(x);
        const txt = L(`${jour ? `Quiz du jour ${JFR}` : 'Quiz des légendes'} de l'Espérance : ${bons}/${N} bonnes réponses, ${sc} points. Niveau : ${nv.nom}.`, `${jour ? `اختبار اليوم ${JFR}` : 'اختبار أساطير الترجي'}: ${bons}/${N} إجابات صحيحة، ${sc} نقطة. المستوى: ${nv.nom}.`);
        H.innerHTML = `<div class="on-verdict ${bons >= 6 ? 'win' : 'out'}"><span dir="ltr">${bons}/${N}</span> · ${sc} ${L('points', 'نقطة')}${rec ? L(' · nouveau record !', ' · رقم قياسي جديد!') : ''}</div>
          <p class="on-lvl">${L('Ton niveau', 'مستواك')} : <b>${nv.nom}</b> · ${x} XP${nv.nx ? ` · ${L('prochain niveau', 'المستوى القادم')} : ${nv.nx[1]} (${nv.nx[0]} XP)` : ''}</p>
          <div class="on-bar"><i style="width:${nv.nx ? Math.round(100 * (x - nv.min) / (nv.nx[0] - nv.min)) : 100}%"></i></div>
          <div class="on-tools"><a class="on-btn gold" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + ' ' + location.origin + location.pathname + '?m=quiz' + (jour ? 'j' : ''))}">WhatsApp</a><button class="on-btn red" id="onQr">${L('Rejouer', 'أعد')}</button>${jour ? '' : `<button class="on-btn" id="onQj">${L('Le quiz du jour', 'اختبار اليوم')}</button>`}</div>
          <p class="on-note">${L('Le quiz du jour est le même pour tout le monde : compare ton score avec tes amis. Les questions viennent des données du site (titres, finales, sélections, matchs depuis 2011-12).', 'اختبار اليوم نفسه للجميع: قارن نتيجتك بأصدقائك. الأسئلة مأخوذة من معطيات الموقع (الألقاب، النهائيات، المنتخب، المباريات منذ 2011-12).')}</p>`;
        smooth(H); $('onQr').onclick = () => quizMode(jour); const j = $('onQj'); if (j) j.onclick = () => quizMode(true);
      }
      S.querySelector('.on-qz').insertAdjacentHTML('afterbegin', ''); suivante();
    }
    window.__onzeQ = n => Array.from({ length: n }, () => { const q = makeQ(Math.random); return [q.q, q.qui, q.ch, q.good, q.ex]; });
    function quizIntro() {
      const x = xpGet(), nv = niveau(x); let b = {}; try { b = JSON.parse(localStorage.getItem('onze_quiz') || '{}'); } catch (e) { }
      $('onQuiz').innerHTML = `<div class="on-card on-qz"><h2>${L('Quiz des légendes', 'اختبار الأساطير')}</h2>
        <p>${L('10 questions sur les légendes de l\'Espérance : titres, finales, sélections, coéquipiers, et des « Qui suis-je ? ». Réponds vite : 20 secondes par question, bonus de rapidité et de série.', '10 أسئلة عن أساطير الترجي: الألقاب، النهائيات، المنتخب، الزملاء، و«من أنا؟». أجب بسرعة: 20 ثانية لكلّ سؤال، مع مكافأة للسرعة وللسلسلة.')}</p>
        <div class="on-qzm"><button class="on-btn red big" id="onQj">${L(`Le quiz du jour · ${JFR}`, `اختبار اليوم · ${sa(JFR)}`)}${b['j' + JOUR] ? ` · ${L('ton score', 'نتيجتك')} ${b['j' + JOUR]}` : ''}</button><button class="on-btn big" id="onQl">${L('Quiz libre', 'اختبار حرّ')}${b.libre ? ` · ${L('record', 'رقمك')} ${b.libre}` : ''}</button></div>
        <p class="on-lvl">${L('Ton niveau', 'مستواك')} : <b>${nv.nom}</b> · ${x} XP</p><div class="on-bar"><i style="width:${nv.nx ? Math.round(100 * (x - nv.min) / (nv.nx[0] - nv.min)) : 100}%"></i></div>
        <p class="on-note">${L('Tu gagnes aussi de l\'XP avec les questions bonus des compétitions.', 'تربح نقاط الخبرة أيضًا بأسئلة المكافأة في المسابقات.')}</p></div>`;
      $('onQj').onclick = () => quizMode(true); $('onQl').onclick = () => quizMode(false);
    }
    const tag = b => b === true ? L(' (bonus +1)', ' (مكافأة +1)') : b === false ? L(' (malus -1)', ' (عقوبة -1)') : '';
    const setB = b => { boost = b === true ? 1 : b === false ? -1 : 0; };
    function fin(gagne, txt) {
      lastRes = { g: gagne, c: mode == 'histoire' ? 'f' : comp };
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
    $('onIntro').onclick = e => { const g = e.target.closest('[data-go]'); if (g) { setMode('quiz'); quizMode(true); return; } const li = e.target.closest('li.lg'); if (li) carte(li.dataset.id); };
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
    function fadeIn() { ['onJeu', 'onAlbum', 'onHist', 'onQuiz', 'onIntro'].forEach(id => { const e = $(id); if (e && !e.hidden) { e.classList.remove('on-in'); void e.offsetWidth; e.classList.add('on-in'); } }); }
    function setMode(m) {
      setTimeout(fadeIn, 0);
      const mm = m == 'histoire2' ? 'histoire' : m; mode = mm; rnd = Math.random;
      $('onNav').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m == mm));
      const jeu = m != 'album' && m != 'histoire' && m != 'quiz';
      $('onJeu').hidden = !jeu; $('onAlbum').hidden = m != 'album'; $('onHist').hidden = m != 'histoire'; $('onQuiz').hidden = m != 'quiz';
      $('onTools').hidden = m == 'draft'; $('onCompBox').hidden = m == 'defi' || m == 'histoire2'; reset();
      const I = {
        libre: L('<b>Composer</b><br>Choisis tes 11 légendes poste par poste, ou tire un onze au hasard. Option « Budget » : chaque joueur coûte sa note, 950 points pour 11.', '<b>التشكيل</b><br>اختر أساطيرك الأحد عشر مركزًا بمركز، أو اسحب تشكيلة عشوائية. خيار «الميزانية»: كلّ لاعب يكلّف علامته، 950 نقطة لأحد عشر لاعبًا.') + `<button class="on-btn gold on-qcta" data-go="quiz">${L('Nouveau : le quiz du jour, 10 questions, même quiz pour tout le monde ▶', 'جديد: اختبار اليوم، 10 أسئلة، الاختبار نفسه للجميع ◀')}</button>`,
        draft: L('<b>Draft</b><br>À chaque poste, trois légendes tirées au sort : tu en gardes une. Chaque partie est différente.', '<b>القرعة</b><br>في كلّ مركز ثلاث أساطير بالقرعة: تحتفظ بواحدة. كلّ مباراة مختلفة.'),
        defi: L(`<b>Défi du jour · ${JFR}</b><br>${DEF.t}. Compétition imposée : ${NC[DCOMP]}. Tout le monde a le même défi aujourd'hui : partage ton résultat !`, `<b>تحدّي اليوم · ${sa(JFR)}</b><br>${DEF.t}. المسابقة المفروضة: ${NC[DCOMP]}. للجميع التحدّي نفسه اليوم: شارك نتيجتك!`)
      };
      $('onIntro').hidden = m == 'album' || m == 'histoire' || m == 'quiz'; $('onIntro').innerHTML = m == 'histoire2' ? histIntro() : I[m] || '';
      if (m == 'album') album(); if (m == 'histoire') hist(); if (m == 'quiz') { quizIntro(); return; }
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
    // Image à poster : 1080 x 1350, en arabe (version arabe) ou en anglais (version française) — jamais en français (règle des visuels)
    const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
    $('onImg').onclick = async () => {
      const E = !AR, T = (en, ar) => E ? en : ar;
      const FA = "'Noto Naskh Arabic','Amiri',serif", FT = E ? "'Source Sans 3',sans-serif" : FA;
      try { await Promise.all([document.fonts.load("40px Anton"), document.fonts.load("700 40px 'Playfair Display'"), document.fonts.load(`700 40px ${FA}`), document.fonts.load("700 30px 'Source Sans 3'")]); } catch (e) { }
      const [est, ta] = await Promise.all([loadImg(ROOT + 'assets/onze-est.png'), loadImg(ROOT + 'assets/brand/logo-192.png')]);
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
      // nuit de stade
      let g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0b1220'); g.addColorStop(.5, '#070b14'); g.addColorStop(1, '#05070c'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
      [[160, 120], [920, 120]].forEach(([fx, fy]) => { const r = x.createRadialGradient(fx, fy, 0, fx, fy, 520); r.addColorStop(0, 'rgba(255,248,220,.32)'); r.addColorStop(1, 'rgba(255,248,220,0)'); x.fillStyle = r; x.fillRect(0, 0, 1080, 1350); });
      // en-tête
      if (est) x.drawImage(est, 56, 30, 96, 117);
      if (ta) x.drawImage(ta, 928, 38, 96, 96);
      x.textAlign = 'center'; x.fillStyle = '#E5AE0B';
      x.font = E ? "400 76px Anton" : `700 70px ${FA}`; x.fillText(T('MY LEGENDS XI', 'تشكيلة أساطيري'), 540, 100);
      x.fillStyle = '#F3EBDD'; x.font = `700 30px ${FT}`; if (E) x.fillText('Espérance Sportive de Tunis · ' + form, 540, 145); else { x.direction = 'ltr'; x.fillText(form + ' · الترجي الرياضي التونسي', 540, 145); x.direction = 'inherit'; }
      // terrain
      const P = { x: 70, y: 175, w: 940, h: 945 };
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(P.x, P.y, P.w, P.h, 26) : x.rect(P.x, P.y, P.w, P.h); x.clip();
      for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#10361f' : '#143f24'; x.fillRect(P.x, P.y + i * P.h / 13, P.w, P.h / 13 + 1); }
      const v = x.createRadialGradient(540, P.y + P.h / 2, 200, 540, P.y + P.h / 2, 700); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(P.x, P.y, P.w, P.h);
      x.restore();
      x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 4; x.strokeRect(P.x + 22, P.y + 22, P.w - 44, P.h - 44);
      x.beginPath(); x.moveTo(P.x + 22, P.y + P.h / 2); x.lineTo(P.x + P.w - 22, P.y + P.h / 2); x.stroke(); x.beginPath(); x.arc(540, P.y + P.h / 2, 84, 0, 7); x.stroke();
      x.strokeRect(P.x + P.w * .28, P.y + P.h - 22 - P.h * .13, P.w * .44, P.h * .13); x.strokeRect(P.x + P.w * .28, P.y + 22, P.w * .44, P.h * .13);
      const pt = s => [P.x + s[0] / 100 * P.w, P.y + (6 + s[1] * .88) / 100 * P.h];
      liensXI().forEach(([i, j, l]) => { const [ax, ay] = pt(F[form][i]), [bx, by] = pt(F[form][j]); x.strokeStyle = l[0] == 'c' ? 'rgba(245,200,66,.95)' : 'rgba(255,255,255,.5)'; x.lineWidth = l[0] == 'c' ? 6 : 4; x.shadowColor = l[0] == 'c' ? '#F5C842' : 'transparent'; x.shadowBlur = l[0] == 'c' ? 14 : 0; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); });
      x.shadowBlur = 0;
      const PH = await Promise.all(F[form].map((s, i) => { const p = byId[xi[i]]; return p.ct ? loadImg(ROOT + 'assets/cut/' + p.ct + '.webp').then(im => im && ['c', im]) : p.pt ? loadImg(ROOT + 'assets/pt/' + p.pt + '.jpg').then(im => im && ['p', im]) : null; }));
      const COL = { ic: ['#7a0d14', '#B5121B', '#F5C842'], or: ['#8a6400', '#E5AE0B', '#FFF1B8'], ag: ['#6d7478', '#C9CED1', '#ffffff'], br: ['#5e3a1d', '#B87333', '#F0C9A0'] };
      const ls = liensXI();
      F[form].forEach((s, i) => {
        const p = byId[xi[i]], [cx, cy] = pt(s), tr = tier(topN(p)), [c0, c1, c2] = COL[tr], w = 114, h = 144, ph = PH[i];
        x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 18; x.shadowOffsetY = 6;
        const gg = x.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); gg.addColorStop(0, c2); gg.addColorStop(.45, c1); gg.addColorStop(1, c0); x.fillStyle = gg;
        x.beginPath(); const r0 = 14; x.moveTo(cx - w / 2 + r0, cy - h / 2); x.lineTo(cx + w / 2 - r0, cy - h / 2); x.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy - h / 2 + r0); x.lineTo(cx + w / 2, cy + h / 2 - 24); x.lineTo(cx, cy + h / 2); x.lineTo(cx - w / 2, cy + h / 2 - 24); x.lineTo(cx - w / 2, cy - h / 2 + r0); x.quadraticCurveTo(cx - w / 2, cy - h / 2, cx - w / 2 + r0, cy - h / 2); x.fill(); x.restore();
        if (ph) {   // photo : détourée (tête et épaules) ou portrait encadré
          x.save(); x.beginPath(); x.moveTo(cx - w / 2 + 14, cy - h / 2); x.lineTo(cx + w / 2 - 14, cy - h / 2); x.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy - h / 2 + 14); x.lineTo(cx + w / 2, cy + h / 2 - 24); x.lineTo(cx, cy + h / 2); x.lineTo(cx - w / 2, cy + h / 2 - 24); x.closePath(); x.clip();
          const im = ph[1];
          if (ph[0] == 'c') { const bx = cx - w / 2 + w * .14, by = cy - h / 2 + h * .03, bw = w * .86, bh = h * .82, k = Math.min(bw / im.width, bh / im.height), dw = im.width * k, dh = im.height * k;
            x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.drawImage(im, bx + (bw - dw) / 2, by + bh - dh, dw, dh); }
          else { const bx = cx - w / 2 + w * .30, by = cy - h / 2 + h * .08, bw = w * .63, bh = h * .73, k = Math.max(bw / im.width, bh / im.height), sw = bw / k, sh = bh / k;
            x.drawImage(im, (im.width - sw) / 2, (im.height - sh) * .2, sw, sh, bx, by, bw, bh); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; x.strokeRect(bx, by, bw, bh); }
          x.restore();
        }
        const ink = tr == 'ic' ? '#fff' : '#1a120c';
        x.textAlign = 'left'; x.font = '400 40px Anton'; if (ph) { x.lineWidth = 5; x.strokeStyle = tr == 'ic' ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.7)'; x.strokeText(String(base(p, s[2]) + bonus(i, ls)), cx - w / 2 + 11, cy - h / 2 + 44); }
        x.fillStyle = ink; x.fillText(String(base(p, s[2]) + bonus(i, ls)), cx - w / 2 + 11, cy - h / 2 + 44);
        x.font = '700 19px "Source Sans 3"'; x.fillText(E ? ({ G: 'GK', AG: 'LB', AD: 'RB', DC: 'CB', MDF: 'DM', MO: 'AM', AIL: 'W', ATT: 'ST' }[s[2][0]]) : AB[s[2][0]], cx - w / 2 + 12, cy - h / 2 + 66);
        x.textAlign = 'center'; if (!ph) { x.font = '400 44px Anton'; x.fillText(ini(p), cx + 12, cy + 20); }
        const nm = E ? (() => { const w0 = p.n.replace(/«[^»]*»/g, '').trim().split(/\s+/), n = w0.length; return n > 2 && /^(ben|bel|el|ould|abdel|ibn)$/i.test(w0[n - 2]) ? w0[n - 2] + ' ' + w0[n - 1] : w0[n - 1]; })() : court(p);
        x.font = `700 ${E ? 27 : 29}px ${FT}`; x.lineWidth = 7; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(nm, cx, cy + h / 2 + 32); x.fillStyle = '#fff'; x.fillText(nm, cx, cy + h / 2 + 32);
      });
      // bandeau du bas
      const box = (bx, val, lab) => { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(bx - 150, 1135, 300, 110); x.fillStyle = '#E5AE0B'; x.font = '400 58px Anton'; x.fillText(val, bx, 1200); x.fillStyle = '#cfc3b2'; x.font = `700 24px ${FT}`; x.fillText(lab, bx, 1234); };
      x.textAlign = 'center'; box(220, $('onG').textContent, T('RATING', 'العلامة')); box(540, String(ENT), T('CHEMISTRY', 'الانسجام'));
      const res = lastRes ? (lastRes.g ? T(lastRes.c == 'f' ? 'FINAL WON' : 'CHAMPIONS', lastRes.c == 'f' ? 'فاز بالنهائي' : 'بطل') : T('ELIMINATED', 'خرج من المسابقة')) : T('READY TO PLAY', 'جاهز للّعب');
      x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(710, 1135, 300, 110); x.fillStyle = lastRes && lastRes.g ? '#E5AE0B' : '#F3EBDD'; x.font = E ? '400 40px Anton' : `700 36px ${FA}`; x.fillText(res, 860, 1196);
      x.fillStyle = '#cfc3b2'; x.font = `700 22px ${FT}`; x.fillText(lastRes ? (lastRes.c == 'uefa' ? T('Europe CL simulation', 'محاكاة أبطال أوروبا') : lastRes.c == 'caf' ? T('Africa CL simulation', 'محاكاة أبطال إفريقيا') : T('historic final', 'نهائي تاريخي')) : ' ', 860, 1234);
      x.fillStyle = '#E5AE0B'; x.font = "700 40px 'Source Sans 3'"; x.fillText('tarajiarchives.com', 540, 1310);
      const url = c.toDataURL('image/png'); $('onPrev').src = url; $('onPrev').hidden = false;
      const a = document.createElement('a'); a.download = E ? 'my-legends-xi.png' : 'tashkilat-al-asatir.png'; a.href = url; document.body.appendChild(a); a.click(); a.remove();
      $('onMsg').textContent = L('Image 1080 x 1350 téléchargée (en anglais), prête à poster.', 'تمّ تنزيل الصورة (1080 × 1350)، جاهزة للنشر.');
    };
    const u = U0;
    if (u.get('f') && F[u.get('f')]) { form = u.get('f'); const ids = (u.get('xi') || '').split(','); if (ids.length == 11 && ids.every(i => !i || byId[i])) xi = ids.map(i => i || null); }
    const mq = u.get('m'); setMode(mq == 'quiz' || mq == 'quizj' ? 'quiz' : 'libre'); if (mq == 'quizj') quizMode(true);
  }
})();
