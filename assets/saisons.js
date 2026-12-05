/* Taraji Archives — comparer deux saisons de l'Espérance */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#svBox')) return;
  const AR = window.TA_LANG === 'ar', L = (f, a) => AR ? a : f;
  const sa = x => AR ? '⁦' + x + '⁩' : x;
  fetch((window.TA_ROOT || '') + 'assets/data/saisons.json').then(r => r.json()).then(J => {
    const a = $('#svA'), b = $('#svB'), q = new URLSearchParams(location.search);
    const ks = Object.keys(J.s);
    a.value = J.s[q.get('a')] ? q.get('a') : (J.s['2018-19'] ? '2018-19' : ks[ks.length - 1]);
    b.value = J.s[q.get('b')] ? q.get('b') : (J.s['1993-94'] ? '1993-94' : ks[0]);
    const col = s => {
      const x = J.s[s], l = x.l1;
      const rows = [
        [L('Championnat', 'البطولة'), l[0] ? (AR ? 'المرتبة ' + l[0] : l[0] + (l[0] === 1 ? 'er' : 'e')) : '–', l[0]],
        [L('Matchs', 'المباريات'), l[1]], [L('Victoires', 'الانتصارات'), l[2]], [L('Nuls', 'التعادلات'), l[3]], [L('Défaites', 'الهزائم'), l[4]],
        [L('Buts', 'الأهداف'), AR ? l[5] + ' – ' + l[6] : l[5] + '-' + l[6]], [L('Points (3 par victoire)', 'النقاط (3 للفوز)'), l[7]],
        [L('% de victoires', 'نسبة الانتصارات'), Math.round(100 * l[2] / Math.max(1, l[1])) + (AR ? '%' : ' %')],
        [L('Coupe de Tunisie', 'كأس تونس'), x.cup == null ? '–' : J.cup[x.cup][AR ? 1 : 0]],
        [L('Ligue des champions', 'رابطة الأبطال'), x.ldc ? sa(x.ldc[0]) + ' : ' + x.ldc[AR ? 2 : 1] : '–'],
        [L('Titres', 'الألقاب'), x.t.length ? x.t.map(t => t[AR ? 1 : 0]).join(', ') : '–']];
      return rows;
    };
    const draw = () => {
      const A = col(a.value), B = col(b.value);
      $('#svBox').innerHTML = `<div class="afr-tw"><table class="afr-t"><thead><tr><th></th><th>${sa(a.value)}</th><th>${sa(b.value)}</th></tr></thead><tbody>` +
        A.map((r, i) => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td><b>${B[i][1]}</b></td></tr>`).join('') + '</tbody></table></div>';
      const u = new URL(location); u.searchParams.set('a', a.value); u.searchParams.set('b', b.value); history.replaceState(null, '', u);
    };
    a.onchange = b.onchange = draw; draw();
  });
})();
