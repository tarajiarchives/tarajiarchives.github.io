/* Taraji Archives — images à partager (1080 x 1350), dessinées dans le navigateur : arabe (et chiffres), logo, tarajiarchives.com.
   window.TAcard({ kicker, title, sub, lines: [{ y, t }], big }) -> Promise<canvas>. Bouton : TAcardButton(el, getOpts, nomFichier). */
(() => {
  const W = 1080, H = 1350, RED = '#B5121B', GOLD = '#F2C230', INK = '#F3EBDD', BG = '#120E0C';
  const AR = '"Noto Naskh Arabic", "Amiri", "Source Sans 3", sans-serif', LA = '"Source Sans 3", sans-serif';
  // score « 2-1 » -> « 2 – 1 » : lisible dans un texte arabe (l'équipe de droite garde son score)
  const sc = s => String(s).replace(/(^|[^\d])(\d{1,2})-(\d{1,2})(?!\d)/g, '$1$2 – $3');
  const wrap = (ctx, text, maxW) => {
    const words = text.split(' '), out = []; let cur = '';
    words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; });
    if (cur) out.push(cur); return out;
  };
  let logo = null;
  const getLogo = () => logo || (logo = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = (window.TA_ROOT || '') + 'assets/brand/logo-192.png'; }));
  window.TAcard = async o => {
    await Promise.all(['700 60px "Noto Naskh Arabic"', '400 40px "Noto Naskh Arabic"', '700 40px "Source Sans 3"'].map(f => document.fonts.load(f, 'الترجي 1919').catch(() => 0)));
    const lg = await getLogo();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = BG; x.fillRect(0, 0, W, H);
    // bandes sang et or
    x.fillStyle = RED; x.fillRect(0, 0, W, 18); x.fillStyle = GOLD; x.fillRect(0, 18, W, 8);
    x.fillStyle = GOLD; x.fillRect(0, H - 26, W, 8); x.fillStyle = RED; x.fillRect(0, H - 18, W, 18);
    x.direction = 'rtl'; x.textAlign = 'center';
    let y = 130;
    if (o.kicker) { x.fillStyle = GOLD; x.font = `700 46px ${AR}`; x.fillText(o.kicker, W / 2, y); y += 90; }
    if (o.title) { x.fillStyle = INK; x.font = `700 68px ${AR}`; wrap(x, o.title, W - 140).forEach(l => { x.fillText(l, W / 2, y); y += 88; }); }
    if (o.big) { x.fillStyle = GOLD; x.font = `900 220px ${LA}`; x.direction = 'ltr'; x.fillText(o.big, W / 2, y + 170); x.direction = 'rtl'; y += 230; }
    if (o.sub) { x.fillStyle = INK; x.font = `400 44px ${AR}`; wrap(x, sc(o.sub), W - 160).forEach(l => { x.fillText(l, W / 2, y); y += 62; }); y += 10; }
    x.textAlign = 'right';
    const few = (o.lines || []).length <= 2, fz = few ? 50 : 40, lh = few ? 70 : 56;
    if (few) y += 40;
    (o.lines || []).forEach(li => {
      if (y > H - 250) return;
      x.fillStyle = GOLD; x.font = `700 44px ${LA}`; x.direction = 'ltr'; x.textAlign = 'left'; x.fillText(String(li.y || ''), 70, y + 2);
      x.direction = 'rtl'; x.textAlign = 'right'; x.fillStyle = INK; x.font = `400 ${fz}px ${AR}`;
      const ls = wrap(x, sc(li.t), W - 300);
      ls.forEach((l, i) => { if (y < H - 250) { x.fillText(l, W - 70, y); y += lh; } });
      y += 26; x.fillStyle = 'rgba(242,194,48,.25)'; x.fillRect(70, y - 34, W - 140, 2);
    });
    // pied : logo + adresse
    if (lg) x.drawImage(lg, W / 2 - 60, H - 220, 120, 120);
    x.direction = 'ltr'; x.textAlign = 'center'; x.fillStyle = GOLD; x.font = `700 40px ${LA}`; x.fillText('tarajiarchives.com', W / 2, H - 58);
    return c;
  };
  window.TAcardButton = (btn, getOpts, name) => {
    btn.addEventListener('click', async e => {
      e.preventDefault(); const c = await window.TAcard(getOpts());
      c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, 'image/png');
    });
  };
})();
