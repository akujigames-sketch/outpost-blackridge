(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 1000px)');

  /* Buttons that lead outside. Without a link in site.config.js they say so. */
  const links = window.SITE_LINKS || {};
  const notes = {
    standard: ['Preorders are not open yet', 'The Standard Edition will be $32.99 USD. The store page is not live, so nothing can be bought or charged here today.'],
    deluxe: ['Preorders are not open yet', 'The Deluxe Edition will be $45.99 USD with three suit and carbine skins and a permanently bigger bag. The store page is not live, so nothing can be bought or charged here today.'],
    founding: ['Preorders are not open yet', 'The Founding Crew Edition will be $300 USD and is limited to 15 copies. It has everything from the other editions, a gold AK-47 charm, your name carved into the maps and ships, and an Easter egg you decide on with the developer. The store page is not live, so nothing can be bought or charged here today.'],
    early: ['Early access is not open yet', 'There is no sign-up list at the moment. When there is one, this button leads to it.'],
    discord: ['The Discord is not open yet', 'This button leads there as soon as it is.'],
    youtube: ['No videos yet', 'The channel is not up. This button leads there as soon as it is.'],
    x: ['Not on X yet', 'This button leads there as soon as the account is up.'],
    account: ['Accounts are not open yet', 'You don’t need one for this site. When accounts open, you sign in here.']
  };
  const link = key => {
    let v = String(links[key] || '').trim();
    if (!v) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v.replace(/^\/+/, '');
    try { const u = new URL(v); if (/^https?:$/.test(u.protocol)) return u.href; } catch { /* told below */ }
    console.warn(`js/site.config.js: "${links[key]}" is not a web address, so the ${key} buttons stay closed.`);
    return '';
  };
  /* Limited editions: the numbers are in site.config.js. */
  const soldOut = new Set();
  Object.entries(window.SITE_STOCK || {}).forEach(([key, s]) => {
    const total = Math.floor(Number(s.total)), taken = Math.floor(Number(s.taken));
    if (!(total > 0) || !(taken >= 0)) { console.warn(`js/site.config.js: the numbers for ${key} are not usable.`); return; }
    const rest = Math.max(0, total - taken);
    if (!rest) soldOut.add(key);
    $$(`[data-stock="${key}"]`).forEach(e => { e.textContent = rest ? `${rest} of ${total} available` : `All ${total} sold`; });
  });
  const notice = $('#notice');
  let opener = null;
  $$('[data-open]').forEach(b => {
    const key = b.dataset.open;
    if (soldOut.has(key)) { b.disabled = true; b.textContent = 'Sold out'; b.removeAttribute('aria-label'); return; }
    const href = link(key);
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.className = b.className;
      a.rel = 'noopener';
      a.target = '_blank';
      if (b.hasAttribute('aria-label')) a.setAttribute('aria-label', b.getAttribute('aria-label'));
      a.append(...b.childNodes);
      b.replaceWith(a);
      $$(`[data-closed="${key}"]`).forEach(e => e.remove());
      return;
    }
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => {
      $('#notice-h').textContent = notes[key][0];
      $('#notice-p').textContent = notes[key][1];
      opener = b;
      closeMenus();
      notice.returnValue = '';
      notice.showModal();
    });
  });
  notice.addEventListener('click', e => { if (e.target.closest('[data-close]')) notice.close('news'); else if (e.target === notice) notice.close(); });
  notice.addEventListener('close', () => {
    if (!opener || notice.returnValue === 'news') return;
    const drop = opener.closest('.drop');
    const back = [opener, drop && $('button', drop), burger].find(e => e && e.checkVisibility({ visibilityProperty: true }));
    if (back) back.focus();
  });
  

  /* Menus */
  const top = $('[data-top]'), burger = $('.burger');
  const drops = $$('.drop > button');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
    $('main').inert = $('.foot').inert = open;
  }
  function closeMenus(but) {
    drops.forEach(b => { if (b !== but) b.setAttribute('aria-expanded', 'false'); });
    if (!but) setMenu(false);
  }
  drops.forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    closeMenus(b);
    b.setAttribute('aria-expanded', String(!open));
  }));
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  wide.addEventListener('change', () => closeMenus());
  document.addEventListener('click', e => { if (!e.target.closest('.top')) closeMenus(); else if (e.target.closest('.top a')) closeMenus(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = drops.find(b => b.getAttribute('aria-expanded') === 'true');
    const wasMenu = burger.getAttribute('aria-expanded') === 'true';
    closeMenus();
    if (open && !wasMenu) open.focus(); else if (wasMenu) burger.focus();
  });
  $$('.drop').forEach(d => d.addEventListener('focusout', e => { if (wide.matches && !d.contains(e.relatedTarget)) $('button', d).setAttribute('aria-expanded', 'false'); }));

  /* The top bar leaves while you scroll down and returns when you scroll up. */
  let last = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 40);
    if (Math.abs(y - last) > 6) {
      top.classList.toggle('away', y > last && y > 500 && !top.contains(document.activeElement) && !document.documentElement.classList.contains('menu-open'));
      last = y;
    }
  }, { passive: true });
  top.addEventListener('focusin', () => top.classList.remove('away'));

  /* Opening picture: depth from the mouse, dust in the light. */
  const scene = $('[data-scene]');
  let seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(scene);
  let tx = 0, ty = 0, x = 0, y = 0, running = false, before = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; wake();
  }, { passive: true });
  const canvas = $('[data-dust]'), pen = canvas.getContext('2d');
  let motes = [];
  function fit() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = r.width * d; canvas.height = r.height * d;
    motes = Array.from({ length: wide.matches ? 70 : 34 }, () => ({
      x: .34 + Math.random() * .66, y: Math.random(), r: (.5 + Math.random() * 1.5) * d, z: .3 + Math.random() * .7, p: Math.random() * 6.3
    }));
  }
  function frame(t) {
    if (!seen || document.hidden || calm.matches) { running = false; return; }
    const dt = Math.min(.05, (t - before) / 1000 || 0); before = t;
    x += (tx - x) * Math.min(1, dt * 3.5); y += (ty - y) * Math.min(1, dt * 3.5);
    scene.style.setProperty('--x', x.toFixed(4)); scene.style.setProperty('--y', y.toFixed(4));
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = '#e6d6ba';
    for (const m of motes) {
      m.x -= dt * .006 * m.z; m.y -= dt * .0035 * m.z;
      if (m.x < .32) m.x = 1.01;
      if (m.y < -.01) m.y = 1.01;
      pen.globalAlpha = (.18 + .16 * Math.sin(t / 1700 + m.p)) * m.z * Math.min(1, (m.x - .32) * 6);
      pen.beginPath(); pen.arc((m.x - x * .02 * m.z) * canvas.width, m.y * canvas.height, m.r, 0, 6.3); pen.fill();
    }
    requestAnimationFrame(frame);
  }
  function wake() { if (!running && !calm.matches) { running = true; before = performance.now(); requestAnimationFrame(frame); } }
  fit(); wake();
  let late; addEventListener('resize', () => { clearTimeout(late); late = setTimeout(() => { fit(); wake(); }, 200); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  /* The raid: names of the five legs along the bottom of every picture. The pictures
     lie on top of each other, so only the row on the visible one can be reached. */
  const legs = $$('[data-legs] > li'), list = $('[data-legs]');
  const names = ['Fly', 'Dock', 'Board', 'Power', 'Run'];
  const stacked = () => getComputedStyle(legs[0]).position === 'sticky';
  let aim = -1;
  function reach() {
    if (!stacked()) { rows.forEach(r => { r.inert = false; }); return; }
    const now = Math.min(legs.length - 1, Math.max(0, Math.round(-list.getBoundingClientRect().top / legs[0].offsetHeight)));
    if (now === aim) aim = -1;
    rows.forEach((r, i) => { r.inert = i !== (aim < 0 ? now : aim); });
  }
  const rows = legs.map((li, i) => {
    const nav = document.createElement('div');
    nav.className = 'route';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'Steps of the raid');
    names.forEach((n, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<b>${k + 1}</b> ${n}`;
      if (k < i) b.className = 'done';
      if (k === i) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', () => {
        const pile = stacked();
        const step = pile ? k * li.offsetHeight : legs[k].offsetTop - list.offsetTop;
        if (pile) { aim = k; reach(); }
        rows[k].children[k].focus({ preventScroll: true });
        scrollTo({ top: list.getBoundingClientRect().top + scrollY + step, behavior: calm.matches ? 'auto' : 'smooth' });
      });
      nav.append(b);
    });
    li.append(nav);
    return nav;
  });
  addEventListener('scroll', reach, { passive: true });
  addEventListener('scrollend', () => { aim = -1; reach(); });
  addEventListener('resize', reach);
  reach();

  /* Screenshots: large, with the arrow keys. Without this script the link opens the picture itself. */
  const viewer = $('#viewer'), shots = $$('[data-shot]');
  let on = 0;
  function look(i) {
    on = (i + shots.length) % shots.length;
    const big = $('img', viewer), small = $('img', shots[on]);
    big.src = shots[on].href;
    big.alt = small.alt;
    $('p', viewer).textContent = `${$('h3', shots[on].parentNode).textContent} (${on + 1} of ${shots.length})`;
  }
  shots.forEach((a, i) => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    look(i);
    viewer.showModal();
  }));
  $$('[data-step]', viewer).forEach(b => b.addEventListener('click', () => look(on + Number(b.dataset.step))));
  $('[data-shut]', viewer).addEventListener('click', () => viewer.close());
  $('img', viewer).addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); look(on + d); }
  });
  viewer.addEventListener('close', () => shots[on].focus());

  /* Three skins. The big pictures and the switch choose the same thing. */
  const gear = $('[data-gear]'), range = $('input[type=range]', gear);
  const over = $('[data-over]', gear), tag = $('[data-tag]', gear);
  const skins = { gold: 'Gold', demon: 'Furnace Demon', undertaker: 'Undertaker' };
  const art = { gold: 'in a gold plated glove, an engraved ringed planet', demon: 'in a red machine hand, a glowing horned emblem', undertaker: 'in a black glove, a painted reaper and a worn cross' };
  const picks = $$('[data-skin]', gear);
  const setWipe = v => gear.style.setProperty('--v', v / 100);
  const say = () => range.setAttribute('aria-valuetext', `${Math.round(100 - range.value)} percent ${skins[gear.dataset.on]}`);
  let touched = false;
  function wear(key) {
    gear.dataset.on = key;
    picks.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.skin === key)));
    say();
    const next = new Image();
    next.src = `img/fp-${key}.webp`;
    next.decode().catch(() => {}).then(() => {
      if (gear.dataset.on !== key) return;
      over.src = next.src;
      over.alt = `Design mockup: the same view with the ${skins[key]} carbine ${art[key]} on the gun`;
      tag.textContent = `${skins[key]}, mockup`;
    });
  }
  picks.forEach(b => b.addEventListener('click', () => wear(b.dataset.skin)));
  range.addEventListener('input', () => { touched = true; setWipe(range.value); say(); });
  range.addEventListener('keydown', e => {
    const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    range.value = Number(range.value) + d;
    range.dispatchEvent(new Event('input'));
  });
  gear.dataset.on = 'demon';
  say(); setWipe(range.value);
  new IntersectionObserver((es, io) => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    Object.keys(skins).forEach(k => { new Image().src = `img/fp-${k}.webp`; });
  }, { rootMargin: '400px' }).observe(gear);
  if (!calm.matches) {
    setWipe(100);
    new IntersectionObserver((es, io) => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now(), goal = +range.value;
      (function go(t) {
        if (touched) return;
        const p = Math.min(1, Math.max(0, (t - t0) / 1700)), q = 1 - Math.pow(1 - p, 4);
        setWipe(100 - (100 - goal) * q);
        if (p < 1) requestAnimationFrame(go);
      })(t0);
    }, { threshold: .3 }).observe($('[data-wipe]'));
  }

  /* Four graphics settings of the same picture. */
  const tiers = $('[data-tiers]'), shot = $('[data-tier-img]', tiers);
  const buttons = $$('[data-tier]', tiers);
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    buttons.forEach(b => { new Image().src = `img/tier-${b.dataset.tier}.webp`; });
  }).observe(tiers);
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    shot.src = `img/tier-${b.dataset.tier}.webp`;
    shot.alt = `In game: the cargo bay on ${b.textContent}`;
  }));
})();
