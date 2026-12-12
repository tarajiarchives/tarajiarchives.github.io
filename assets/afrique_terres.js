/* Taraji Archives — Terres de conquête : bilan à l'extérieur par pays (LdC depuis 1994), carte par club + comparaison */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#trMap1')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  const pc = x => Math.round(100 * x) + (AR ? '%' : ' %');
  fetch((window.TA_ROOT || '') + 'assets/data/terres.json', { cache: 'no-cache' }).then(r => r.json()).then(J => {
    const nom = c => (J.noms[c] || [c, c])[AR ? 1 : 0];
    const pn = p => AR ? (J.pays[p] || [0, p])[1] : p;
    const byCode = {};
    Object.entries(J.pays).forEach(([fr, v]) => { if (v[0]) byCode[v[0]] = fr; });
    const ids = Object.keys(J.clubs).sort((a, b) => (J.top.indexOf(a) + 1 || 99) - (J.top.indexOf(b) + 1 || 99) || nom(a).localeCompare(nom(b)));
    const opt = c => `<option value="${c}">${esc(nom(c))}</option>`;
    const s1 = $('#trClub'), s2 = $('#trCmp');
    s1.innerHTML = ids.map(opt).join(''); s2.innerHTML += ids.map(opt).join('');
    const q = new URLSearchParams(location.search);
    s1.value = J.clubs[q.get('club')] ? q.get('club') : 'esperance-tunis';
    if (J.clubs[q.get('vs')]) s2.value = q.get('vs');
    const tot = c => Object.values(J.clubs[c]).reduce((a, x) => [a[0] + x[0], a[1] + x[1], a[2] + x[2], a[3] + x[3]], [0, 0, 0, 0]);
    const svg = (c, box) => {
      const T = J.clubs[c];
      box.innerHTML = `<svg viewBox="0 0 ${J.carte.w} ${J.carte.h}" dir="ltr" style="direction:ltr" role="img">` + Object.entries(J.carte.p).map(([code, d]) => {
        const fr = byCode[code], x = fr && T[fr];
        let cls = 'n', st = '';
        if (x) { if (x[1] > 0) { cls = 'g'; st = ` style="--t:${(x[1] / x[0]).toFixed(2)}"`; } else cls = 'r'; }
        return `<path d="${d}" data-p="${fr || ''}" class="${cls}"${st}><title>${esc(fr ? pn(fr) : code)}${x ? ` : ${x[0]} / ${x[1]}` : ''}</title></path>`;
      }).join('') + '</svg>';
    };
    const cap = (c, el) => { const t = tot(c); el.innerHTML = `<b>${esc(nom(c))}</b> · ${t[0]} ${L('matchs', 'مباراة')} · ${pc(t[1] / t[0])} ${L('de victoires', 'انتصارات')} · ${Object.keys(J.clubs[c]).length} ${L('pays', 'دولة')}`; };
    const detail = p => {
      const rows = [s1.value, s2.value].filter(Boolean).map(c => {
        const x = J.clubs[c][p];
        if (!x) return `<h3>${esc(nom(c))}</h3><p>${L('Jamais joué dans ce pays (depuis 1994).', 'لم يلعب في هذه الدولة (منذ 1994).')}</p>`;
        return `<h3>${esc(nom(c))} — ${esc(pn(p))}</h3><p><b>${x[0]}</b> ${L('matchs', 'مباراة')} : ${x[1]} ${L('V', 'ف')}, ${x[2]} ${L('N', 'ت')}, ${x[3]} ${L('D', 'هـ')} · ${L('buts', 'الأهداف')} ${x[4]}-${x[5]}</p><ul>` +
          x[6].map(m => `<li>${sa(m[0])} · ${esc(nom(m[2]))} ${AR ? m[3] + ' – ' + m[4] : m[3] + '-' + m[4]} ${esc(nom(c))}</li>`).join('') + '</ul>';
      });
      $('#trBox').innerHTML = rows.join('');
    };
    const draw = () => {
      svg(s1.value, $('#trMap1')); cap(s1.value, $('#trCap1'));
      const two = !!s2.value; $('#trFig2').hidden = !two;
      if (two) { svg(s2.value, $('#trMap2')); cap(s2.value, $('#trCap2')); }
      const u = new URL(location); u.searchParams.set('club', s1.value); two ? u.searchParams.set('vs', s2.value) : u.searchParams.delete('vs'); history.replaceState(null, '', u);
      if (window.TAclubs) window.TAclubs(J, s1.value, s2.value);
      $('#trBox').innerHTML = `<p class="afr-hint">${L('Touche un pays pour voir les matchs.', 'المس دولة لترى المباريات.')}</p>`;
    };
    document.querySelectorAll('.afr-map').forEach(m => m.addEventListener('click', e => { const p = e.target.closest('path'); if (p && p.dataset.p) detail(p.dataset.p); }));
    s1.onchange = s2.onchange = draw; draw();
  });
})();
