/*!
 * Q0-web-v2 · Formulaire « Évaluer mes besoins » / "Assess my needs"
 * Azaël Iloki · azaeliloki.com
 *
 * Usage (one container per page):
 *   <div id="needs-form"
 *        data-lang="fr"                      (fr | en)
 *        data-endpoint="WEB_APP_URL"         (Apps Script web app URL, ends with /exec)
 *        data-whatsapp="228XXXXXXXX"></div>  (WhatsApp number, digits only, for the fallback link)
 *
 * Stored values are in French for both languages, so the Google Sheet stays consistent.
 * v2 (Dec 2026): who-is-it-for wording + under-18 notice, language question per profile,
 * reasons without overlap + separate exam question, "how soon ready", BAC I / BAC II,
 * consent with retention, "Vos nom et prénom", TRA removed from sectors, neutral goal
 * examples, "Other" funding, contact label follows the chosen channel; intro note (confidentiality,
 * voice/phone option), available time slots, funding moved to the end (adults only).
 */
(function () {
  'use strict';

  var VERSION = 'Q0-web-v2';

  var T = {
    fr: {
      intro: 'Vos réponses restent confidentielles (détails en bas du formulaire). Vous préférez répondre par message vocal ou par téléphone ?',
      introWa: 'Écrivez-moi sur WhatsApp.',
      introReq: 'Les champs marqués d’un * sont obligatoires.',
      creneaux: 'Quels créneaux conviennent pour les cours ?',
      creneauxHint: 'Plusieurs réponses possibles.',
      creneauxErr: 'Cochez au moins un créneau.',
      profil: 'Pour qui est cette demande ?',
      profilHint: 'Vous avez moins de 18 ans ? Demandez à un parent de remplir ce formulaire.',
      nom: 'Vos nom et prénom',
      pref: 'Comment préférez-vous être contacté(e) ?',
      coord: 'Numéro WhatsApp ou de téléphone (avec l’indicatif), ou adresse courriel',
      coordPhone: 'Numéro WhatsApp ou de téléphone (avec l’indicatif)',
      coordEmail: 'Adresse courriel',
      langue: 'Quelle langue souhaitez-vous apprendre ?',
      langueEnt: 'Quelle langue vos équipes doivent-elles travailler ?',
      langueEleve: 'Quelle langue l’élève doit-il travailler ?',
      secAdulte: 'Votre projet',
      raison: 'Pourquoi souhaitez-vous apprendre ?',
      examenPrep: 'Préparez-vous un examen de langue ?',
      examen: 'Lequel ?',
      examenHint: 'Ex. : TCF Canada, DELF B2, TOEIC.',
      objectif: 'Votre objectif, en une phrase',
      objectifHint: 'Ex. : présenter mes résultats en réunion ; me débrouiller au quotidien à Montréal.',
      echeance: 'Dans combien de temps devez-vous être prêt(e) ?',
      financement: 'Qui financera la formation ? (facultatif)',
      financementOther: 'Autre (bourse, projet…)',
      employeur: 'Nom de votre employeur (facultatif)',
      secEntreprise: 'Votre structure',
      structure: 'Nom de la structure',
      fonction: 'Votre fonction',
      secteur: 'Secteur d’activité',
      secteurChoose: 'Choisir…',
      effectif: 'Combien de personnes souhaitez-vous former ?',
      besoin: 'Le besoin de vos équipes, en une phrase',
      besoinHint: 'Ex. : accueillir des partenaires étrangers et rédiger des courriels.',
      echeanceEnt: 'Dans combien de temps vos équipes doivent-elles être prêtes ?',
      secEleve: 'L’élève',
      classe: 'Classe de l’élève',
      classeChoose: 'Choisir…',
      besoinEleve: 'Quel est le besoin principal ?',
      secSuite: 'Organisation',
      format: 'Quel format préférez-vous ?',
      oral: 'Pour la suite, préférez-vous répondre aux questions par téléphone ou par message vocal plutôt que par écrit ?',
      other: 'Autre',
      otherPlaceholder: 'Précisez',
      consent: 'J’accepte que ces informations soient utilisées pour préparer ma proposition de formation. Elles sont conservées dans l’espace Google privé d’Azaël Iloki et ne sont pas partagées. Elles sont gardées pendant la formation et 12 mois après, puis supprimées ; sans suite à la proposition, elles sont supprimées au bout de 6 mois. Je peux demander à les consulter ou à les supprimer à tout moment, par WhatsApp ou par courriel.',
      submit: 'Envoyer',
      sending: 'Envoi en cours… (quelques secondes)',
      thanksTitle: 'Merci, c’est bien reçu.',
      thanksText: 'Je vous recontacte par le moyen que vous avez choisi pour la suite : un questionnaire plus détaillé ou un court appel.',
      error: 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez, ou écrivez-moi directement',
      errorWa: 'sur WhatsApp',
      invalid: 'Merci de compléter les champs obligatoires.'
    },
    en: {
      intro: 'Your answers stay confidential (details at the end of the form). Would you rather answer by voice message or phone?',
      introWa: 'Message me on WhatsApp.',
      introReq: 'Fields marked * are required.',
      creneaux: 'Which times would suit the lessons?',
      creneauxHint: 'You can choose more than one.',
      creneauxErr: 'Please tick at least one time slot.',
      profil: 'Who is this request for?',
      profilHint: 'Under 18? Please ask a parent to fill in this form.',
      nom: 'Your full name',
      pref: 'How would you like to be contacted?',
      coord: 'WhatsApp or phone number (with country code), or email address',
      coordPhone: 'WhatsApp or phone number (with country code)',
      coordEmail: 'Email address',
      langue: 'Which language would you like to learn?',
      langueEnt: 'Which language do your staff need to work on?',
      langueEleve: 'Which language does the pupil need to work on?',
      secAdulte: 'Your project',
      raison: 'Why do you want to learn?',
      examenPrep: 'Are you preparing for a language exam?',
      examen: 'Which one?',
      examenHint: 'e.g. TCF Canada, DELF B2, TOEIC.',
      objectif: 'Your goal, in one sentence',
      objectifHint: 'e.g. present my results at meetings; get by in everyday life in Montreal.',
      echeance: 'How soon do you need to be ready?',
      financement: 'Who will pay for the training? (optional)',
      financementOther: 'Other (grant, project…)',
      employeur: 'Your employer’s name (optional)',
      secEntreprise: 'Your organisation',
      structure: 'Organisation name',
      fonction: 'Your role',
      secteur: 'Sector',
      secteurChoose: 'Choose…',
      effectif: 'How many people do you want to train?',
      besoin: 'Your staff’s need, in one sentence',
      besoinHint: 'e.g. welcome foreign partners and write emails.',
      echeanceEnt: 'How soon do your staff need to be ready?',
      secEleve: 'The pupil',
      classe: 'Pupil’s class (French system)',
      classeChoose: 'Choose…',
      besoinEleve: 'What is the main need?',
      secSuite: 'Practical details',
      format: 'Which format do you prefer?',
      oral: 'For the next steps, would you rather answer questions by phone or voice message than in writing?',
      other: 'Other',
      otherPlaceholder: 'Please specify',
      consent: 'I agree that this information may be used to prepare my training proposal. It is stored in Azaël Iloki’s private Google storage and is not shared. It is kept during the training and for 12 months after, then deleted; if I don’t go ahead with the proposal, it is deleted after 6 months. I can ask to see or delete it at any time, by WhatsApp or email.',
      submit: 'Send',
      sending: 'Sending… (a few seconds)',
      thanksTitle: 'Thank you, it’s been received.',
      thanksText: 'I’ll get back to you through the channel you chose for the next step: a more detailed questionnaire or a short call.',
      error: 'Your form could not be sent. Check your connection and try again, or message me directly',
      errorWa: 'on WhatsApp',
      invalid: 'Please complete the required fields.'
    }
  };

  // Options: v = value stored in the sheet (French), fr / en = labels shown
  var O = {
    profil: [
      { v: 'Adulte', fr: 'Pour moi-même (adulte)', en: 'Myself (adult)' },
      { v: 'Entreprise', fr: 'Pour mon entreprise ou mon organisation (formation de salariés)', en: 'My company or organisation (staff training)' },
      { v: 'Parent', fr: 'Pour mon enfant ou un élève dont j’ai la charge (collège, lycée)', en: 'My child or a pupil in my care (secondary school)' }
    ],
    pref: [
      { v: 'WhatsApp', fr: 'WhatsApp', en: 'WhatsApp' },
      { v: 'Appel', fr: 'Appel', en: 'Phone call' },
      { v: 'Courriel', fr: 'Courriel', en: 'Email' }
    ],
    langue: [
      { v: 'Anglais', fr: 'Anglais', en: 'English' },
      { v: 'Français', fr: 'Français', en: 'French' },
      { v: 'Les deux', fr: 'Les deux', en: 'Both' }
    ],
    raison: [
      { v: 'Travail', fr: 'Pour mon travail', en: 'For my work' },
      { v: 'Études', fr: 'Pour mes études', en: 'For my studies' },
      { v: 'Vivre ou s’installer dans un pays', fr: 'Pour vivre ou m’installer dans un pays (y compris au Togo)', en: 'To live or settle in a country (including Togo)' },
      { v: 'Plaisir ou culture personnelle', fr: 'Pour mon plaisir ou ma culture personnelle', en: 'For pleasure or personal interest' }
    ],
    creneaux: [
      { v: 'Semaine matin', fr: 'En semaine, le matin', en: 'Weekday mornings' },
      { v: 'Semaine midi', fr: 'En semaine, à midi', en: 'Weekday lunchtime' },
      { v: 'Semaine soir', fr: 'En semaine, le soir', en: 'Weekday evenings' },
      { v: 'Samedi', fr: 'Le samedi', en: 'Saturdays' }
    ],
    ouiNon: [
      { v: 'Oui', fr: 'Oui', en: 'Yes' },
      { v: 'Non', fr: 'Non', en: 'No' }
    ],
    echeance: [
      { v: 'Moins d’1 mois', fr: 'Dans moins d’1 mois', en: 'Within 1 month' },
      { v: '1 à 3 mois', fr: 'Dans 1 à 3 mois', en: 'In 1 to 3 months' },
      { v: '3 à 6 mois', fr: 'Dans 3 à 6 mois', en: 'In 3 to 6 months' },
      { v: 'Plus de 6 mois', fr: 'Dans plus de 6 mois', en: 'In more than 6 months' },
      { v: 'Pas d’échéance précise', fr: 'Pas d’échéance précise', en: 'No set deadline' }
    ],
    financement: [
      { v: 'L’apprenant lui-même', fr: 'Moi-même', en: 'Myself' },
      { v: 'Son employeur', fr: 'Mon employeur', en: 'My employer' },
      { v: 'Pas encore décidé', fr: 'Je ne sais pas encore', en: 'Not decided yet' }
    ],
    secteur: [
      { v: 'LOG', fr: 'Transport et logistique portuaire', en: 'Transport and port logistics' },
      { v: 'BAN', fr: 'Banque et microfinance', en: 'Banking and microfinance' },
      { v: 'ONG', fr: 'ONG et coopération internationale', en: 'NGOs and international cooperation' },
      { v: 'HOT', fr: 'Hôtellerie et tourisme', en: 'Hospitality and tourism' },
      { v: 'COM', fr: 'Commerce et import-export', en: 'Trade and import-export' },
      { v: 'TEL', fr: 'Télécommunications', en: 'Telecommunications' }
    ],
    effectif: [
      { v: '1', fr: '1', en: '1' },
      { v: '2 à 5', fr: '2 à 5', en: '2 to 5' },
      { v: '6 à 10', fr: '6 à 10', en: '6 to 10' },
      { v: 'Plus de 10', fr: 'Plus de 10', en: 'More than 10' }
    ],
    classe: [
      { v: '6e', fr: '6e', en: '6e (Year 7)' },
      { v: '5e', fr: '5e', en: '5e (Year 8)' },
      { v: '4e', fr: '4e', en: '4e (Year 9)' },
      { v: '3e', fr: '3e', en: '3e (Year 10)' },
      { v: 'Seconde', fr: 'Seconde', en: 'Seconde (Year 11)' },
      { v: 'Première', fr: 'Première', en: 'Première (Year 12)' },
      { v: 'Terminale', fr: 'Terminale', en: 'Terminale (Year 13)' }
    ],
    besoinEleve: [
      { v: 'Améliorer ses notes en classe', fr: 'Améliorer ses notes en classe', en: 'Improve marks in class' },
      { v: 'Préparer le BEPC', fr: 'Préparer le BEPC', en: 'Prepare for the BEPC' },
      { v: 'Préparer le BAC I', fr: 'Préparer le BAC I (fin de Première)', en: 'Prepare for the BAC I (end of Première)' },
      { v: 'Préparer le BAC II', fr: 'Préparer le BAC II (fin de Terminale)', en: 'Prepare for the BAC II (end of Terminale)' },
      { v: 'Préparer un examen certifiant', fr: 'Préparer un examen de langue certifiant (hors BEPC et BAC)', en: 'Prepare for a language certificate (not BEPC or BAC)' }
    ],
    format: [
      { v: 'En ligne', fr: 'En ligne', en: 'Online' },
      { v: 'En présentiel', fr: 'En présentiel à Lomé (chez vous ou sur votre lieu de travail)', en: 'In person in Lomé (at your home or workplace)' },
      { v: 'Les deux', fr: 'Les deux me conviennent', en: 'Either suits me' },
      { v: 'Pas encore décidé', fr: 'Je ne sais pas encore', en: 'Not sure yet' }
    ]
  };

  var uid = 0;
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else if (attrs[k] === true) n.setAttribute(k, '');
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function reqMark(required) {
    return required ? el('span', { class: 'nf-req', 'aria-hidden': 'true', text: ' *' }) : null;
  }

  // withOther: false, true (label "Autre"), or a string used as the "Other" label
  function radios(name, legend, opts, lang, t, required, withOther, hint) {
    var hintId = hint ? 'nf' + (++uid) + 'h' : null;
    var fs = el('fieldset', { class: 'nf-field', 'aria-describedby': hintId }, [
      el('legend', null, [document.createTextNode(legend), reqMark(required)]),
      hint ? el('p', { class: 'nf-hint', id: hintId, text: hint }) : null
    ]);
    var list = el('div', { class: 'nf-options' });
    opts.forEach(function (o) {
      var id = 'nf' + (++uid);
      list.appendChild(el('label', { class: 'nf-option', for: id }, [
        el('input', { type: 'radio', id: id, name: name, value: o.v, required: required }),
        el('span', { text: o[lang] })
      ]));
    });
    if (withOther) {
      var otherLabel = typeof withOther === 'string' ? withOther : t.other;
      var oid = 'nf' + (++uid);
      var other = el('input', { type: 'text', name: name + '_autre', class: 'nf-other', placeholder: t.otherPlaceholder, maxlength: '200', 'aria-label': otherLabel + ' – ' + t.otherPlaceholder, disabled: true });
      list.appendChild(el('label', { class: 'nf-option', for: oid }, [
        el('input', { type: 'radio', id: oid, name: name, value: 'Autre', required: required }),
        el('span', { text: otherLabel })
      ]));
      list.appendChild(other);
      list.addEventListener('change', function () {
        var checked = list.querySelector('input[type=radio]:checked');
        var on = !!checked && checked.value === 'Autre';
        other.disabled = !on;
        other.required = on;
        if (on) other.focus();
      });
    }
    fs.appendChild(list);
    return fs;
  }

  function text(name, label, required, hint, opts) {
    opts = opts || {};
    var id = 'nf' + (++uid);
    var input = el(opts.multiline ? 'textarea' : 'input', {
      id: id, name: name, required: required, maxlength: opts.max || '300',
      type: opts.multiline ? null : (opts.type || 'text'),
      autocomplete: opts.autocomplete || null, rows: opts.multiline ? '2' : null,
      'aria-describedby': hint ? id + 'h' : null
    });
    return el('div', { class: 'nf-field' }, [
      el('label', { for: id }, [document.createTextNode(label), reqMark(required)]),
      hint ? el('p', { class: 'nf-hint', id: id + 'h', text: hint }) : null,
      input
    ]);
  }

  // Checkbox group; at least one box must be ticked (custom validity on the first box)
  function checks(name, legend, opts, lang, hint, errMsg) {
    var hintId = 'nf' + (++uid) + 'h';
    var fs = el('fieldset', { class: 'nf-field', 'aria-describedby': hintId }, [
      el('legend', null, [document.createTextNode(legend), reqMark(true)]),
      el('p', { class: 'nf-hint', id: hintId, text: hint })
    ]);
    var list = el('div', { class: 'nf-options' });
    opts.forEach(function (o) {
      var id = 'nf' + (++uid);
      list.appendChild(el('label', { class: 'nf-option', for: id }, [
        el('input', { type: 'checkbox', id: id, name: name, value: o.v }),
        el('span', { text: o[lang] })
      ]));
    });
    fs.appendChild(list);
    var boxes = list.querySelectorAll('input');
    function check() { boxes[0].setCustomValidity(list.querySelector('input:checked') ? '' : errMsg); }
    list.addEventListener('change', check);
    check();
    return fs;
  }

  function select(name, label, opts, lang, choose, required, withOther, t) {
    var id = 'nf' + (++uid);
    var s = el('select', { id: id, name: name, required: required }, [el('option', { value: '', text: choose })]);
    opts.forEach(function (o) { s.appendChild(el('option', { value: o.v, text: o[lang] })); });
    var wrap = el('div', { class: 'nf-field' }, [
      el('label', { for: id }, [document.createTextNode(label), reqMark(required)]), s
    ]);
    if (withOther) {
      s.appendChild(el('option', { value: 'Autre', text: t.other }));
      var other = el('input', { type: 'text', name: name + '_autre', class: 'nf-other', placeholder: t.otherPlaceholder, maxlength: '200', 'aria-label': t.other + ' – ' + t.otherPlaceholder, disabled: true });
      wrap.appendChild(other);
      s.addEventListener('change', function () {
        var on = s.value === 'Autre';
        other.disabled = !on; other.required = on;
        if (on) other.focus();
      });
    }
    return wrap;
  }

  function section(key, title, fields) {
    return el('fieldset', { class: 'nf-section', 'data-section': key, hidden: true, disabled: true }, [
      el('legend', { class: 'nf-section-title', text: title })
    ].concat(fields));
  }

  // Show or hide a conditional field; a hidden field is disabled, so it is neither checked nor sent
  function toggle(wrap, on, required) {
    var input = wrap.querySelector('input, textarea, select');
    wrap.hidden = !on;
    input.disabled = !on;
    input.required = !!(on && required);
  }

  function checked(form, name) {
    return (form.querySelector('input[name="' + name + '"]:checked') || {}).value;
  }

  function build(root) {
    var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'fr';
    var t = T[lang];
    var endpoint = root.getAttribute('data-endpoint') || '';
    var wa = (root.getAttribute('data-whatsapp') || '').replace(/\D/g, '');
    var started = Date.now();

    var form = el('form', { class: 'nf-form', novalidate: true });

    // Honeypot (hidden from people, filled by bots)
    form.appendChild(el('div', { class: 'nf-hp', 'aria-hidden': 'true' }, [
      el('label', { text: 'Website' }, [el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' })])
    ]));

    var intro = el('div', { class: 'nf-intro' }, [
      el('p', null, [document.createTextNode(t.intro + ' '),
        wa ? el('a', { href: 'https://wa.me/' + wa, target: '_blank', rel: 'noopener', text: t.introWa }) : document.createTextNode(t.introWa)]),
      el('p', { class: 'nf-hint', text: t.introReq })
    ]);
    form.appendChild(intro);

    var profil = radios('profil', t.profil, O.profil, lang, t, true, false, t.profilHint);
    var pref = radios('preference', t.pref, O.pref, lang, t, true, false);
    var coordField = text('coordonnee', t.coord, true, null, { autocomplete: 'tel', max: '120' });
    var coordLabel = coordField.querySelector('label').firstChild;
    var coordInput = coordField.querySelector('input');
    var langueField = radios('langue', t.langue, O.langue, lang, t, true, false);
    var langueLegend = langueField.querySelector('legend').firstChild;

    form.appendChild(profil);
    form.appendChild(text('nom', t.nom, true, null, { autocomplete: 'name', max: '120' }));
    form.appendChild(pref);
    form.appendChild(coordField);
    form.appendChild(langueField);

    var examenPrep = radios('examen_prep', t.examenPrep, O.ouiNon, lang, t, true, false);
    var examen = text('examen', t.examen, true, t.examenHint, { max: '150' });
    toggle(examen, false, true);
    var fin = radios('financement', t.financement, O.financement, lang, t, false, t.financementOther);
    var employeur = text('employeur', t.employeur, false, null, { max: '150' });
    toggle(employeur, false, false);

    var sAdulte = section('Adulte', t.secAdulte, [
      radios('raison', t.raison, O.raison, lang, t, true, true),
      examenPrep,
      examen,
      text('objectif', t.objectif, true, t.objectifHint, { multiline: true, max: '300' }),
      radios('echeance', t.echeance, O.echeance, lang, t, true, false)
    ]);
    var sEntreprise = section('Entreprise', t.secEntreprise, [
      text('structure', t.structure, true, null, { autocomplete: 'organization', max: '150' }),
      text('fonction', t.fonction, true, null, { autocomplete: 'organization-title', max: '120' }),
      select('secteur', t.secteur, O.secteur, lang, t.secteurChoose, true, true, t),
      radios('effectif', t.effectif, O.effectif, lang, t, true, false),
      text('besoin', t.besoin, true, t.besoinHint, { multiline: true, max: '300' }),
      radios('echeance_ent', t.echeanceEnt, O.echeance, lang, t, true, false)
    ]);
    var sEleve = section('Parent', t.secEleve, [
      select('classe', t.classe, O.classe, lang, t.classeChoose, true, false, t),
      radios('besoin_eleve', t.besoinEleve, O.besoinEleve, lang, t, true, true)
    ]);
    form.appendChild(sAdulte);
    form.appendChild(sEntreprise);
    form.appendChild(sEleve);

    var sSuite = el('fieldset', { class: 'nf-section', hidden: true, disabled: true }, [
      el('legend', { class: 'nf-section-title', text: t.secSuite }),
      radios('format', t.format, O.format, lang, t, true, false),
      checks('creneaux', t.creneaux, O.creneaux, lang, t.creneauxHint, t.creneauxErr),
      radios('reponse_orale', t.oral, O.ouiNon, lang, t, true, false),
      fin,
      employeur,
      el('div', { class: 'nf-field nf-consent' }, [
        el('label', null, [
          el('input', { type: 'checkbox', name: 'consentement', value: 'oui', required: true }),
          el('span', { text: t.consent })
        ])
      ])
    ]);
    form.appendChild(sSuite);

    var status = el('p', { class: 'nf-status', role: 'status', 'aria-live': 'polite' });
    var button = el('button', { type: 'submit', class: 'nf-submit', text: t.submit, hidden: true });
    form.appendChild(status);
    form.appendChild(button);

    // Profile → matching block, and the language question worded for that profile
    var warmed = false;
    profil.addEventListener('change', function () {
      if (!warmed && endpoint) { warmed = true; fetch(endpoint, { mode: 'no-cors' }).catch(function () {}); }
      var v = checked(form, 'profil');
      [sAdulte, sEntreprise, sEleve].forEach(function (s) {
        var on = s.getAttribute('data-section') === v;
        s.hidden = !on; s.disabled = !on;
      });
      sSuite.hidden = false; sSuite.disabled = false; button.hidden = false;
      langueLegend.textContent = v === 'Parent' ? t.langueEleve : v === 'Entreprise' ? t.langueEnt : t.langue;
      // Funding (optional, sensitive) is asked last, and only to adults
      var adult = v === 'Adulte';
      fin.hidden = !adult; fin.disabled = !adult;
      if (!adult) fin.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; });
      toggle(employeur, adult && checked(form, 'financement') === 'Son employeur', false);
    });

    // Contact label and keyboard follow the chosen channel
    pref.addEventListener('change', function () {
      var email = checked(form, 'preference') === 'Courriel';
      coordLabel.textContent = email ? t.coordEmail : t.coordPhone;
      coordInput.type = email ? 'email' : 'tel';
      coordInput.autocomplete = email ? 'email' : 'tel';
    });

    examenPrep.addEventListener('change', function () {
      toggle(examen, checked(form, 'examen_prep') === 'Oui', true);
    });

    fin.addEventListener('change', function () {
      toggle(employeur, checked(form, 'financement') === 'Son employeur', false);
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.textContent = '';
      if (!form.checkValidity()) {
        status.textContent = t.invalid;
        var bad = form.querySelector('input:invalid, select:invalid, textarea:invalid');
        if (bad) bad.focus();
        form.classList.add('nf-tried');
        return;
      }
      var data = new URLSearchParams(new FormData(form));
      data.append('langue_site', lang);
      data.append('version', VERSION);
      data.append('dt', String(Date.now() - started));

      button.disabled = true;
      button.textContent = t.sending;

      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () {
          root.replaceChildren(el('div', { class: 'nf-thanks', role: 'status', tabindex: '-1' }, [
            el('h2', { text: t.thanksTitle }),
            el('p', { text: t.thanksText })
          ]));
          root.firstChild.focus();
        })
        .catch(function () {
          button.disabled = false;
          button.textContent = t.submit;
          status.textContent = t.error + (wa ? ' ' : '.');
          if (wa) {
            status.appendChild(el('a', { href: 'https://wa.me/' + wa, target: '_blank', rel: 'noopener', text: t.errorWa }));
            status.appendChild(document.createTextNode('.'));
          }
        });
    });

    root.replaceChildren(form);
  }

  function init() {
    var root = document.getElementById('needs-form');
    if (root) build(root);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
