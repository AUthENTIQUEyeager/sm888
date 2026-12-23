/* Écrit dans les pages HTML le menu, le pied de page, les catalogues et les liens WhatsApp/téléphone,
   pour que Google les lise sans exécuter de JavaScript.
   À relancer après chaque modification de js/config.js, js/catalogue.js, js/noix.js,
   js/produits-agricoles.js ou js/credits.js :   node generer_html_statique.mjs
   Le script peut être relancé autant de fois que voulu : il remplace ce qu'il a déjà écrit. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['config.js', 'catalogue.js', 'noix.js', 'produits-agricoles.js', 'credits.js']) {
  vm.runInContext(fs.readFileSync(path.join(DIR, 'js', f), 'utf8'), ctx, { filename: f });
}
const { CONFIG: C, CATALOGUE, NOIX, PRODUITS_AGRICOLES, CREDITS = {} } = ctx.window;
const LOGO = 'assets/logo.svg';

const P = {
  wa: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z',
  phone: 'M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  check: 'M22 11.1V12a10 10 0 11-5.9-9.1M22 4L12 14l-3-3',
  scale: 'M12 3v18M7 21h10M4 7h16M4 7l-2.5 6a3.5 3.5 0 005 0zM20 7l-2.5 6a3.5 3.5 0 005 0z',
  wrench: 'M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8'
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (n) => `<svg class="i${n === 'wa' ? ' f' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${P[n]}"/></svg>`;
const tel = (n) => 'tel:' + n.replace(/[^\d+]/g, '');
const wa = (m) => 'https://wa.me/' + C.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(m);
const waAttrs = (m) => `href="${esc(wa(m))}" target="_blank" rel="noopener"`;

/* Menu : la première entrée pointe vers « / » (et non index.html) pour éviter une page en double. */
const PAGES = [['/', 'Accueil', 'index.html'], ['or.html', 'Or'], ['engins.html', 'Engins &amp; équipements'], ['produits-agricoles.html', 'Produits agricoles'], ['noix.html', 'Noix'], ['questions.html', 'Questions'], ['apropos.html', 'À propos'], ['contact.html', 'Contact']];

const entete = (fichier) => {
  const nav = PAGES.map(([href, nom, f]) => `<a href="${href}"${(f || href) === fichier ? ' aria-current="page"' : ''}>${nom}</a>`).join('');
  return `<header class="site-h dark"><div class="wrap"><a class="logo" href="/" aria-label="SM888 — Accueil"><img src="${LOGO}" width="120" height="40" alt="SM888"></a><nav class="nav" id="nav" aria-label="Menu principal">${nav}</nav><a class="btn btn-wa h-wa" data-wa="general" ${waAttrs(C.MESSAGES.general)}>${ico('wa')}WhatsApp</a><button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Ouvrir le menu">${ico('menu')}</button></div></header>`;
};

const pied = () => {
  const liens = PAGES.map(([href, nom]) => `<li><a href="${href}">${nom}</a></li>`).join('');
  const mail = C.EMAIL ? `<li><a href="mailto:${esc(C.EMAIL)}">${esc(C.EMAIL)}</a></li>` : '';
  return `<footer class="site-f dark"><div class="wrap"><div class="grid"><div><img src="${LOGO}" width="120" height="40" alt="SM888" loading="lazy"><p>${esc(C.DEVISE)}</p></div><div><h3>Contact</h3><ul><li><a href="${tel(C.PHONE_1)}">${esc(C.PHONE_1)}</a></li><li><a href="${tel(C.PHONE_2)}">${esc(C.PHONE_2)}</a></li><li>${esc(C.ADRESSE)}</li><li>Adresse postale : ${esc(C.ADRESSE_POSTALE)}</li>${mail}</ul></div><div><h3>Navigation</h3><ul>${liens}<li><a href="credits.html">Crédits photos</a></li></ul></div></div><p class="copy">© ${new Date().getFullYear()} ${esc(C.NOM_ENTREPRISE)}. Tous droits réservés.<br>Site conçu et développé par <a href="https://baguemzanre.com/">Emmanuel Baguemzanre · Authentique-dev</a></p></div></footer>`
    + `<div class="mbar dark"><a class="btn btn-line" href="${tel(C.PHONE_1)}">${ico('phone')}Appeler</a><a class="btn btn-wa" data-wa="general" ${waAttrs(C.MESSAGES.general)}>${ico('wa')}WhatsApp</a></div><a class="wa-float" data-wa="general" ${waAttrs(C.MESSAGES.general)} aria-label="Discuter sur WhatsApp">${ico('wa')}</a>`;
};

const fiche = (m, badges, msg, data = '') => `<article class="card prod"${data}><img src="assets/img/${esc(m.image)}" width="800" height="600" loading="lazy" alt="${esc(m.nom)}"><div class="corps"><div class="badges">${badges}</div><h3>${esc(m.nom)}</h3><p>${esc(m.description)}</p><p class="mut">Utile pour : ${esc(m.utilite)}</p><p class="prix">${esc(m.prix)}</p><div class="actions"><a class="btn btn-gold" ${waAttrs(msg)}>Demander un devis</a><a class="btn btn-line" href="${tel(C.PHONE_1)}">Appeler</a></div></div></article>`;

const B = { location: 'Location', vente: 'Vente', neuf: 'Neuf', occasion: 'Occasion', 'sur demande': 'Neuf ou occasion sur demande' };
const grilleEngins = () => CATALOGUE.map((m) => {
  const bd = m.mode.concat([m.etat]).map((k, i) => `<span class="badge${i >= m.mode.length ? ' o' : k === 'location' ? ' loc' : ' vte'}">${B[k]}</span>`).join('');
  const msg = C.MESSAGES.devis.replace('{nom}', m.nom).replace('{mode}', m.mode.join(' ou '));
  return fiche(m, bd, msg, ` data-cat="${m.categorie}" data-mode="${m.mode.join(' ')}"`);
}).join('');
const grilleVente = (liste) => liste.map((m) => fiche(m, '<span class="badge vte">Vente</span>', C.MESSAGES.devis_produit.replace('{nom}', m.nom))).join('');
const credits = () => {
  const ks = Object.keys(CREDITS);
  if (!ks.length) return '<li>Les images actuelles sont des illustrations provisoires : aucun crédit à afficher.</li>';
  return ks.map((k) => {
    const c = CREDITS[k];
    const lien = /^https:\/\/commons\.wikimedia\.org\//.test(c.page) ? ` — <a href="${esc(c.page)}" target="_blank" rel="noopener">source</a>` : '';
    return `<li><strong>${esc(c.label || k)}</strong> : ${esc(c.titre.replace(/^File:/, ''))}, par ${esc(c.auteur.slice(0, 120))} — ${esc(c.licence)}${lien}</li>`;
  }).join('');
};

/* Remplace le contenu d'une zone marquée ; à la première exécution, crée les marqueurs. */
function zone(html, nom, contenu, creer) {
  const re = new RegExp(`<!-- debut:${nom} -->[\\s\\S]*?<!-- fin:${nom} -->`);
  const bloc = `<!-- debut:${nom} -->${contenu}<!-- fin:${nom} -->`;
  if (re.test(html)) return html.replace(re, () => bloc);
  const h2 = creer(html, bloc);
  if (h2 === html) throw new Error(`zone « ${nom} » introuvable`);
  return h2;
}
const dansDiv = (id) => (html, bloc) => html.replace(`id="${id}"></div>`, () => `id="${id}">${bloc}</div>`);
const dansElement = (id) => (html, bloc) => html.replace(new RegExp(`(id="${id}"[^>]*>)(</\\w+>)`), (_, a, b) => a + bloc + b);

const DATA_SCRIPTS = /\n?<script src="js\/(catalogue|noix|produits-agricoles|credits)\.js"><\/script>/g;

const fichiers = fs.readdirSync(DIR).filter((f) => f.endsWith('.html') && !f.startsWith('google') && f !== 'cereales.html');
for (const f of fichiers) {
  const chemin = path.join(DIR, f);
  let h = fs.readFileSync(chemin, 'utf8');
  if (!h.includes('class="skip"')) continue;

  h = zone(h, 'entete', entete(f), (x, b) => x.replace(/(<a class="skip"[^>]*>[^<]*<\/a>)/, (m) => m + '\n' + b));
  h = zone(h, 'pied', pied(), (x, b) => x.replace('</main>', () => '</main>\n' + b));
  if (h.includes('id="grille"')) {
    h = zone(h, 'grille', grilleEngins(), dansDiv('grille'));
    const n = CATALOGUE.length;
    h = zone(h, 'compte', `${n} ${n > 1 ? 'machines affichées' : 'machine affichée'}`, dansElement('compte'));
  }
  if (h.includes('id="grille-agri"')) h = zone(h, 'grille-agri', grilleVente(PRODUITS_AGRICOLES), dansDiv('grille-agri'));
  if (h.includes('id="grille-noix"')) h = zone(h, 'grille-noix', grilleVente(NOIX), dansDiv('grille-noix'));
  if (h.includes('id="credits"')) h = zone(h, 'credits', credits(), dansElement('credits'));

  /* Attributs pilotés par config.js (hors zones générées, déjà complètes) */
  h = h.replace(/<a ([^>]*?)data-wa="(\w+)"([^>]*)>/g, (_, a, k, b) => {
    const autres = (a + b).replace(/\s*(href|target|rel)="[^"]*"/g, '').trim();
    return `<a ${autres ? autres + ' ' : ''}data-wa="${k}" ${waAttrs(C.MESSAGES[k] || C.MESSAGES.general)}>`;
  });
  h = h.replace(/<a ([^>]*?)data-tel="(\d)"([^>]*)>/g, (_, a, n, b) => {
    const autres = (a + b).replace(/\s*href="[^"]*"/g, '').trim();
    return `<a ${autres ? autres + ' ' : ''}data-tel="${n}" href="${tel(C['PHONE_' + n])}">`;
  });
  h = h.replace(/<span([^>]*?)data-icon="(\w+)"([^>]*)>[\s\S]*?<\/span>/g, (_, a, n, b) => `<span${a}data-icon="${n}"${b}>${ico(n)}</span>`);
  h = h.replace(/<(\w+)([^>]*?)data-cfg="(\w+)"([^>]*)>[^<]*<\/\1>/g, (_, t, a, k, b) => `<${t}${a}data-cfg="${k}"${b}>${esc(C[k] || '')}</${t}>`);
  h = h.replace(/href="index\.html"/g, 'href="/"');
  h = h.replace(DATA_SCRIPTS, '');

  fs.writeFileSync(chemin, h);
  console.log('✓', f);
}
