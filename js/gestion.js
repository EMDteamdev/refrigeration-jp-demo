// Demandes du site — DÉMO : données gardées dans ce navigateur (localStorage), rien n'est envoyé.
// Les envois du formulaire du site (commun.js → « rjp-demandes-site ») s'ajoutent en direct.
(() => {
  const CLE = 'rjp-demandes-v3', CLE_SITE = 'rjp-demandes-site';
  const MIN = 60e3, H = 60 * MIN, J = 24 * H;
  const ETAPES = [['nouvelle', 'Nouvelle'], ['rappelee', 'Rappelée'], ['visite', 'Visite planifiée'], ['soumise', 'Soumission envoyée'], ['gagnee', 'Gagnée'], ['perdue', 'Perdue']];
  const NOM = Object.fromEntries(ETAPES);
  const SECT = { 'Ma maison': 'Résidentiel', 'Mon commerce': 'Commercial', 'Mon usine': 'Industriel' };
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const telLien = (t) => 'tel:+1' + String(t).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  const TEL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';

  function exemples() {
    const n = Date.now(), e = (o) => ({ source: 'exemple', courriel: '', moment: '', etape: 'nouvelle', ...o });
    return [
      e({ id: 'e1', recu: n - 25 * MIN, nom: 'Mélanie Roy', tel: '418 555-0141', courriel: 'melanie.roy@exemple.ca', ville: 'Saint-Georges', pour: 'Ma maison', service: 'Thermopompe murale', besoin: 'Installation', moment: 'Fin de journée', message: 'Les plinthes chauffent mal en haut. On aimerait une murale pour le salon.' }),
      e({ id: 'e2', recu: n - 3 * H, nom: 'Karine Bolduc', tel: '418 555-0187', ville: 'Beauceville', pour: 'Mon commerce', service: 'Comptoir réfrigéré', besoin: 'Réparation non urgente', moment: 'Avant-midi', message: 'Le comptoir à viande monte à 7 °C en après-midi.' }),
      e({ id: 'e3', recu: n - 26 * H, etape: 'rappelee', nom: 'Patrick Gilbert', tel: '418 555-0112', ville: 'Saint-Prosper', pour: 'Ma maison', service: 'Géothermie', besoin: 'Soumission', message: 'Maison chauffée au mazout, on regarde la géothermie.' }),
      e({ id: 'e4', recu: n - 2 * J, etape: 'visite', nom: 'Nathalie Busque', tel: '418 555-0163', ville: 'Saint-Georges', pour: 'Mon commerce', service: 'Unité de toit (RoofTop)', besoin: 'Installation', message: 'Remplacer l’unité de toit du local, elle a 22 ans.' }),
      e({ id: 'e5', recu: n - 6 * J, etape: 'soumise', nom: 'Chantal Poulin', tel: '418 555-0176', ville: 'Saint-Martin', pour: 'Ma maison', service: 'Thermopompe centrale', besoin: 'Soumission', message: 'Remplacer la fournaise électrique.' }),
      e({ id: 'e6', recu: n - 9 * J, etape: 'gagnee', nom: 'Sylvain Doyon', tel: '418 555-0129', ville: 'Saint-Côme–Linière', pour: 'Mon usine', service: 'Refroidisseur de liquide (chiller)', besoin: 'Entretien', message: 'Entretien annuel du chiller.' }),
    ];
  }
  let items = charger(), nouveaux = new Set(), vue = sessionStorage.getItem('rjp-vue') || 'liste';
  function charger() { try { const s = JSON.parse(localStorage.getItem(CLE)); if (Array.isArray(s)) return s; } catch (e) {} return exemples(); }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(items)); } catch (e) {} };
  function importer() {
    let liste = []; try { liste = JSON.parse(localStorage.getItem(CLE_SITE) || '[]'); } catch (e) {}
    const ids = new Set(items.map((d) => d.id));
    const ajout = liste.filter((x) => x && x.id && !ids.has(x.id)).map((x) => ({ courriel: '', moment: '', message: '', ...x, source: 'site', etape: 'nouvelle' }));
    ajout.forEach((d) => { items.push(d); nouveaux.add(d.id); });
    if (ajout.length) sauver();
    return ajout.length;
  }
  function deplacer(id, etape) { const d = items.find((x) => x.id === id); if (!d || !NOM[etape] || d.etape === etape) return; d.etape = etape; nouveaux.delete(id); sauver(); rendre(); }

  const duree = (ms) => ms < MIN ? 'à l’instant' : ms < H ? `il y a ${Math.round(ms / MIN)} min` : ms < J ? `il y a ${Math.floor(ms / H)} h` : `il y a ${Math.floor(ms / J)} j`;
  const date = (t) => new Date(t).toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' }) + ', ' + new Date(t).toLocaleTimeString('fr-CA', { hour: 'numeric', minute: '2-digit' }).replace(':', ' h ');
  const COURT = { visite: 'Visite', soumise: 'Soumission' };
  const choixEtape = (d) => `<label class="etape e-${d.etape}"><span class="vh">Étape de ${esc(d.nom)}</span><select data-id="${d.id}">${ETAPES.map(([k, n]) => `<option value="${k}"${k === d.etape ? ' selected' : ''}>${COURT[k] || n}</option>`).join('')}</select></label>`;
  const ferme = (d) => d.etape === 'gagnee' || d.etape === 'perdue';

  function rendre() {
    const nb = items.filter((d) => d.etape === 'nouvelle').length;
    $('#resume').innerHTML = nb ? `<b>${nb} à rappeler</b> · ${items.length} demande${items.length > 1 ? 's' : ''} au total` : `Tout le monde a été rappelé · ${items.length} demandes au total`;
    document.title = (nb ? `(${nb}) ` : '') + 'Demandes du site | Réfrigération J.P. (démo)';
    // Liste : nouvelles d'abord, fermées à la fin, plus récentes en haut
    const rang = (d) => d.etape === 'nouvelle' ? 0 : ferme(d) ? 2 : 1;
    const L = [...items].sort((a, b) => rang(a) - rang(b) || b.recu - a.recu);
    $('#liste').innerHTML = L.map((d) => {
      const moment = d.moment && !/importe/.test(d.moment) ? `Rappel préféré : ${esc(d.moment.toLowerCase())}` : '';
      return `<li class="dem e-${d.etape}${nouveaux.has(d.id) ? ' arrive' : ''}">
        <div class="d-qui">
          <span class="d-quand">${esc(duree(Date.now() - d.recu))} <span>· ${esc(date(d.recu))}</span>${d.source === 'site' ? ' <span class="tag-site">Reçue du site</span>' : ''}</span>
          <b class="d-nom">${esc(d.nom)}</b>
          <span class="d-svc">${esc([SECT[d.pour], d.service, d.besoin].filter(Boolean).join(' · '))}</span>
          <span class="d-lieu">${esc(d.ville || 'Ville non indiquée')}${d.courriel ? ` · <a href="mailto:${esc(d.courriel)}">${esc(d.courriel)}</a>` : ''}${moment ? ' · ' + moment : ''}</span>
        </div>
        <p class="d-msg">${d.message ? esc(d.message) : '<span class="doux">Aucun message.</span>'}</p>
        <div class="d-act"><a class="b b-j" href="${telLien(d.tel)}">${TEL}<span class="nw">${esc(d.tel)}</span></a>${choixEtape(d)}</div>
      </li>`;
    }).join('') || '<li class="vide">Aucune demande pour l’instant. Elles arrivent ici dès l’envoi du formulaire du site.</li>';
    // Pipeline : une colonne par étape, glisser-déposer (ordinateur) ou menu Étape (partout)
    $('#pipeline').innerHTML = ETAPES.map(([k, n]) => {
      const col = items.filter((d) => d.etape === k).sort((a, b) => b.recu - a.recu);
      return `<div class="col e-${k}" data-etape="${k}"><div class="col-tete"><span>${n}</span><b>${col.length}</b></div><div class="col-corps">${col.map((d) => `
        <article class="carte${nouveaux.has(d.id) ? ' arrive' : ''}" draggable="true" data-id="${d.id}">
          <span class="d-quand">${esc(duree(Date.now() - d.recu))}${d.source === 'site' ? ' <span class="tag-site">Site</span>' : ''}</span>
          <b class="c-nom">${esc(d.nom)}</b>
          <span class="c-svc">${esc(d.service || d.besoin)}</span>
          <span class="d-lieu">${esc([SECT[d.pour], d.ville].filter(Boolean).join(' · '))}</span>
          <span class="c-act"><a class="b b-j b-mini" href="${telLien(d.tel)}" aria-label="Appeler ${esc(d.nom)}, ${esc(d.tel)}">${TEL}</a>${choixEtape(d)}</span>
        </article>`).join('') || '<p class="vide-col">Glissez une demande ici</p>'}</div></div>`;
    }).join('');
    $('#liste').hidden = vue !== 'liste'; $('#pipeline').hidden = vue !== 'pipeline';
    document.body.classList.toggle('large', vue === 'pipeline');
    $$('.onglet').forEach((o) => o.setAttribute('aria-pressed', o.dataset.vue === vue));
  }

  document.addEventListener('change', (e) => { const s = e.target.closest('select[data-id]'); if (s) deplacer(s.dataset.id, s.value); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.vue) { vue = t.dataset.vue; sessionStorage.setItem('rjp-vue', vue); return rendre(); }
    if (t.id === 'reinit') {
      if (!t.classList.contains('confirmer')) { t.classList.add('confirmer'); t.textContent = 'Confirmer?'; setTimeout(() => { t.classList.remove('confirmer'); t.textContent = 'Réinitialiser'; }, 4000); return; }
      localStorage.removeItem(CLE); localStorage.removeItem(CLE_SITE); items = exemples(); nouveaux.clear(); t.classList.remove('confirmer'); t.textContent = 'Réinitialiser'; sauver(); rendre();
    }
  });
  // Glisser-déposer entre les colonnes
  document.addEventListener('dragstart', (e) => { const c = e.target.closest?.('.carte'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('glisse'); });
  document.addEventListener('dragend', () => { $$('.glisse').forEach((c) => c.classList.remove('glisse')); $$('.col.cible').forEach((c) => c.classList.remove('cible')); });
  document.addEventListener('dragover', (e) => { const col = e.target.closest?.('.col'); if (!col) return; e.preventDefault(); $$('.col.cible').forEach((c) => c !== col && c.classList.remove('cible')); col.classList.add('cible'); });
  document.addEventListener('drop', (e) => { const col = e.target.closest?.('.col'); if (!col) return; e.preventDefault(); col.classList.remove('cible'); deplacer(e.dataTransfer.getData('text/plain'), col.dataset.etape); });

  window.addEventListener('storage', (e) => { if (e.key === CLE_SITE && importer()) { rendre(); scrollTo({ top: 0, behavior: 'smooth' }); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && importer()) rendre(); });
  setInterval(() => { if (!document.activeElement?.matches('select')) rendre(); }, 60e3);
  importer(); sauver(); rendre();
})();
