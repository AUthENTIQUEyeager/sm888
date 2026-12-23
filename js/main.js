/* SM888 — script principal (aucune dépendance). Réglages : config.js et catalogue.js. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var C = window.CONFIG;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  /* Le menu, le pied de page, les catalogues et les liens WhatsApp sont écrits dans le HTML
     par generer_html_statique.mjs (lisibles par Google sans JavaScript). Ce script ne gère que les interactions. */
  function wa(m) { return 'https://wa.me/' + C.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(m); } // message encodé

  /* Menu mobile */
  var b = $('.burger'), n = $('#nav');
  function fermer() { n.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Ouvrir le menu'); }
  b.addEventListener('click', function () { var o = n.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); b.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && n.classList.contains('open')) { fermer(); b.focus(); } });

  /* Apparition au défilement (désactivée si « réduire les animations ») */
  var rv = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .1 });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add('in'); });

  /* Filtres du catalogue (page engins.html) : masquent les fiches déjà présentes dans le HTML */
  var g = $('#grille');
  if (g) {
    var f = { cat: 'all', mode: 'all' };
    var filtrer = function () {
      var n = 0;
      $$('#grille .prod').forEach(function (c) {
        var ok = (f.cat === 'all' || c.dataset.cat === f.cat) && (f.mode === 'all' || (' ' + c.dataset.mode + ' ').indexOf(' ' + f.mode + ' ') > -1);
        c.hidden = !ok; if (ok) n++;
      });
      $('#compte').textContent = n ? n + (n > 1 ? ' machines affichées' : ' machine affichée') : 'Aucune machine pour ce filtre.';
    };
    $$('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () {
        f[c.dataset.f] = c.dataset.v;
        $$('[data-f="' + c.dataset.f + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        filtrer();
      });
    });
  }

  /* Diaporama de l’accueil : pause possible, pas de défilement automatique si « réduire les animations » */
  if ($('.slides')) {
    var im = $$('.slides img'), dots = $$('.dots button'), pb = $('.pause'), i = 0, t = null;
    var aller = function (k) {
      i = (k + im.length) % im.length;
      im.forEach(function (x, j) { x.classList.toggle('on', j === i); });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === i)); });
    };
    var lire = function () { clearInterval(t); t = setInterval(function () { aller(i + 1); }, 5500); pb.textContent = 'Pause'; pb.setAttribute('aria-label', 'Mettre le diaporama en pause'); };
    var stop = function () { clearInterval(t); t = null; pb.textContent = 'Lecture'; pb.setAttribute('aria-label', 'Relancer le diaporama'); };
    dots.forEach(function (d, j) { d.addEventListener('click', function () { aller(j); stop(); }); });
    pb.addEventListener('click', function () { if (t) stop(); else lire(); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) stop(); else lire();
  }

  /* Formulaire de contact → WhatsApp (rien n’est envoyé à un serveur) */
  var fm = $('#form-contact');
  if (fm) fm.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(fm), nom = (d.get('nom') || '').trim(), tl = (d.get('tel') || '').trim(), ty = d.get('type') || '', ms = (d.get('message') || '').trim(), er = [], box = $('#retour');
    if (nom.length < 2) er.push(['nom', 'Indiquez votre nom.']);
    if (tl.replace(/\D/g, '').length < 8) er.push(['tel', 'Indiquez un numéro de téléphone valide.']);
    if (!ty) er.push(['type', 'Choisissez un type de demande.']);
    if (ms.length < 5) er.push(['message', 'Écrivez votre message.']);
    ['nom', 'tel', 'type', 'message'].forEach(function (k) { fm.elements[k].setAttribute('aria-invalid', String(er.some(function (x) { return x[0] === k; }))); });
    if (er.length) { box.className = 'msg ko'; box.textContent = er.map(function (x) { return x[1]; }).join(' '); fm.elements[er[0][0]].focus(); return; }
    var url = wa('Bonjour,\n\nNom : ' + nom + '\nTéléphone : ' + tl + '\nType de demande : ' + ty + '\nMessage : ' + ms);
    window.open(url, '_blank', 'noopener');
    box.className = 'msg ok';
    box.innerHTML = 'Merci ! WhatsApp s’ouvre avec votre message prêt. Appuyez sur « Envoyer » pour finaliser. Rien ne s’ouvre ? <a href="' + url + '" target="_blank" rel="noopener">Ouvrir WhatsApp</a>.';
    fm.reset();
  });
})();
