// Comportements communs aux maquettes Réfrigération J.P. (démo EMD)
(() => {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // Apparitions au défilement
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
  document.querySelectorAll('[data-rev]').forEach((el) => io.observe(el));

  // Entête plein après le haut de page
  const hd = document.querySelector('header');
  const majHd = () => hd && hd.classList.toggle('plein', scrollY > 40);
  addEventListener('scroll', majHd, { passive: true }); majHd();

  // Parallaxe légère (transform seulement)
  const px = [...document.querySelectorAll('[data-px]')];
  if (!reduit && px.length) {
    let t = false;
    const maj = () => {
      t = false;
      px.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const k = parseFloat(el.dataset.px) || 0.15;
        const c = (r.top + r.height / 2 - innerHeight / 2) * -k;
        el.style.transform = `translate3d(0,${c.toFixed(1)}px,0) scale(1.12)`;
      });
    };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }

  // Vidéos : lecture seulement à l'écran, jamais avec mouvement réduit
  document.querySelectorAll('video[data-auto]').forEach((v) => {
    if (reduit) { v.removeAttribute('autoplay'); v.pause(); return; }
    new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  });

  // Formulaire simulé (démo : rien n'est envoyé)
  document.querySelectorAll('form[data-demo]').forEach((f) => {
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!f.reportValidity()) return;
      const ok = f.querySelector('.ok');
      f.classList.add('envoye');
      if (ok) ok.hidden = false;
    });
  });
})();

// Menu mobile
(() => {
  const b = document.querySelector('.menu-btn'), m = document.getElementById('menu');
  if (!b || !m) return;
  const basculer = (o) => {
    b.setAttribute('aria-expanded', o); m.classList.toggle('ouvert', o);
    m.toggleAttribute('inert', !o); document.body.classList.toggle('menu-ouvert', o);
    document.querySelector('header').classList.toggle('plein', o || scrollY > 40);
    if (o) m.querySelector('a').focus({ preventScroll: true });
  };
  m.setAttribute('inert', '');
  b.addEventListener('click', () => basculer(b.getAttribute('aria-expanded') !== 'true'));
  m.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => basculer(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('ouvert')) { basculer(false); b.focus(); } });
})();

// Visionneuse des réalisations
(() => {
  const boutons = [...document.querySelectorAll('.gal button')], v = document.getElementById('visio');
  if (!boutons.length || !v) return;
  const img = v.querySelector('img'), leg = v.querySelector('figcaption');
  let i = 0, dernier = null;
  const montrer = (k) => {
    i = (k + boutons.length) % boutons.length;
    const s = boutons[i].querySelector('img');
    img.src = s.src; img.alt = s.alt; leg.textContent = `${boutons[i].closest('figure').querySelector('figcaption').textContent} · ${i + 1} / ${boutons.length}`;
  };
  const ouvrir = (k) => { dernier = document.activeElement; montrer(k); v.classList.add('ouvert'); v.removeAttribute('inert'); document.body.classList.add('menu-ouvert'); v.querySelector('.fermer').focus(); };
  const fermer = () => { v.classList.remove('ouvert'); v.setAttribute('inert', ''); document.body.classList.remove('menu-ouvert'); dernier && dernier.focus(); };
  v.setAttribute('inert', '');
  boutons.forEach((b, k) => b.addEventListener('click', () => ouvrir(k)));
  v.querySelector('.fermer').addEventListener('click', fermer);
  v.querySelector('.prec').addEventListener('click', () => montrer(i - 1));
  v.querySelector('.suiv').addEventListener('click', () => montrer(i + 1));
  v.addEventListener('click', (e) => { if (e.target === v) fermer(); });
  addEventListener('keydown', (e) => {
    if (!v.classList.contains('ouvert')) return;
    if (e.key === 'Escape') fermer(); if (e.key === 'ArrowLeft') montrer(i - 1); if (e.key === 'ArrowRight') montrer(i + 1);
  });
  // Glissement au doigt
  let x0 = null;
  v.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  v.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) montrer(i + (d < 0 ? 1 : -1)); x0 = null; });
})();

// Demande de service : validation douce + écran de confirmation (démo, rien n'est envoyé)
(() => {
  document.querySelectorAll('form.dm').forEach((f) => {
    const corps = f.querySelector('.dm-corps'), merci = f.querySelector('.dm-merci');
    f.querySelectorAll('input[required]').forEach((i) => i.addEventListener('input', () => i.classList.remove('manque')));
    f.addEventListener('submit', (ev) => {
      ev.preventDefault(); ev.stopImmediatePropagation();
      const manquants = [...f.querySelectorAll('input[required]')].filter((i) => !i.value.trim());
      manquants.forEach((i) => i.classList.add('manque'));
      if (manquants.length) { manquants[0].focus(); return; }
      const nom = f.querySelector('[name=nom]').value.trim().split(/\s+/)[0];
      merci.querySelector('.dm-nom').textContent = nom ? ` ${nom}` : '';
      merci.querySelector('.dm-tel').textContent = f.querySelector('[name=tel]').value.trim();
      // Démo : la demande est gardée dans ce navigateur pour le tableau de bord (gestion.html); rien n'est envoyé
      try {
        const v = (n) => (f.querySelector(`[name=${n}]:checked`) || f.querySelector(`[name=${n}]`))?.value?.trim() || '';
        const liste = JSON.parse(localStorage.getItem('rjp-demandes-site') || '[]');
        liste.push({ id: 's' + Date.now(), recu: Date.now(), source: 'site', statut: 'nouvelle', pour: v('pour'), service: f.querySelector('[name=service]:checked')?.value || '', besoin: v('besoin'), nom: v('nom'), tel: v('tel'), courriel: v('courriel'), ville: v('ville'), moment: v('moment'), message: v('message'), page: location.pathname.split('/').pop() || 'index.html' });
        localStorage.setItem('rjp-demandes-site', JSON.stringify(liste));
      } catch (e) {}
      corps.hidden = true; merci.hidden = false; f.classList.add('envoye');
      f.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, true);
    f.querySelector('.dm-refaire').addEventListener('click', () => { f.reset(); merci.hidden = true; corps.hidden = false; f.classList.remove('envoye'); });
  });
})();

// Soumission préremplie depuis une sous-catégorie (?pour=maison&service=...) + service selon le secteur
(() => {
  document.querySelectorAll('form.dm').forEach((f) => {
    const noms = { maison: 'Ma maison', commerce: 'Mon commerce', usine: 'Mon usine' };
    // Menu « Choisir mon service » : un clic ouvre la liste du secteur, un clic choisit et referme
    const menu = f.querySelector('.svc-menu'), btn = f.querySelector('.svc-btn'), val = f.querySelector('.svc-val');
    const ouvrir = (o) => { menu.classList.toggle('ouvert', o); btn.setAttribute('aria-expanded', o); };
    const maj = () => { const c = f.querySelector('input[name=service]:checked'); val.textContent = c ? c.value : 'Choisir mon service'; menu.classList.toggle('choisi', !!c); };
    btn.addEventListener('click', () => ouvrir(!menu.classList.contains('ouvert')));
    f.querySelectorAll('input[name=service]').forEach((r) => r.addEventListener('change', () => { maj(); ouvrir(false); btn.focus({ preventScroll: true }); }));
    f.querySelectorAll('input[name=pour]').forEach((r) => r.addEventListener('change', () => ouvrir(false)));
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) ouvrir(false); });
    menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { ouvrir(false); btn.focus(); } });
    const choisirSecteur = (cle) => { const r = f.querySelector(`input[name=pour][value="${noms[cle]}"]`); if (r) r.checked = true; };
    // Changer de secteur retire un service qui n'appartient pas au nouveau secteur
    f.querySelectorAll('input[name=pour]').forEach((r) => r.addEventListener('change', () => {
      const s = f.querySelector('input[name=service]:checked'); if (!s) return;
      const cle = Object.keys(noms).find((k) => noms[k] === r.value);
      if (s.closest('.svc-groupe').dataset.pour !== cle) { s.checked = false; maj(); }
    }));
    if (f.id !== 'formulaire' || !location.search) return;
    const q = new URLSearchParams(location.search), pour = q.get('pour'), service = q.get('service');
    if (pour && noms[pour]) choisirSecteur(pour);
    if (service) {
      const g = f.querySelector(`.svc-groupe[data-pour="${pour}"]`) || f;
      const r = [...g.querySelectorAll('input[name=service]')].find((x) => x.value === service);
      if (r) { r.checked = true; maj(); }
    }
  });
})();

// Sous-catégories : la photo collante suit le service survolé ou centré à l'écran
(() => {
  document.querySelectorAll('.besoins').forEach((sec) => {
    const rangs = [...sec.querySelectorAll('.bs-rang')], imgs = sec.querySelectorAll('.bs-imgs img'), caps = sec.querySelectorAll('.bs-caps span'), compte = sec.querySelector('.bs-compte i');
    let actif = 0, survol = false;
    const choisir = (k) => {
      if (k === actif) return; actif = k;
      rangs.forEach((r, i) => r.classList.toggle('on', i === k));
      imgs.forEach((im) => im.classList.toggle('on', +im.dataset.k === k));
      caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k));
      compte.textContent = String(k + 1).padStart(2, '0');
    };
    rangs.forEach((r, i) => {
      r.addEventListener('mouseenter', () => { survol = true; choisir(i); });
      r.addEventListener('mouseleave', () => { survol = false; });
      r.addEventListener('focus', () => choisir(i));
    });
    // Au défilement : le rang le plus proche d'une ligne de lecture (sous l'image sur cellulaire)
    let raf = 0;
    const suivre = () => {
      raf = 0; if (survol) return;
      const mobile = innerWidth <= 860, fig = sec.querySelector('.bs-fig');
      const ligne = mobile ? fig.getBoundingClientRect().bottom + 70 : innerHeight * 0.5;
      let best = 0, d = Infinity;
      rangs.forEach((r, i) => { const b = r.getBoundingClientRect(); const e = Math.abs((b.top + b.bottom) / 2 - ligne); if (e < d) { d = e; best = i; } });
      choisir(best);
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(suivre); }, { passive: true });
  });
})();

// Tout ce qu'on fait : panneaux qui s'ouvrent (survol sur ordinateur, toucher sur cellulaire)
(() => {
  document.querySelectorAll('.pns').forEach((w) => {
    const pns = [...w.querySelectorAll('.pn')];
    const ouvrir = (p) => pns.forEach((x) => { const on = x === p; x.classList.toggle('on', on); x.querySelector('.pn-tete').setAttribute('aria-expanded', on); });
    const survol = matchMedia('(hover:hover) and (min-width:861px)');
    pns.forEach((p) => {
      p.querySelector('.pn-tete').addEventListener('click', () => ouvrir(p));
      p.addEventListener('mouseenter', () => { if (survol.matches) ouvrir(p); });
    });
  });
})();

// Secteurs desservis : la municipalité survolée s'allume sur le schéma
(() => {
  const c = document.querySelector('.sd .sd-carte'); if (!c) return;
  const pts = c.querySelectorAll('.pt:not(.base)'), lis = document.querySelectorAll('.sd-groupe li');
  const allumer = (k) => { pts.forEach((p) => p.classList.toggle('on', p.dataset.k === k)); lis.forEach((l) => l.classList.toggle('on', l.dataset.k === k)); };
  lis.forEach((l) => { l.addEventListener('mouseenter', () => allumer(l.dataset.k)); l.addEventListener('click', () => allumer(l.dataset.k)); });
  pts.forEach((p) => p.addEventListener('mouseenter', () => allumer(p.dataset.k)));
  document.querySelector('.sd-liste').addEventListener('mouseleave', () => allumer(null));
})();

// Territoire : les municipalités s'allument une à une au défilement
(() => {
  document.querySelectorAll('.ou2-villes').forEach((b) => {
    const v = [...b.querySelectorAll('span:not(.base)')];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.forEach((x) => x.classList.add('lu')); return; }
    let raf = 0;
    const maj = () => { raf = 0; const r = b.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35))); const n = Math.round(p * v.length); v.forEach((x, i) => x.classList.toggle('lu', i < n)); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true }); maj();
  });
})();

// Avant / après : glisser (souris, doigt, clavier) + petite démonstration à l'arrivée
(() => {
  document.querySelectorAll('.aa-comp').forEach((c) => {
    const r = c.querySelector('.aa-range');
    const mettre = (v) => { c.style.setProperty('--p', v + '%'); r.value = v; };
    r.addEventListener('input', () => { c.dataset.touche = 1; mettre(r.value); });
    let drag = false;
    const pos = (e) => { const b = c.getBoundingClientRect(); mettre(Math.max(0, Math.min(100, ((e.clientX - b.left) / b.width) * 100)).toFixed(1)); };
    c.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; drag = true; c.dataset.touche = 1; c.classList.add('glisse'); pos(e); });
    addEventListener('pointermove', (e) => { if (drag) pos(e); });
    addEventListener('pointerup', () => { drag = false; c.classList.remove('glisse'); });
    // Au doigt : glissement horizontal sur l'image (le défilement vertical reste libre)
    let x0 = null, y0 = null, horiz = null;
    c.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; horiz = null; }, { passive: true });
    c.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (horiz === null) horiz = Math.abs(t.clientX - x0) > Math.abs(t.clientY - y0);
      if (horiz) { e.preventDefault(); c.dataset.touche = 1; pos(t); }
    }, { passive: false });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), d = 2600;
      const f = (t) => { if (c.dataset.touche) return; const k = Math.min(1, (t - t0) / d); mettre((50 + Math.sin(k * Math.PI * 2) * 22).toFixed(1)); if (k < 1) requestAnimationFrame(f); };
      setTimeout(() => requestAnimationFrame(f), 500);
    }), { threshold: .5 });
    io.observe(c);
  });
})();
