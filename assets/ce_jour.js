/* Taraji Archives — Ce jour-là : liste du jour choisi + image du jour (arabe) */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#cjList')) return;
  const AR = window.TA_LANG === 'ar';
  const MF = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const MA = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  fetch((window.TA_ROOT || '') + 'assets/data/jours.json').then(r => r.json()).then(J => {
    const sd = $('#cjD'), sm = $('#cjM');
    sd.innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    sm.innerHTML = (AR ? MA : MF).map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
    const q = new URLSearchParams(location.search), now = new Date();
    const set = (d, m) => { sd.value = d; sm.value = m; };
    const qd = (q.get('d') || '').split('-');
    qd.length === 2 ? set(+qd[1], +qd[0]) : set(now.getDate(), now.getMonth() + 1);
    let items = [];
    const draw = async () => {
      const d = +sd.value, m = +sm.value, key = String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      items = (J[key] || []).slice().sort((a, b) => a.y - b.y);
      const lab = AR ? `يوم ${d} ${MA[m - 1]}` : `Le ${d === 1 ? '1er' : d} ${MF[m - 1]}`;
      $('#cjTitle').textContent = lab + ' · ' + items.length + (AR ? ' حدث' : ' événement' + (items.length > 1 ? 's' : ''));
      $('#cjList').innerHTML = items.length ? items.map(i => `<li><b>${i.y}</b> <a href="${esc(i.u)}">${esc(AR && i.ar ? i.ar : i.t)}</a></li>`).join('')
        : `<li>${AR ? 'لا شيء مسجّل في هذا اليوم بعد.' : "Rien d'enregistré ce jour-là pour l'instant."}</li>`;
      const u = new URL(location); u.searchParams.set('d', key); history.replaceState(null, '', u);
      const pick = [...items.filter(i => !i.m), ...items.filter(i => i.m)].slice(0, 5).sort((a, b) => a.y - b.y);
      const c = await window.TAcard({ kicker: 'في مثل هذا اليوم', title: `${d} ${MA[m - 1]}`, lines: pick.map(i => ({ y: i.y, t: i.ar || i.t })) });
      const cv = $('#cjCanvas'); cv.getContext('2d').drawImage(c, 0, 0);
    };
    window.TAcardButton($('#cjDl'), () => {
      const d = +sd.value, m = +sm.value;
      const pick = [...items.filter(i => !i.m), ...items.filter(i => i.m)].slice(0, 5).sort((a, b) => a.y - b.y);
      return { kicker: 'في مثل هذا اليوم', title: `${d} ${MA[m - 1]}`, lines: pick.map(i => ({ y: i.y, t: i.ar || i.t })) };
    }, 'taraji-archives-ce-jour-la');
    sd.onchange = sm.onchange = draw;
    $('#cjToday').onclick = () => { set(now.getDate(), now.getMonth() + 1); draw(); };
    draw();
  });
})();
