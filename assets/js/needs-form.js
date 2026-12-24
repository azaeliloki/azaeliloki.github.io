/*!
 * Q0-web-v3 · Formulaire continu « Évaluer mes besoins » / "Assess my needs"
 * Azaël Iloki · azaeliloki.com
 *
 * v3 (déc. 2026) : une question à la fois ; la demande est enregistrée dès la fin de la partie 1 et le
 * questionnaire détaillé (Q1 et modules, Q2, Q4 puis Q3) s'ouvre tout seul, sans lien à envoyer ;
 * ce qui a déjà été dit n'est pas redemandé ; brouillon gardé sur l'appareil, reprise possible par lien.
 *
 *   <div id="needs-form"
 *        data-lang="fr"                       (fr | en)
 *        data-endpoint="WEB_APP_URL"          (application Web Apps Script, se termine par /exec)
 *        data-whatsapp="228XXXXXXXX"          (chiffres seulement)
 *        data-calendly="URL"></div>           (réservation de l'entretien ; facultatif)
 *
 * Les questions détaillées sont dans suite-v3/*.json, à côté de ce fichier (générées depuis les textes validés).
 * Partie 1 : les valeurs envoyées sont en français dans les deux langues, comme en v2.
 */
(function () {
  'use strict';

  var VERSION = 'Q0-web-v3';
  var CLE = 'nf-v3';
  var JOURS_BROUILLON = 30;
  var ICI = (document.currentScript && document.currentScript.src) || '';

  /* ------------------------------------------------------------------ textes de l'interface */

  var T = {
    fr: {
      // Partie 1 (libellés de la v2)
      profil: 'Pour qui est cette demande ?',
      profilHint: 'Vous avez moins de 18 ans ? Demandez à un parent de remplir ce formulaire.',
      nom: 'Vos nom et prénom',
      pref: 'Comment préférez-vous être contacté(e) ?',
      coordPhone: 'Numéro WhatsApp ou de téléphone (avec l’indicatif)',
      coordEmail: 'Adresse courriel',
      langue: 'Quelle langue souhaitez-vous apprendre ?',
      langueEnt: 'Quelle langue vos équipes doivent-elles travailler ?',
      langueEleve: 'Quelle langue l’élève doit-il travailler ?',
      raison: 'Pourquoi souhaitez-vous apprendre ?',
      examenPrep: 'Préparez-vous un examen de langue ?',
      examen: 'Lequel ?',
      objectif: 'À la fin de la formation, que voulez-vous savoir faire que vous ne faites pas encore ?',
      objectifHint: 'Une phrase suffit. Ex. : mener une réunion sans préparer mes phrases ; me débrouiller au quotidien à Montréal.',
      echeance: 'Dans combien de temps devez-vous être prêt(e) ?',
      echeanceEnt: 'Dans combien de temps vos équipes doivent-elles être prêtes ?',
      financement: 'Qui financera la formation ?',
      employeur: 'Nom de votre employeur',
      structure: 'Nom de la structure',
      fonction: 'Votre fonction',
      secteur: 'Secteur d’activité',
      effectif: 'Combien de personnes souhaitez-vous former ?',
      besoin: 'Que doivent savoir faire vos équipes après la formation ?',
      besoinHint: 'Une phrase suffit. Ex. : répondre seules aux demandes des clients anglophones.',
      classe: 'Classe de l’élève',
      besoinEleve: 'Quel est le besoin principal ?',
      format: 'Quel format préférez-vous ?',
      creneaux: 'Quels créneaux conviennent pour les cours ?',
      oral: 'Il reste quelques questions pour préparer vos cours. Comment préférez-vous y répondre ?',
      oralNon: 'Ici, maintenant ({n} min environ)',
      oralOui: 'De vive voix, avec Azaël Iloki',
      consentTitre: 'Votre accord',
      consentAdulte: 'J’accepte que mes réponses soient utilisées pour préparer et suivre ma formation.',
      consentEntreprise: 'J’accepte que mes réponses soient utilisées pour préparer la proposition et suivre la formation de mes équipes.',
      consentParent: 'J’accepte que mes réponses et celles de mon enfant soient utilisées pour préparer et suivre ses cours.',
      consentDetail: 'Elles sont conservées dans l’espace Google privé d’Azaël Iloki et ne sont pas partagées. Elles sont gardées pendant la formation et 12 mois après, puis supprimées ; sans suite à la proposition, elles sont supprimées au bout de 6 mois. Vous pouvez demander à les consulter ou à les supprimer à tout moment, par WhatsApp ou par courriel.',
      // Titres de partie
      presentielEnt: 'En présentiel, dans vos locaux à Lomé',
      pDemande: 'Votre demande', pContact: 'Vos coordonnées', pSuite: 'Pour la suite',
      // Navigation
      partie: 'Partie {n} sur {m}',
      reste: 'encore {n} min environ', resteFin: 'presque fini',
      suivant: 'Continuer', retour: 'Retour', envoyer: 'Envoyer', terminer: 'Terminer et envoyer',
      enregistrer: 'Enregistrer et continuer', passer: 'Passer cette question',
      autre: 'Autre', precisez: 'Précisez', facultatif: 'facultatif',
      plusieurs: 'Plusieurs réponses possibles.', max: '{n} réponses au plus.', compte: '{n} sur {m}',
      toutCocher: 'cocher toute la colonne',
      pourLangue: { Anglais: 'anglais', 'Français': 'français' },
      mots: { Anglais: { en: 'en anglais', de: 'd’anglais', la: 'l’anglais' }, 'Français': { en: 'en français', de: 'de français', la: 'le français' } },
      // Erreurs
      errChoix: 'Choisissez une réponse pour continuer.',
      errCases: 'Cochez au moins une réponse.',
      errTexte: 'Écrivez votre réponse pour continuer.',
      errGrille: 'Répondez à chaque ligne pour continuer.',
      errAccord: 'Cochez la case pour continuer.',
      errAutre: 'Précisez votre réponse.',
      errTel: 'Ce numéro semble incomplet. Vérifiez-le, avec l’indicatif.',
      errMail: 'Vérifiez l’adresse courriel.',
      errNombre: 'Écrivez un nombre entier.',
      // Enregistrement
      enreg: 'Enregistrement de votre demande…',
      enregOk: 'Demande enregistrée. Dossier {code}.',
      enregKo: 'Votre demande n’est pas encore enregistrée (connexion ?). Continuez : nous réessayons.',
      reessayer: 'Réessayer',
      plusTard: 'Continuer plus tard',
      envoi: 'Envoi en cours… Cela peut prendre une vingtaine de secondes.',
      envoiKo: 'L’envoi n’a pas abouti. Vos réponses sont gardées sur cet appareil. Vérifiez votre connexion et réessayez, ou écrivez-moi',
      surWa: 'sur WhatsApp',
      chargement: 'Chargement de la suite…',
      chargementKo: 'La suite n’a pas pu se charger. Vérifiez votre connexion.',
      // Reprise
      accordTexte: 'Ces questions préparent les cours ({n} min environ). Vous pouvez vous arrêter et reprendre plus tard.',
      accordKo: 'Cochez la case pour continuer.',
      repriseTitre: 'Reprendre où vous en étiez ?',
      repriseTexte: 'Un questionnaire commencé est gardé sur cet appareil.',
      reprendre: 'Reprendre', recommencer: 'Recommencer à zéro',
      repriseKo: 'Ce lien de reprise n’est plus valable. Écrivez-moi',
      dejaFini: 'Vous avez déjà répondu à ce questionnaire. Merci !',
      pauseTitre: 'Continuez quand vous voulez',
      pauseTexte: 'Vos réponses sont gardées sur cet appareil. Pour ouvrir le questionnaire ailleurs, gardez ce lien : il est personnel et valable 30 jours. Sur un autre appareil, la partie en cours reprend au début.',
      copier: 'Copier le lien', copie: 'Lien copié', envoyerWa: 'M’envoyer le lien sur WhatsApp',
      waReprise: 'Mon questionnaire à terminer : ',
      reprendreMaintenant: 'Reprendre maintenant',
      // Passages
      autreLangueTitre: { Anglais: 'Passons à l’anglais', 'Français': 'Passons au français' },
      autreLangueTexte: 'Vos réponses pour la première langue sont enregistrées. Il reste seulement les questions propres à la deuxième.',
      enfantTitre: 'Merci ! À {prenom} maintenant',
      enfantTexte: 'Il reste un court questionnaire que {prenom} remplit lui-même ou elle-même (5 minutes environ). Passez-lui le téléphone quand vous êtes prêts.',
      enfantOui: 'Commencer avec {prenom}', enfantNon: 'Plus tard',
      // Fins
      finTitre: 'Merci, tout est bien reçu.',
      finDossier: 'Votre dossier : {code}',
      finEntretien: 'Prochaine étape : un court entretien de 15 à 20 minutes pour préciser vos besoins. Choisissez le moment qui vous convient.',
      finEntretienWa: 'Prochaine étape : un court entretien de 15 à 20 minutes pour préciser vos besoins. Dites-moi vos disponibilités.',
      finOral: 'C’est noté : nous verrons la suite de vive voix. Choisissez un moment, ou écrivez-moi sur WhatsApp.',
      finSimple: 'Je vous recontacte par le moyen que vous avez choisi pour la suite.',
      finEleve: 'Merci {prenom} ! Tu peux rendre le téléphone à ton parent.',
      reserver: 'Choisir un créneau', dispoWa: 'Écrire sur WhatsApp',
      waDispo: 'Bonjour, j’ai rempli le formulaire de votre site (dossier {code}). Voici mes disponibilités pour l’entretien : ',
      // Test de positionnement (registre : TestNiveau.js) : le lien arrive avec la réponse de Google
      test: 'Prochaine étape : un test de positionnement d’environ 20 minutes. Installez-vous au calme, avec des écouteurs si possible.',
      tests: 'Prochaine étape : deux tests de positionnement, un par langue, d’environ 20 minutes chacun. Vous pouvez les passer à deux moments différents, au calme, avec des écouteurs si possible.',
      testOral: 'C’est noté : nous parlerons de vos besoins de vive voix, pendant l’entretien.',
      testAttente: 'Prochaine étape : un test de positionnement d’environ 20 minutes. Je vous envoie votre lien personnel par le moyen de contact que vous avez choisi.',
      testDebut: 'Commencer le test', testDebutL: { Anglais: 'Commencer le test d’anglais', 'Français': 'Commencer le test de français' },
      testNom: { Anglais: 'Test d’anglais', 'Français': 'Test de français' },
      testApres: 'À la fin du test, vous choisirez un créneau pour notre entretien de 15 à 20 minutes : l’oral et vos objectifs.',
      testsApres: 'À la fin du deuxième test, vous choisirez un créneau pour notre entretien de 15 à 20 minutes : l’oral et vos objectifs.',
      testGarderTitre: 'Pas maintenant ?', testGarder: 'Gardez ce lien pour plus tard. Il est personnel.', testsGarder: 'Gardez ces liens pour plus tard. Ils sont personnels.',
      waTest: 'Mon test de positionnement : ',
      parentTest: 'Au parent : la prochaine étape est un test de positionnement d’environ 20 minutes. {prenom} répond sans aide, au calme, avec des écouteurs si possible. Les réponses sont enregistrées sous un code, sans nom.',
      parentOui: 'J’autorise {prenom} à passer le test',
      parentPret: 'C’est noté, merci. {prenom} peut commencer maintenant ou plus tard.',
      parentApres: 'À la fin du test, vous choisirez un créneau pour notre entretien de 15 à 20 minutes, en votre présence.',
      sansPrenom: ['Votre enfant', 'mon enfant'],
      testKo: 'La connexion a échoué. Réessayez, ou écrivez-moi : je vous enverrai le lien.',
      ensuiteEnt: 'Ensuite : le questionnaire de chaque participant, puis votre proposition de formation.',
      equipeTitre: 'Le lien pour vos participants',
      equipeTexte: 'Chaque personne à former remplit son propre questionnaire avec ce lien. Partagez-le quand vous êtes prêt(e).',
      waEquipe: 'Bonjour, merci de remplir ce questionnaire pour préparer votre formation (10 minutes environ) : ',
      partagerWa: 'Partager sur WhatsApp',
      equipeAccueil: 'Votre employeur organise cette formation. Vos réponses préparent des cours adaptés à votre travail.',
      intro: 'Vos réponses restent confidentielles. Vous préférez répondre par message vocal ou par téléphone ?',
      introWa: 'Écrivez-moi sur WhatsApp.'
    },
    en: {
      profil: 'Who is this request for?',
      profilHint: 'Under 18? Please ask a parent to fill in this form.',
      nom: 'Your full name',
      pref: 'How would you like to be contacted?',
      coordPhone: 'WhatsApp or phone number (with country code)',
      coordEmail: 'Email address',
      langue: 'Which language would you like to learn?',
      langueEnt: 'Which language do your staff need to work on?',
      langueEleve: 'Which language does the pupil need to work on?',
      raison: 'Why do you want to learn?',
      examenPrep: 'Are you preparing for a language exam?',
      examen: 'Which one?',
      objectif: 'By the end of the training, what do you want to be able to do that you can’t do yet?',
      objectifHint: 'One sentence is enough. e.g. lead a meeting without preparing my sentences; get by in everyday life in Montreal.',
      echeance: 'How soon do you need to be ready?',
      echeanceEnt: 'How soon do your staff need to be ready?',
      financement: 'Who will pay for the training?',
      employeur: 'Your employer’s name',
      structure: 'Organisation name',
      fonction: 'Your role',
      secteur: 'Sector',
      effectif: 'How many people do you want to train?',
      besoin: 'What should your staff be able to do after the training?',
      besoinHint: 'One sentence is enough. e.g. handle requests from English-speaking customers on their own.',
      classe: 'Pupil’s class (French system)',
      besoinEleve: 'What is the main need?',
      format: 'Which format do you prefer?',
      creneaux: 'Which times would suit the lessons?',
      oral: 'A few questions are left to prepare your lessons. How would you like to answer them?',
      oralNon: 'Here, now (about {n} min)',
      oralOui: 'By voice, with Azaël Iloki',
      consentTitre: 'Your consent',
      consentAdulte: 'I agree that my answers may be used to prepare and follow up my training.',
      consentEntreprise: 'I agree that my answers may be used to prepare the proposal and follow up my staff’s training.',
      consentParent: 'I agree that my answers and my child’s may be used to prepare and follow up their lessons.',
      consentDetail: 'They are stored in Azaël Iloki’s private Google storage and are not shared. They are kept during the training and for 12 months after, then deleted; if you don’t go ahead with the proposal, they are deleted after 6 months. You can ask to see or delete them at any time, by WhatsApp or email.',
      presentielEnt: 'In person, on your premises in Lomé',
      pDemande: 'Your request', pContact: 'Your contact details', pSuite: 'Next steps',
      partie: 'Part {n} of {m}',
      reste: 'about {n} min left', resteFin: 'almost done',
      suivant: 'Continue', retour: 'Back', envoyer: 'Send', terminer: 'Finish and send',
      enregistrer: 'Save and continue', passer: 'Skip this question',
      autre: 'Other', precisez: 'Please specify', facultatif: 'optional',
      plusieurs: 'You can choose more than one.', max: 'Up to {n} answers.', compte: '{n} of {m}',
      toutCocher: 'tick the whole column',
      pourLangue: { Anglais: 'English', 'Français': 'French' },
      mots: { Anglais: { en: 'in English', de: 'English', la: 'English' }, 'Français': { en: 'in French', de: 'French', la: 'French' } },
      errChoix: 'Choose an answer to continue.',
      errCases: 'Tick at least one answer.',
      errTexte: 'Write your answer to continue.',
      errGrille: 'Answer every line to continue.',
      errAccord: 'Tick the box to continue.',
      errAutre: 'Please specify your answer.',
      errTel: 'This number looks incomplete. Check it, with the country code.',
      errMail: 'Check the email address.',
      errNombre: 'Write a whole number.',
      enreg: 'Saving your request…',
      enregOk: 'Request saved. File {code}.',
      enregKo: 'Your request isn’t saved yet (connection?). Carry on: we’re trying again.',
      reessayer: 'Try again',
      plusTard: 'Continue later',
      envoi: 'Sending… This can take around twenty seconds.',
      envoiKo: 'Your answers could not be sent. They are kept on this device. Check your connection and try again, or message me',
      surWa: 'on WhatsApp',
      chargement: 'Loading the next part…',
      chargementKo: 'The next part could not load. Check your connection.',
      accordTexte: 'These questions prepare the lessons (about {n} min). You can stop and come back later.',
      accordKo: 'Tick the box to continue.',
      repriseTitre: 'Pick up where you left off?',
      repriseTexte: 'A questionnaire you started is kept on this device.',
      reprendre: 'Resume', recommencer: 'Start again',
      repriseKo: 'This link is no longer valid. Message me',
      dejaFini: 'You have already answered this questionnaire. Thank you!',
      pauseTitre: 'Carry on whenever you like',
      pauseTexte: 'Your answers are kept on this device. To open the questionnaire somewhere else, keep this link: it is personal and valid for 30 days. On another device, the current part starts from its beginning.',
      copier: 'Copy the link', copie: 'Link copied', envoyerWa: 'Send myself the link on WhatsApp',
      waReprise: 'My questionnaire to finish: ',
      reprendreMaintenant: 'Resume now',
      autreLangueTitre: { Anglais: 'Now for English', 'Français': 'Now for French' },
      autreLangueTexte: 'Your answers for the first language are saved. Only the questions specific to the second one are left.',
      enfantTitre: 'Thank you! Over to {prenom}',
      enfantTexte: 'One short questionnaire is left, for {prenom} to fill in (about 5 minutes, in French). Hand over the phone when you’re both ready.',
      enfantOui: 'Start with {prenom}', enfantNon: 'Later',
      finTitre: 'Thank you, everything has been received.',
      finDossier: 'Your file: {code}',
      finEntretien: 'Next step: a short 15–20 minute conversation to clarify your needs. Pick the time that suits you.',
      finEntretienWa: 'Next step: a short 15–20 minute conversation to clarify your needs. Tell me when you’re free.',
      finOral: 'Noted: we’ll go through the rest by voice. Pick a time, or message me on WhatsApp.',
      finSimple: 'I’ll get back to you through the channel you chose for the next step.',
      finEleve: 'Merci {prenom} ! Tu peux rendre le téléphone à ton parent.',
      reserver: 'Pick a time', dispoWa: 'Message on WhatsApp',
      waDispo: 'Hello, I filled in the form on your website (file {code}). Here is when I’m free for the conversation: ',
      test: 'Next step: a placement test of about 20 minutes. Sit somewhere quiet, with earphones if you can.',
      tests: 'Next step: two placement tests, one for each language, about 20 minutes each. You can take them at two different times, somewhere quiet, with earphones if you can.',
      testOral: 'Noted: we’ll talk through your needs by voice, during the conversation.',
      testAttente: 'Next step: a placement test of about 20 minutes. I’ll send you your personal link through the channel you chose.',
      testDebut: 'Start the test', testDebutL: { Anglais: 'Start the English test', 'Français': 'Start the French test' },
      testNom: { Anglais: 'English test', 'Français': 'French test' },
      testApres: 'At the end of the test, you’ll pick a time for our 15–20 minute conversation: speaking and your goals.',
      testsApres: 'At the end of the second test, you’ll pick a time for our 15–20 minute conversation: speaking and your goals.',
      testGarderTitre: 'Not now?', testGarder: 'Keep this link for later. It is personal.', testsGarder: 'Keep these links for later. They are personal.',
      waTest: 'My placement test: ',
      parentTest: 'To the parent: the next step is a placement test of about 20 minutes. {prenom} answers without help, somewhere quiet, with earphones if possible. The instructions are in French. The answers are saved under a code, without a name.',
      parentOui: 'I agree that {prenom} may take the test',
      parentPret: 'Noted, thank you. {prenom} can start now or later.',
      parentApres: 'At the end of the test, you’ll pick a time for our 15–20 minute conversation, with you present.',
      sansPrenom: ['Your child', 'my child'],
      testKo: 'The connection failed. Try again, or message me and I’ll send you the link.',
      ensuiteEnt: 'After that: each participant’s questionnaire, then your training proposal.',
      equipeTitre: 'The link for your participants',
      equipeTexte: 'Each person to be trained fills in their own questionnaire with this link. Share it when you’re ready.',
      waEquipe: 'Hello, please fill in this questionnaire to prepare your training (about 10 minutes): ',
      partagerWa: 'Share on WhatsApp',
      equipeAccueil: 'Your employer is organising this training. Your answers help prepare lessons that fit your work.',
      intro: 'Your answers stay confidential. Would you rather answer by voice message or phone?',
      introWa: 'Message me on WhatsApp.'
    }
  };

  // Partie 1 : v = valeur envoyée (français), fr / en = libellé affiché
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
      { v: 'Plaisir ou culture personnelle', fr: 'Pour mon plaisir ou une autre raison personnelle', en: 'For pleasure or another personal reason' }
    ],
    // Rangs 0 à 4 : français ; 5 à 8 : anglais (même ordre que la question « examen » de Google)
    examen: [
      { v: 'TCF Canada', fr: 'TCF Canada', en: 'TCF Canada' }, { v: 'TCF tout public', fr: 'TCF tout public', en: 'TCF (general)' },
      { v: 'TEF Canada', fr: 'TEF Canada', en: 'TEF Canada' }, { v: 'DELF', fr: 'DELF', en: 'DELF' }, { v: 'DALF', fr: 'DALF', en: 'DALF' },
      { v: 'TOEFL', fr: 'TOEFL', en: 'TOEFL' }, { v: 'IELTS', fr: 'IELTS', en: 'IELTS' }, { v: 'TOEIC', fr: 'TOEIC', en: 'TOEIC' },
      { v: 'Un examen Cambridge', fr: 'Un examen Cambridge', en: 'A Cambridge exam' }
    ],
    creneaux: [
      { v: 'Semaine matin', fr: 'En semaine, le matin', en: 'Weekday mornings' },
      { v: 'Semaine midi', fr: 'En semaine, à midi', en: 'Weekday lunchtime' },
      { v: 'Semaine soir', fr: 'En semaine, le soir', en: 'Weekday evenings' },
      { v: 'Samedi', fr: 'Le samedi', en: 'Saturdays' }
    ],
    ouiNon: [{ v: 'Oui', fr: 'Oui', en: 'Yes' }, { v: 'Non', fr: 'Non', en: 'No' }],
    echeance: [
      { v: 'Moins d’1 mois', fr: 'Dans moins d’1 mois', en: 'Within 1 month' },
      { v: '1 à 3 mois', fr: 'Dans 1 à 3 mois', en: 'In 1 to 3 months' },
      { v: '3 à 6 mois', fr: 'Dans 3 à 6 mois', en: 'In 3 to 6 months' },
      { v: 'Plus de 6 mois', fr: 'Dans plus de 6 mois', en: 'In more than 6 months' },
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
      { v: '1', fr: '1', en: '1' }, { v: '2 à 5', fr: '2 à 5', en: '2 to 5' },
      { v: '6 à 10', fr: '6 à 10', en: '6 to 10' }, { v: 'Plus de 10', fr: 'Plus de 10', en: 'More than 10' }
    ],
    classe: [
      { v: '6e', fr: '6e', en: '6e (Year 7)' }, { v: '5e', fr: '5e', en: '5e (Year 8)' },
      { v: '4e', fr: '4e', en: '4e (Year 9)' }, { v: '3e', fr: '3e', en: '3e (Year 10)' },
      { v: 'Seconde', fr: 'Seconde', en: 'Seconde (Year 11)' }, { v: 'Première', fr: 'Première', en: 'Première (Year 12)' },
      { v: 'Terminale', fr: 'Terminale', en: 'Terminale (Year 13)' }
    ],
    besoinEleve: [
      { v: 'Améliorer ses notes en classe', fr: 'Améliorer ses notes en classe', en: 'Improve marks in class' },
      { v: 'Préparer le BEPC', fr: 'Préparer le BEPC', en: 'Prepare for the BEPC' },
      { v: 'Préparer le BAC I', fr: 'Préparer le BAC I (fin de Première)', en: 'Prepare for the BAC I (end of Première)' },
      { v: 'Préparer le BAC II', fr: 'Préparer le BAC II (fin de Terminale)', en: 'Prepare for the BAC II (end of Terminale)' },
      { v: 'Préparer un examen certifiant', fr: 'Préparer un examen de langue certifiant (hors BEPC et BAC)', en: 'Prepare for a language certificate (not BEPC or BAC)' }
    ],
    format: [
      { v: 'En ligne', fr: 'En ligne', en: 'Online' },
      { v: 'En présentiel', fr: 'En présentiel à Lomé (chez vous ou sur votre lieu de travail)', en: 'In person in Lomé (at your home or workplace)' },
      { v: 'Les deux', fr: 'Les deux me conviennent', en: 'Either suits me' },
      { v: 'Pas encore décidé', fr: 'Je ne sais pas encore', en: 'Not sure yet' }
    ]
  };

  /* ------------------------------------------------------------------ outils */

  var uid = 0;
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else if (v !== false && v != null) n.setAttribute(k, v);
    });
    (enfants || []).forEach(function (c) { if (c != null && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  /** Titre sans coupure au trait d'union (« devez-vous » reste entier). */
  function insecable(texte) {
    return String(texte).split(/(\S+-\S+)/).filter(Boolean).map(function (x) { return /\S-\S/.test(x) ? el('span', { class: 'nf-entier', text: x }) : x; });
  }
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] == null ? '' : o[k]; }); }
  function jetonNeuf() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16)), h = '';
    for (var i = 0; i < 16; i++) h += (i === 4 || i === 6 || i === 8 || i === 10 ? '-' : '') + ('0' + b[i].toString(16)).slice(-2);
    return h;
  }
  function vide(v) { return v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && 'autre' in v && !String(v.autre).trim()); }
  function attendre(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ------------------------------------------------------------------ le formulaire */

  function construire(root) {
    var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'fr';
    var t = T[lang];
    /** La partie de l'élève est en français, boutons compris, même si le parent a répondu en anglais. */
    function langueEcran() {
      var fr = S.phase === 'p2' && S.q === 'Q3';
      t = fr ? T.fr : T[lang];
      if (fr && lang !== 'fr') root.setAttribute('lang', 'fr'); else root.removeAttribute('lang');
    }
    var endpoint = root.getAttribute('data-endpoint') || '';
    var wa = (root.getAttribute('data-whatsapp') || '').replace(/\D/g, '');
    var calendly = root.getAttribute('data-calendly') || '';
    var params = new URLSearchParams(location.search);
    var defs = {};          // questionnaires chargés
    var debutEcran = Date.now();
    var enCours = null;     // envoi de la partie 1 en cours (promesse)
    var pointeur = 0;       // dernier appui à la souris ou au doigt (avance automatique)
    var S;

    function etatNeuf() {
      return { v: 3, lang: lang, cree: Date.now(), ms: 0, jeton: jetonNeuf(), a: {}, pos: 'profil', phase: 'p1', code: '', envoye: false,
        q: '', langue: '', r: {}, fait: [], groupe: '' };
    }
    function garder() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* navigation privée */ } }
    function oublier() { try { localStorage.removeItem(CLE); } catch (e) { /* idem */ } }
    function brouillon() {
      try {
        var b = JSON.parse(localStorage.getItem(CLE) || 'null');
        if (b && b.v === 3 && b.phase !== 'fin' && Date.now() - b.cree < JOURS_BROUILLON * 864e5) return b;
        if (b) localStorage.removeItem(CLE);
      } catch (e) { /* brouillon illisible */ }
      return null;
    }

    /* ---------- échanges avec Google ---------- */

    function poster(donnees, delai) {
      var ctl = window.AbortController ? new AbortController() : null;
      var minuteur = ctl && setTimeout(function () { ctl.abort(); }, delai || 60000);
      var corps = donnees instanceof URLSearchParams ? donnees : new URLSearchParams(donnees);
      return fetch(endpoint, { method: 'POST', body: corps, credentials: 'omit', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json(); })
        .finally(function () { clearTimeout(minuteur); });
    }

    /** Partie 1 : le même jeton à chaque essai, donc jamais deux dossiers pour une demande. */
    function envoyerPartie1() {
      if (S.envoye) return Promise.resolve(true);
      if (enCours) return enCours;
      var d = new URLSearchParams();
      var a = S.a;
      Object.keys(a).forEach(function (k) {
        var v = a[k];
        if (vide(v)) return;
        if (Array.isArray(v)) v.forEach(function (x) { d.append(k, x); });
        else if (typeof v === 'object') { d.append(k, 'Autre'); d.append(k + '_autre', v.autre); }
        else d.append(k, v);
      });
      d.set('consentement', 'oui');
      d.append('website', piege.value);
      d.append('langue_site', lang);
      d.append('version', VERSION);
      d.append('jeton', S.jeton);
      if (S.groupe) d.append('groupe', S.groupe);
      d.append('dt', String(S.ms + 5000)); // temps cumulé ; + 5 s : l'écran d'accord compte toujours
      var dt = S.ms;
      if (dt < 4000) d.set('dt', String(dt));

      majBandeau('enreg');
      enCours = (function essai(n) {
        return poster(d).then(function (r) {
          if (r.result !== 'ok') { var e = new Error(r.reason || 'refus'); e.refus = true; throw e; }
          S.envoye = true; S.code = r.code || ''; S.test = r.test || [];
          garder();
          return true;
        }).catch(function (e) {
          if (e.refus || n >= 3) throw e;
          return attendre(1500 * n * n).then(function () { return essai(n + 1); });
        });
      })(1).then(function (ok) { enCours = null; majBandeau(S.code ? 'enregOk' : ''); return ok; },
        function (e) { enCours = null; majBandeau('enregKo'); throw e; });
      return enCours;
    }

    /** Un questionnaire détaillé. « encours » : un essai précédent n'est pas fini, on redemande. */
    function envoyerSuite(q, langue, reponses) {
      return envoyerPartie1().then(function () {
        return (function essai(n) {
          return poster({ action: 'suite', jeton: S.jeton, q: q, langue: langue, lang: q === 'Q3' ? 'fr' : lang, version: VERSION, accord: S.accord || '', reponses: JSON.stringify(reponses) }, 120000)
            .then(function (r) {
              if (r.result === 'encours' && n < 12) return attendre(5000).then(function () { return essai(n + 1); });
              if (r.result !== 'ok') { var e = new Error(r.reason || 'refus'); e.refus = true; throw e; }
              return r;
            })
            .catch(function (e) {
              if (e.refus || n >= 3) throw e;
              return attendre(2500 * n).then(function () { return essai(n + 1); });
            });
        })(1);
      });
    }

    /* ---------- questionnaires détaillés ---------- */

    function nomDef(q) { return q.toLowerCase() + '-' + (q === 'Q3' ? 'fr' : lang); }
    function charger(q) {
      var n = nomDef(q);
      if (defs[n]) return Promise.resolve(defs[n]);
      return fetch(new URL('suite-v3/' + n + '.json?v=83c90512', ICI || location.href).href).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (d) {
        d.items = {};
        d.ecrans.forEach(function (e) { e.champs.forEach(function (c) { d.items[c.k] = c; }); });
        return (defs[n] = d);
      });
    }
    function cleR() { return S.q + (S.langue ? '|' + S.langue : ''); }
    function R() { return S.r[cleR()] || (S.r[cleR()] = {}); }
    function deuxLangues() { return S.a.langue === 'Les deux' && S.a.profil === 'Adulte'; }

    /** L'examen préparé concerne-t-il la langue de ce questionnaire ? (« Les deux » : d'après l'examen choisi) */
    function examenIci() {
      var a = S.a;
      if (a.examen_prep !== 'Oui') return false;
      if (!deuxLangues()) return true;
      var i = O.examen.findIndex(function (x) { return x.v === a.examen; });
      return S.langue === (i >= 0 && i <= 4 ? 'Français' : 'Anglais');
    }
    /** Conditions d'affichage : [[clé, valeurs]], toutes vraies. « a.x » : partie 1 ; sinon rangs du choix. */
    function vrai(si) {
      return (si || []).every(function (c) {
        var k = c[0], l = c[1];
        if (k === 'examen') return l.indexOf(examenIci() ? 1 : 0) >= 0;
        if (k === 'employeur') return l.indexOf(employeurPaie() ? 1 : 0) >= 0;
        if (k.slice(0, 2) === 'a.') {
          var v = S.a[k.slice(2)] || '';
          if (typeof v === 'object') v = 'Autre';
          return l[0].charAt(0) === '!' ? l.indexOf('!' + v) < 0 : l.indexOf(v) >= 0;
        }
        var q = defs[nomDef(S.q)].items[k];
        return l.indexOf(q.tous.indexOf(R()[k])) >= 0;
      });
    }
    function employeurPaie() {
      if (S.a.financement) return S.a.financement === 'Son employeur';
      var d = defs[nomDef(S.q)];
      return S.q === 'Q1' && !!R().q36 && R().q36 === d.ded.q36[1];
    }
    function mots(s) { return s && S.langue ? fmt(s, t.mots[S.langue]) : s; }

    /** Écrans de la suite : ceux dont les conditions sont remplies, dans l'ordre. */
    function ecransSuite() {
      var d = defs[nomDef(S.q)];
      var deuxieme = S.q === 'Q1' && deuxLangues() && S.fait.length > 0;
      var out = [];
      d.ecrans.forEach(function (e) {
        if ((e.unefois && deuxieme) || !vrai(e.si)) return;
        var champs = e.champs.map(function (x) {
          var c = Object.assign({}, x, { titre: mots(x.titre), aide: mots(x.aide) });
          if (x.si) c.si = function () { return vrai(x.si); };
          return c;
        });
        out.push({ id: e.id, titre: e.titre, aide: mots(e.aide), champs: champs });
      });
      if (out.length) out[out.length - 1].dernier = true;
      return out;
    }

    /** Réponses que d'autres réponses donnent déjà : envoyées sans être demandées. */
    function deduites() {
      var o = {}, a = S.a, D = defs[nomDef(S.q)].ded, r = R();
      if (S.q === 'Q1' && employeurPaie()) o.mp6 = D.mp6[0];
      if (S.q === 'Q2') {
        var l = ['Anglais', 'Français'].indexOf(a.langue);
        if (l >= 0) [1, 2, 3].forEach(function (n) { if (r['f' + n + '_q16']) o['f' + n + '_q18'] = D.f1_q18[l]; });
        var doc = defs[nomDef('Q2')].items.q29.tous.indexOf(r.q29);
        if (doc >= 0) o.q36 = D.q36[doc === 2 ? 2 : 0];
      }
      if (S.q === 'Q4') {
        var b = a.besoin_eleve;
        if (typeof b === 'object') o.q9 = [b.autre];
        else o.q9 = [b === 'Améliorer ses notes en classe' ? D.q9[0] : /BEPC|BAC/.test(b) ? D.q9[1] : 'Un examen de langue certifiant'];
      }
      if (S.q === 'Q3') {
        // La classe dit l'examen de l'année en cours ou de la suivante ; un examen hors école vient du parent
        var rang = a.besoin_eleve === 'Préparer un examen certifiant' ? 4 : { '4e': 0, '3e': 0, 'Seconde': 1, 'Première': 1, 'Terminale': 2 }[a.classe];
        o.q10 = D.q10[rang == null ? 3 : rang];
        if (rang == null) o.q11 = D.q11[3];
      }
      return o;
    }

    /* ---------- partie 1 ---------- */

    function opt(liste) { return liste.map(function (o) { return { v: o.v, l: o[lang] }; }); }
    function ecransPartie1() {
      var a = S.a, p = a.profil, g = !!S.groupe, out = [];
      var ajoute = function (id, titre, champs, x) { out.push(Object.assign({ id: id, titre: titre, champs: champs }, x || {})); };
      if (!g) ajoute('profil', t.pDemande, [{ k: 'profil', type: 'choix', oblig: 1, titre: t.profil, aide: t.profilHint, choix: opt(O.profil) }]);
      if (!p) return out;
      ajoute('langue', t.pDemande, [{ k: 'langue', type: 'choix', oblig: 1, titre: p === 'Parent' ? t.langueEleve : p === 'Entreprise' ? t.langueEnt : t.langue, choix: opt(O.langue) }], g ? { aide: t.equipeAccueil } : null);
      if (p === 'Adulte') {
        if (!g) ajoute('raison', t.pDemande, [{ k: 'raison', type: 'choix', oblig: 1, titre: t.raison, choix: opt(O.raison) }]);
        ajoute('examen', t.pDemande, [
          { k: 'examen_prep', type: 'choix', oblig: 1, titre: t.examenPrep, choix: opt(O.ouiNon) },
          { k: 'examen', type: 'choix', oblig: 1, autre: 1, serre: 1, titre: t.examen, choix: opt(O.examen.filter(function (x, i) { return a.langue === 'Les deux' || (a.langue === 'Français') === (i <= 4); })), si: function () { return S.a.examen_prep === 'Oui'; } }]);
        ajoute('objectif', t.pDemande, [{ k: 'objectif', type: 'paragraphe', court: 1, oblig: 1, titre: t.objectif, aide: t.objectifHint }]);
        ajoute('echeance', t.pDemande, [{ k: 'echeance', type: 'choix', oblig: 1, titre: t.echeance, choix: opt(O.echeance) }]);
      } else if (p === 'Entreprise') {
        ajoute('structure', t.pDemande, [
          { k: 'structure', type: 'texte', oblig: 1, titre: t.structure, auto: 'organization' },
          { k: 'fonction', type: 'texte', oblig: 1, titre: t.fonction, auto: 'organization-title' }]);
        ajoute('secteur', t.pDemande, [{ k: 'secteur', type: 'choix', oblig: 1, autre: 1, titre: t.secteur, choix: opt(O.secteur) }]);
        ajoute('besoin', t.pDemande, [{ k: 'besoin', type: 'paragraphe', court: 1, oblig: 1, titre: t.besoin, aide: t.besoinHint }]);
        ajoute('echeance_ent', t.pDemande, [{ k: 'echeance_ent', type: 'choix', oblig: 1, titre: t.echeanceEnt, choix: opt(O.echeance) }]);
      } else {
        ajoute('classe', t.pDemande, [{ k: 'classe', type: 'choix', oblig: 1, serre: 1, titre: t.classe, choix: opt(O.classe) }]);
        ajoute('besoin_eleve', t.pDemande, [{ k: 'besoin_eleve', type: 'choix', oblig: 1, autre: 1, titre: t.besoinEleve, choix: opt(O.besoinEleve) }]);
      }
      ajoute('format', t.pDemande, [{ k: 'format', type: 'choix', oblig: 1, titre: t.format, choix: opt(O.format).map(function (x) { return x.v === 'En présentiel' && p === 'Entreprise' ? { v: x.v, l: t.presentielEnt } : x; }) }]);
      var mail = a.preference === 'Courriel';
      ajoute('contact', t.pContact, [
        { k: 'nom', type: 'texte', oblig: 1, titre: t.nom, auto: 'name' },
        { k: 'preference', type: 'choix', oblig: 1, serre: 1, titre: t.pref, choix: opt(O.pref), redessine: 1 },
        { k: 'coordonnee', type: 'texte', oblig: 1, titre: mail ? t.coordEmail : t.coordPhone, saisie: mail ? 'email' : 'tel', auto: mail ? 'email' : 'tel', si: function () { return !!S.a.preference; } }]);
      if (p !== 'Parent' || a.langue !== 'Français') ajoute('oral', t.pSuite, [{ k: 'reponse_orale', type: 'choix', oblig: 1, titre: t.oral, choix: [{ v: 'Non', l: fmt(t.oralNon, { n: minutesSuite() }) }, { v: 'Oui', l: t.oralOui }] }]);
      if (a.reponse_orale === 'Oui' || (p === 'Parent' && a.langue === 'Français')) {
        if (p === 'Entreprise') ajoute('effectif', t.pSuite, [{ k: 'effectif', type: 'choix', oblig: 1, serre: 1, titre: t.effectif, choix: opt(O.effectif) }]);
        ajoute('creneaux', t.pSuite, [{ k: 'creneaux', type: 'cases', oblig: 1, titre: t.creneaux, choix: opt(O.creneaux) }]);
        if (p === 'Adulte' && !g) ajoute('financement', t.pSuite, [
          { k: 'financement', type: 'choix', autre: 1, titre: t.financement, choix: opt(O.financement) },
          { k: 'employeur', type: 'texte', titre: t.employeur, si: function () { return S.a.financement === 'Son employeur'; } }]);
      }
      ajoute('accord', t.pSuite, [{ k: 'accord', type: 'accord', oblig: 1, titre: t.consentTitre, detail: t.consentDetail, choix: [{ v: 'oui', l: t['consent' + p] }] }], { dernier: true });
      return out;
    }

    /** Le questionnaire qui suit la partie 1, ou '' (réponse de vive voix, ou soutien scolaire en français : pas de questionnaire). */
    function questionnaireSuivant() {
      var a = S.a;
      if (a.reponse_orale === 'Oui') return '';
      if (a.profil === 'Entreprise') return 'Q2';
      if (a.profil === 'Parent') return a.langue === 'Français' ? '' : 'Q4';
      return 'Q1';
    }

    /* ---------- progression ---------- */

    /** Durée annoncée de la suite (l'enfant a sa propre partie, annoncée à part). */
    function minutesSuite() { return S.a.profil === 'Adulte' ? (S.a.langue === 'Les deux' ? 10 : 7) : S.a.profil === 'Entreprise' ? 5 : 3; }

    function secondes(e) {
      return e.champs.reduce(function (n, c) {
        if (c.si && !c.si()) return n;
        return n + (c.type === 'paragraphe' ? (c.court ? 40 : 75) : c.type === 'grille' ? (c.escalier ? 18 : 10 * c.lignes.length) : c.type === 'accord' ? 15 : c.type === 'choix' || c.type === 'liste' ? 10 : 20);
      }, 0);
    }
    function parties() {
      if (S.a.profil === 'Parent') return S.a.langue === 'Français' || S.a.reponse_orale === 'Oui' ? 1 : 3;
      return S.a.reponse_orale === 'Oui' ? 1 : 2;
    }
    function numeroPartie() { return S.phase === 'p1' ? 1 : S.q === 'Q3' ? 3 : 2; }

    /* ---------- structure de la page ---------- */

    var piege = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
    var barre = el('div', { class: 'nf-barre' }, [el('span')]);
    var etape = el('p', { class: 'nf-etape' });
    var bandeau = el('p', { class: 'nf-bandeau', role: 'status', hidden: true });
    var scene = el('div', { class: 'nf-scene' });
    var tete = el('div', { class: 'nf-tete' }, [etape, barre]);
    root.classList.add('nf');
    root.replaceChildren(
      el('div', { class: 'nf-hp', 'aria-hidden': 'true' }, [el('label', { text: 'Website' }, [piege])]),
      tete, bandeau, scene);
    root.addEventListener('pointerup', function () { pointeur = Date.now(); });

    function majBandeau(cle) {
      bandeau.hidden = !cle || S.phase === 'p1';
      if (!cle) return;
      bandeau.className = 'nf-bandeau' + (cle === 'enregKo' ? ' nf-bandeau--ko' : '');
      bandeau.replaceChildren(document.createTextNode(fmt(t[cle], { code: S.code })));
      if (cle === 'enregKo') bandeau.appendChild(el('button', { type: 'button', class: 'nf-lien', text: t.reessayer, onclick: function () { envoyerPartie1().catch(function () {}); } }));
    }
    window.addEventListener('online', function () { if (S && S.phase !== 'p1' && !S.envoye) envoyerPartie1().catch(function () {}); });

    function lienWa(texte, libelle, classe) {
      return el('a', { class: classe || null, href: 'https://wa.me/' + wa + (texte ? '?text=' + encodeURIComponent(texte) : ''), target: '_blank', rel: 'noopener', text: libelle });
    }

    /** Remplace l'écran, place le focus sur le titre et remonte en haut du formulaire si besoin. */
    function montrer(contenu, sansFocus) {
      scene.replaceChildren.apply(scene, [].concat(contenu));
      debutEcran = Date.now();
      if (sansFocus) return;
      var h = scene.querySelector('[data-titre]');
      if (h) h.focus({ preventScroll: true });
      var haut = root.getBoundingClientRect().top;
      // Sous l'en-tête fixe du site, un titre est caché : la marge vient de scroll-margin-top (style.css)
      if (haut < parseFloat(getComputedStyle(root).scrollMarginTop) - 1 || haut > window.innerHeight * 0.45) {
        root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }

    /* ---------- champs ---------- */

    function source() { return S.phase === 'p1' ? S.a : R(); }
    function lire(c) { return source()[c.k]; }
    function ecrire(c, v) { source()[c.k] = v; garder(); }
    function choixDe(c) { return c.choix.map(function (x) { return { v: x.v, l: x.l || x.v }; }); }

    function champ(c, seul, apres) {
      var id = 'nf' + (++uid);
      var titre = insecable(c.titre);
      if (!c.oblig) titre.push(el('span', { class: 'nf-fac', text: ' (' + t.facultatif + ')' }));
      var Titre = function (tag, attrs) {
        return el(tag, Object.assign({ class: seul ? 'nf-question' : 'nf-question nf-question--petite', 'data-titre': seul || null, tabindex: seul ? '-1' : null }, attrs), titre);
      };
      // « (5 au plus) » est souvent déjà dans la question : l'aide n'ajoute la consigne que si elle manque
      var consigne = c.type === 'cases' && c.choix.length > 1
        ? (c.max ? (/\d/.test(c.titre + (c.aide || '')) ? '' : fmt(t.max, { n: c.max })) : (c.aide ? '' : t.plusieurs)) : '';
      var texteAide = [c.aide, consigne].filter(Boolean).join(' ');
      var aide = texteAide ? el('p', { class: 'nf-aide', id: id + 'a', text: texteAide }) : null;
      var erreur = el('p', { class: 'nf-erreur', id: id + 'e', role: 'alert' });
      var decrit = (aide ? id + 'a ' : '') + id + 'e';
      var noeud, corps;

      if (c.type === 'choix' || c.type === 'liste' || c.type === 'cases' || c.type === 'accord') {
        var multi = c.type === 'cases' || c.type === 'accord';
        var options = choixDe(c);
        var courant = lire(c);
        var actuel = multi ? [].concat(courant || []) : courant;
        var autreTexte = '';
        if (multi) actuel.forEach(function (x) { if (x && x.autre != null) autreTexte = x.autre; });
        else if (actuel && actuel.autre != null) autreTexte = actuel.autre;
        var autreOn = multi ? actuel.some(function (x) { return x && x.autre != null; }) : !!(actuel && actuel.autre != null);
        var liste = el('div', { class: 'nf-choix' + (c.serre || (c.type === 'liste') ? ' nf-choix--serre' : '') + (c.type === 'accord' || (multi && options.length === 1) ? ' nf-choix--accord' : '') });
        var compteur = c.max ? el('p', { class: 'nf-compte', 'aria-live': 'polite' }) : null;
        var entree = c.autre ? el('input', { type: 'text', class: 'nf-champ', maxlength: '200', placeholder: t.precisez, 'aria-label': t.autre + ' : ' + t.precisez, value: autreTexte }) : null;
        var ligneAutre = entree ? el('div', { class: 'nf-autre', hidden: !autreOn }, [entree]) : null;
        var boite = function (o, coche) {
          return el('label', { class: 'nf-option' }, [
            el('input', { type: multi ? 'checkbox' : 'radio', name: id, value: o.v, checked: coche }),
            el('span', { class: 'nf-puce', 'aria-hidden': 'true' }), el('span', { class: 'nf-libelle', text: o.l })]);
        };
        options.forEach(function (o) { liste.appendChild(boite(o, multi ? actuel.indexOf(o.v) >= 0 : actuel === o.v)); });
        if (c.autre) { liste.appendChild(boite({ v: '__autre', l: t.autre }, autreOn)); }
        var valeur = function () {
          var v = [].filter.call(liste.querySelectorAll('input'), function (i) { return i.checked; }).map(function (i) { return i.value === '__autre' ? { autre: entree.value.trim() } : i.value; });
          return multi ? v : v[0];
        };
        var limite = function () {
          if (!c.max) return;
          var n = liste.querySelectorAll('input:checked').length;
          compteur.textContent = fmt(t.compte, { n: n, m: c.max });
          [].forEach.call(liste.querySelectorAll('input'), function (i) { i.disabled = n >= c.max && !i.checked; });
        };
        limite();
        liste.addEventListener('change', function (ev) {
          var auDoigt = Date.now() - pointeur < 700;
          if (ligneAutre) {
            var on = !!liste.querySelector('input[value="__autre"]:checked');
            ligneAutre.hidden = !on;
            if (on && ev.target.value === '__autre') entree.focus();
          }
          ecrire(c, valeur()); limite(); erreur.textContent = '';
          if (apres) apres(c, auDoigt && !multi && !(ligneAutre && !ligneAutre.hidden));
        });
        if (entree) entree.addEventListener('input', function () { ecrire(c, valeur()); erreur.textContent = ''; });
        corps = [liste, ligneAutre, compteur, c.detail ? el('p', { class: 'nf-aide nf-detail', text: c.detail }) : null];
        noeud = el('fieldset', { class: 'nf-bloc', 'aria-describedby': decrit }, [Titre('legend')].concat(aide, corps, erreur));
      } else if (c.type === 'grille') {
        var g = lire(c) || [];
        var sous = c.lignes.map(function (ligne, n) {
          var nomL = id + 'l' + n;
          return el('fieldset', { class: 'nf-ligne' }, [el('legend', { text: ligne }),
            el('div', { class: 'nf-echelle' }, c.colonnes.map(function (col) {
              return el('label', { class: 'nf-option nf-option--echelle' }, [
                el('input', { type: 'radio', name: nomL, value: col, 'data-l': n, checked: g[n] === col }), el('span', { class: 'nf-libelle', text: col })]);
            }))]);
        });
        // La phrase difficile n'est posée que si la facile est au moins « Assez bien » ; sinon : « Pas encore »
        var escalier = function (v) {
          if (!c.escalier) return;
          var ouvre = c.colonnes.indexOf(v[0]) >= 2;
          sous[1].hidden = !ouvre;
          if (v[0] && !ouvre) v[1] = c.colonnes[0];
        };
        escalier(g.slice());
        noeud = el('fieldset', { class: 'nf-bloc', 'aria-describedby': decrit }, [Titre('legend'), aide].concat(sous, erreur));
        noeud.addEventListener('change', function (ev) {
          var v = [].concat(lire(c) || []);
          for (var i = 0; i < c.lignes.length; i++) if (v[i] === undefined) v[i] = null;
          var l = Number(ev.target.getAttribute('data-l'));
          v[l] = ev.target.value;
          if (l === 0 && c.escalier && c.colonnes.indexOf(v[0]) >= 2 && sous[1].hidden) { v[1] = null; [].forEach.call(sous[1].querySelectorAll('input'), function (x) { x.checked = false; }); }
          escalier(v);
          ecrire(c, v); erreur.textContent = '';
          if (apres) apres(c, Date.now() - pointeur < 700 && v.every(Boolean));
        });
      } else if (c.type === 'grilleCases') {
        var gc = lire(c) || c.lignes.map(function () { return []; });
        var tete2 = c.colonnes.map(function (col, j) {
          var m = /^(.*?) \((.*)\)$/.exec(col) || [0, col, ''];
          return el('th', { scope: 'col' }, [el('button', { type: 'button', class: 'nf-col', 'aria-label': m[1] + ' : ' + t.toutCocher, onclick: function () {
            var cases = tab.querySelectorAll('input[data-c="' + j + '"]');
            var tout = [].every.call(cases, function (x) { return x.checked; });
            [].forEach.call(cases, function (x) { x.checked = !tout; }); lireGrille();
          } }, [el('span', { text: m[1] }), el('small', { text: m[2] })])]);
        });
        var tab = el('table', { class: 'nf-dispo' }, [
          el('thead', null, [el('tr', null, [el('td')].concat(tete2))]),
          el('tbody', null, c.lignes.map(function (jour, i) {
            return el('tr', null, [el('th', { scope: 'row', text: jour })].concat(c.colonnes.map(function (col, j) {
              return el('td', null, [el('label', { class: 'nf-case' }, [
                el('input', { type: 'checkbox', 'data-r': i, 'data-c': j, checked: (gc[i] || []).indexOf(col) >= 0, 'aria-label': jour + ', ' + col }), el('span', { 'aria-hidden': 'true' })])]);
            })));
          }))]);
        var lireGrille = function () {
          ecrire(c, c.lignes.map(function (_, i) {
            return c.colonnes.filter(function (col, j) { return tab.querySelector('input[data-r="' + i + '"][data-c="' + j + '"]').checked; });
          }));
        };
        tab.addEventListener('change', lireGrille);
        noeud = el('fieldset', { class: 'nf-bloc', 'aria-describedby': decrit }, [Titre('legend'), aide, tab, erreur]);
      } else {
        var long = c.type === 'paragraphe';
        var saisie = el(long ? 'textarea' : 'input', {
          id: id, class: 'nf-champ', rows: long ? (c.court ? '2' : '4') : null, maxlength: long ? '1500' : '300', autocomplete: c.auto || (long ? null : 'off'),
          type: long ? null : c.type === 'date' ? 'date' : c.saisie || 'text', inputmode: c.entier ? 'numeric' : null, 'aria-describedby': decrit });
        saisie.value = lire(c) || '';
        saisie.addEventListener('input', function () { ecrire(c, saisie.value); erreur.textContent = ''; });
        corps = [saisie];
        noeud = el('div', { class: 'nf-bloc' }, [Titre('label', { for: id }), aide].concat(corps, erreur));
      }

      return {
        c: c, noeud: noeud,
        visible: function () { return !c.si || c.si(); },
        controle: function () {
          var v = lire(c), msg = '';
          if (c.type === 'cases' || c.type === 'accord') {
            if ([].concat(v || []).some(function (x) { return x && x.autre === ''; })) msg = t.errAutre;
            else if (c.oblig && vide(v)) msg = c.choix.length === 1 ? t.errAccord : t.errCases;
          } else if (c.type === 'choix' || c.type === 'liste') {
            if (v && v.autre === '') msg = t.errAutre; else if (c.oblig && vide(v)) msg = t.errChoix;
          } else if (c.type === 'grille') {
            if (c.oblig && !(v && v.length === c.lignes.length && v.every(Boolean))) msg = t.errGrille;
          } else if (c.type === 'grilleCases') {
            if (c.oblig && !(v || []).some(function (x) { return x.length; })) msg = t.errCases;
          } else {
            var s = String(v || '').trim();
            if (!s) { if (c.oblig) msg = t.errTexte; }
            else if (c.entier && !/^\d+$/.test(s)) msg = t.errNombre;
            else if (c.saisie === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)) msg = t.errMail;
            else if (c.saisie === 'tel' && s.replace(/\D/g, '').length < 8) msg = t.errTel;
          }
          erreur.textContent = msg;
          noeud.classList.toggle('nf-bloc--ko', !!msg);
          return !msg;
        },
        focus: function () { var x = noeud.querySelector('input:not([disabled]), textarea, select'); if (x) x.focus(); }
      };
    }

    /* ---------- un écran ---------- */

    function ecrans() { return S.phase === 'p1' ? ecransPartie1() : ecransSuite(); }

    function dessiner(sansFocus) {
      langueEcran();
      var liste = ecrans();
      var i = Math.max(0, liste.findIndex(function (e) { return e.id === S.pos; }));
      var e = liste[i];
      S.pos = e.id; garder();

      // Progression : temps restant dans la partie en cours
      var total = liste.reduce(function (n, x) { return n + secondes(x); }, 0) + (S.phase === 'p1' && !S.a.profil ? 110 : 0);
      var reste = liste.slice(i).reduce(function (n, x) { return n + secondes(x); }, 0) + (S.phase === 'p1' && !S.a.profil ? 110 : 0);
      tete.hidden = false;
      etape.replaceChildren(el('strong', { text: fmt(t.partie, { n: numeroPartie(), m: parties() }) }), document.createTextNode(' · ' + (reste < 45 ? t.resteFin : fmt(t.reste, { n: Math.max(1, Math.round(reste / 60)) }))));
      barre.firstChild.style.transform = 'scaleX(' + (0.03 + 0.97 * (1 - reste / Math.max(1, total))) + ')';

      var seul = e.champs.length === 1;
      var blocs = [];
      var apres = function (c, avancer) {
        majVisibles();
        if (c.redessine) { dessiner(true); var b = scene.querySelector('input[type=tel],input[type=email]'); if (b) b.focus(); return; }
        var restants = blocs.filter(function (b) { return b.visible(); });
        if (avancer && restants.length === 1) setTimeout(function () { if (scene.contains(blocs[0].noeud)) suivant(); }, 260);
      };
      e.champs.forEach(function (c, n) { blocs.push(champ(c, n === 0, apres)); });
      var majVisibles = function () { blocs.forEach(function (b) { b.noeud.hidden = !b.visible(); }); };
      majVisibles();

      var surtitre = e.titre + (S.phase === 'p2' && S.q === 'Q1' && deuxLangues() ? ' · ' + t.pourLangue[S.langue] : '');
      var fin = e.dernier;
      var libelle = !fin ? t.suivant : S.phase === 'p1' ? (questionnaireSuivant() ? t.enregistrer : t.envoyer) : t.terminer;
      var bouton = el('button', { type: 'submit', class: 'nf-bouton', text: libelle });
      var message = el('p', { class: 'nf-message', role: 'status' });
      var facultatif = e.champs.every(function (c) { return !c.oblig; });

      function suivant() {
        var ko = blocs.filter(function (b) { return b.visible() && !b.controle(); });
        if (ko.length) { ko[0].focus(); return; }
        // Une question de suivi masquée ne garde pas de réponse
        blocs.forEach(function (b) { if (!b.visible()) delete source()[b.c.k]; });
        S.ms += Math.min(Date.now() - debutEcran, 120000);
        var maj = ecrans();
        var ici = maj.findIndex(function (x) { return x.id === e.id; });
        if (ici < maj.length - 1) { S.pos = maj[ici + 1].id; garder(); dessiner(); return; }
        if (S.phase === 'p1') finPartie1(bouton, message); else finSuite(bouton, message);
      }

      var forme = el('form', { class: 'nf-ecran', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); suivant(); } }, [
        el('p', { class: 'nf-surtitre', text: surtitre }),
        e.aide ? el('p', { class: 'nf-intro', text: e.aide }) : null
      ].concat(blocs.map(function (b) { return b.noeud; }), [
        message,
        el('div', { class: 'nf-actions' }, [
          i > 0 ? el('button', { type: 'button', class: 'nf-retour', text: t.retour, onclick: function () { S.pos = liste[i - 1].id; garder(); dessiner(); } }) : null,
          facultatif && !fin ? el('button', { type: 'button', class: 'nf-retour nf-passer', text: t.passer, onclick: function () { blocs.forEach(function (b) { delete source()[b.c.k]; }); S.pos = liste[i + 1].id; garder(); dessiner(); } }) : null,
          bouton]),
        S.phase === 'p2' ? el('p', { class: 'nf-pied' }, [el('button', { type: 'button', class: 'nf-lien', text: t.plusTard, onclick: pause })])
          : i === 0 && wa ? el('p', { class: 'nf-pied' }, [t.intro + ' ', lienWa('', t.introWa)]) : null
      ]));
      montrer(forme, sansFocus);
    }

    /* ---------- passages d'une partie à l'autre ---------- */

    function occupe(bouton, message, texte) {
      bouton.disabled = !!texte;
      scene.classList.toggle('nf-scene--occupee', !!texte);
      message.className = 'nf-message';
      message.textContent = texte || '';
    }
    function echec(bouton, message) {
      occupe(bouton, message, '');
      message.className = 'nf-message nf-message--ko';
      message.append(t.envoiKo + (wa ? ' ' : '.'));
      if (wa) message.append(lienWa('', t.surWa), '.');
      bouton.textContent = t.reessayer;
    }

    function finPartie1(bouton, message) {
      delete S.a.accord;
      if (!S.a.reponse_orale) S.a.reponse_orale = 'Oui'; // soutien en français : la suite se fait de vive voix
      var q = questionnaireSuivant();
      if (!q) {
        occupe(bouton, message, t.envoi);
        envoyerPartie1().then(function () { finir(S.a.reponse_orale === 'Oui' ? 'oral' : 'simple', S.test); }, function () { S.a.accord = ['oui']; echec(bouton, message); });
        return;
      }
      // La demande part en arrière-plan ; la suite s'ouvre sans attendre
      S.phase = 'p2'; S.q = q; S.langue = q === 'Q1' ? (S.a.langue === 'Les deux' ? 'Anglais' : S.a.langue) : ''; S.pos = '';
      garder();
      envoyerPartie1().then(function () { if (!S.code) finir('simple'); }, function () {}); // serveur pas encore en v3 : on s'arrête comme avant
      ouvrirSuite();
    }

    function ouvrirSuite() {
      if (defs[nomDef(S.q)]) { dessiner(); return; }
      montrer(el('p', { class: 'nf-message', role: 'status', text: t.chargement }));
      charger(S.q).then(function () { dessiner(); }, function () {
        montrer(el('div', { class: 'nf-ecran' }, [
          el('p', { class: 'nf-message nf-message--ko', role: 'alert', text: t.chargementKo }),
          el('div', { class: 'nf-actions' }, [el('button', { type: 'button', class: 'nf-bouton', text: t.reessayer, onclick: ouvrirSuite })])]));
      });
    }

    /** Réponses envoyées : seulement les écrans du parcours suivi, plus les réponses déduites. */
    function recolter() {
      var r = R(), o = {}, ded = deduites();
      var plat = function (v) { return Array.isArray(v) ? v.map(plat) : v && typeof v === 'object' ? v.autre : v; };
      ecransSuite().forEach(function (e) {
        e.champs.forEach(function (c) { if ((!c.si || c.si()) && !vide(r[c.k])) o[c.k] = plat(r[c.k]); });
      });
      Object.keys(ded).forEach(function (k) { if (o[k] === undefined) o[k] = ded[k]; });
      return o;
    }

    function finSuite(bouton, message) {
      occupe(bouton, message, t.envoi);
      var q = S.q, reponses = recolter();
      envoyerSuite(q, S.langue, reponses).then(function (r) {
        scene.classList.remove('nf-scene--occupee');
        S.fait.push(cleR());
        if (q === 'Q1' && deuxLangues() && S.fait.length < 2) {
          S.langue = S.langue === 'Anglais' ? 'Français' : 'Anglais'; S.pos = ''; garder();
          passage(t.autreLangueTitre[S.langue], t.autreLangueTexte, t.suivant, t.plusTard);
        } else if (q === 'Q4') {
          var p = String(R().q6 || '').trim();
          S.enfant = p; S.q = 'Q3'; S.pos = ''; garder();
          charger('Q3').catch(function () {});
          passage(fmt(t.enfantTitre, { prenom: p }), fmt(t.enfantTexte, { prenom: p }), fmt(t.enfantOui, { prenom: p }), t.enfantNon);
        } else finir(q === 'Q2' ? 'entreprise' : q === 'Q3' ? 'eleve' : 'adulte', r.test);
      }, function () { echec(bouton, message); });
    }

    function carte(titre, contenu) {
      tete.hidden = true;
      montrer(el('div', { class: 'nf-ecran nf-carte' }, [el('h2', { class: 'nf-question', 'data-titre': true, tabindex: '-1', text: titre })].concat(contenu)));
    }
    function passage(titre, texte, oui, non) {
      majBandeau('');
      carte(titre, [el('p', { text: texte }), el('div', { class: 'nf-actions nf-actions--gauche' }, [
        el('button', { type: 'button', class: 'nf-bouton', text: oui, onclick: ouvrirSuite }),
        el('button', { type: 'button', class: 'nf-retour', text: non, onclick: pause })])]);
    }

    function adresse(cle, valeur) { return location.origin + location.pathname + '?' + cle + '=' + encodeURIComponent(valeur); }
    function partage(url, waTexte, waLibelle) {
      var copier = el('button', { type: 'button', class: 'nf-retour', text: t.copier, onclick: function () {
        var fait = function () { copier.textContent = t.copie; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(fait, function () { champ2.select(); });
        else { champ2.select(); try { document.execCommand('copy'); fait(); } catch (e) { /* le lien reste sélectionné */ } }
      } });
      var champ2 = el('input', { type: 'text', class: 'nf-champ', readonly: true, value: url, 'aria-label': t.copier });
      return el('div', { class: 'nf-partage' }, [champ2, el('div', { class: 'nf-actions nf-actions--gauche' }, [copier,
        // Un bouton, pas un lien : l'adresse personnelle ne passe pas dans les clics sortants de la mesure d'audience
        el('button', { type: 'button', class: 'nf-retour', text: waLibelle, onclick: function () { window.open('https://wa.me/?text=' + encodeURIComponent(waTexte + url), '_blank', 'noopener'); } })])]);
    }
    function pause() {
      garder(); majBandeau('');
      carte(t.pauseTitre, [el('p', { text: t.pauseTexte }), partage(adresse('reprise', S.jeton), t.waReprise, t.envoyerWa),
        el('div', { class: 'nf-actions nf-actions--gauche' }, [el('button', { type: 'button', class: 'nf-bouton', text: t.reprendreMaintenant, onclick: ouvrirSuite })])]);
    }

    /** Lancer le test, ou garder son lien. l : [{ langue, url }], un par langue à tester. */
    function blocTest(l, apres) {
      var deux = l.length > 1;
      return [
        el('div', { class: 'nf-actions nf-actions--gauche' }, l.map(function (x) {
          return el('a', { class: 'nf-bouton', href: x.url, target: '_blank', rel: 'noopener', text: deux ? t.testDebutL[x.langue] : t.testDebut });
        })),
        el('p', { class: 'nf-aide', text: apres }),
        el('div', { class: 'nf-equipe' }, [el('h3', { text: t.testGarderTitre }), el('p', { text: deux ? t.testsGarder : t.testGarder })].concat(l.map(function (x) {
          return el('div', {}, [deux ? el('p', { class: 'nf-aide', text: t.testNom[x.langue] }) : null, partage(x.url, t.waTest, t.envoyerWa)]);
        })))];
    }
    /** L'élève a fini : le parent autorise le test, puis le lien apparaît. */
    function blocParent(prenom) {
      var nom = function (texte, i) { return fmt(texte, { prenom: prenom || t.sansPrenom[i] }); };
      var zone = el('div', { class: 'nf-equipe' });
      var ko = el('p', { class: 'nf-erreur', role: 'alert' });
      var oui = el('button', { type: 'button', class: 'nf-bouton', text: nom(t.parentOui, 1), onclick: function () {
        oui.disabled = true; ko.textContent = '';
        poster({ action: 'test', jeton: S.jeton, accord: 'oui' }).then(function (r) {
          if (r.result !== 'ok') throw new Error(r.reason);
          var dit = el('p', { tabindex: '-1', text: nom(t.parentPret, 0) });
          zone.replaceChildren.apply(zone, [dit].concat(blocTest(r.test, t.parentApres)));
          dit.focus();
        }).catch(function () { oui.disabled = false; oui.textContent = t.reessayer; ko.textContent = t.testKo; });
      } });
      zone.replaceChildren(el('p', { text: nom(t.parentTest, 0) }), el('div', { class: 'nf-actions nf-actions--gauche' }, [oui]), ko);
      return zone;
    }

    function finir(type, test) {
      var code = S.code, enfant = S.enfant || '';
      S.phase = 'fin'; langueEcran(); oublier(); majBandeau('');
      var c = [];
      if (type === 'eleve') c.push(el('p', { class: 'nf-eleve', lang: 'fr', text: fmt(t.finEleve, { prenom: enfant }) }));
      if (code) c.push(el('p', { class: 'nf-dossier', text: fmt(t.finDossier, { code: code }) }));
      var l = test || [];
      if (type === 'simple') c.push(el('p', { text: t.finSimple }));
      else if (type === 'eleve') c.push(blocParent(enfant));
      else if (type === 'adulte' || (type === 'oral' && S.a.profil === 'Adulte')) {
        if (type === 'oral') c.push(el('p', { text: t.testOral }));
        c.push(el('p', { text: l.length > 1 ? t.tests : l.length ? t.test : t.testAttente }));
        if (l.length) c = c.concat(blocTest(l, l.length > 1 ? t.testsApres : t.testApres));
      } else {
        c.push(el('p', { text: type === 'oral' ? t.finOral : calendly ? t.finEntretien : t.finEntretienWa }));
        c.push(el('div', { class: 'nf-actions nf-actions--gauche' }, [
          calendly ? el('a', { class: 'nf-bouton', href: calendly, target: '_blank', rel: 'noopener', text: t.reserver }) : null,
          wa ? lienWa(fmt(t.waDispo, { code: code }), t.dispoWa, calendly ? 'nf-retour' : 'nf-bouton') : null]));
        if (type === 'entreprise') c.push(el('p', { class: 'nf-aide', text: t.ensuiteEnt }));
      }
      if (type === 'entreprise' && code) c.push(el('div', { class: 'nf-equipe' }, [el('h3', { text: t.equipeTitre }), el('p', { text: t.equipeTexte }), partage(adresse('groupe', code), t.waEquipe, t.partagerWa)]));
      carte(t.finTitre, c);
    }

    /* ---------- départ ---------- */

    function commencer() {
      S = etatNeuf();
      var g = params.get('groupe');
      if (g && /^ENT-\d{4}-\d{2}$/.test(g)) {
        S.groupe = g; S.pos = 'langue';
        S.a = { profil: 'Adulte', raison: 'Travail', financement: 'Son employeur', employeur: g };
      }
      dessiner(true);
    }
    function reprendre(b) {
      S = b;
      if (S.phase === 'p1') { dessiner(); return; }
      if (!S.envoye) envoyerPartie1().catch(function () {}); else majBandeau('enregOk');
      ouvrirSuite();
    }
    /** Dossier ouvert par téléphone, ou avec l'ancien formulaire : l'accord d'abord, puis les questions. */
    function accordReprise() {
      var coche = el('input', { type: 'checkbox', id: 'nf-accord' });
      var ko = el('p', { class: 'nf-erreur', role: 'alert', id: 'nf-accord-ko' });
      coche.setAttribute('aria-describedby', 'nf-accord-ko');
      carte(t.consentTitre, [el('p', { text: fmt(t.accordTexte, { n: minutesSuite() }) }),
        el('div', { class: 'nf-choix nf-choix--accord' }, [el('label', { class: 'nf-option', for: 'nf-accord' }, [coche, el('span', { text: t['consent' + S.a.profil] })])]),
        el('p', { class: 'nf-aide', text: t.consentDetail }), ko,
        el('div', { class: 'nf-actions nf-actions--gauche' }, [el('button', { type: 'button', class: 'nf-bouton', text: t.suivant, onclick: function () {
          if (!coche.checked) { ko.textContent = t.accordKo; coche.focus(); return; }
          S.accord = 'oui'; garder(); majBandeau('enregOk'); ouvrirSuite();
        } })])]);
    }
    function proposerReprise(b) {
      S = b;
      carte(t.repriseTitre, [el('p', { text: t.repriseTexte }), el('div', { class: 'nf-actions nf-actions--gauche' }, [
        el('button', { type: 'button', class: 'nf-bouton', text: t.reprendre, onclick: function () { reprendre(b); } }),
        el('button', { type: 'button', class: 'nf-retour', text: t.recommencer, onclick: function () { oublier(); commencer(); } })])]);
    }

    var b = brouillon();
    var jeton = params.get('reprise');
    if (jeton && !(b && b.jeton === jeton)) {
      // Lien de reprise ouvert sur un autre appareil : Google dit où en est le dossier (sans nom ni contact)
      S = etatNeuf(); S.jeton = jeton;
      tete.hidden = true;
      montrer(el('p', { class: 'nf-message', role: 'status', text: t.chargement }), true);
      poster({ action: 'reprise', jeton: jeton }).then(function (r) {
        if (r.result !== 'ok') throw new Error(r.reason);
        S.code = r.code; S.envoye = true; S.phase = 'p2'; S.a = r.a; S.fait = r.fait || [];
        S.a.reponse_orale = 'Non';
        var q = questionnaireSuivant();
        S.enfant = '';
        if (q === 'Q4' && S.fait.indexOf('Q4') >= 0) q = 'Q3';
        S.q = q;
        if (q === 'Q1') S.langue = S.a.langue !== 'Les deux' ? S.a.langue : S.fait.indexOf('Q1|Anglais') >= 0 ? 'Français' : 'Anglais';
        S.pos = '';
        if (!q || S.fait.indexOf(cleR()) >= 0) {
          oublier();
          var l = r.test || [];
          carte(t.dejaFini, S.a.profil === 'Parent' ? [blocParent('')] : l.length ? [el('p', { text: l.length > 1 ? t.tests : t.test })].concat(blocTest(l, l.length > 1 ? t.testsApres : t.testApres)) : []);
          return;
        }
        if (!r.accord) { accordReprise(); return; }
        garder(); majBandeau('enregOk'); ouvrirSuite();
      }).catch(function () {
        oublier();
        carte(t.repriseTitre, [el('p', { class: 'nf-message nf-message--ko' }, [t.repriseKo + ' ', wa ? lienWa('', t.surWa) : null, '.'])]);
      });
    } else if (b && jeton) reprendre(b);
    else if (b && (b.phase === 'p2' || Object.keys(b.a).length > 1) && !params.get('groupe')) proposerReprise(b);
    else commencer();

    // Prépare la suite pendant que la personne répond, et réveille le service Google
    var pret = false;
    root.addEventListener('change', function () {
      if (pret || !S || S.phase !== 'p1' || !S.a.profil) return;
      pret = true;
      var q = S.a.profil === 'Entreprise' ? 'Q2' : S.a.profil === 'Parent' ? 'Q4' : 'Q1';
      charger(q).catch(function () { pret = false; });
      fetch(endpoint, { credentials: 'omit' }).catch(function () {});
    });
  }

  function init() { var r = document.getElementById('needs-form'); if (r) construire(r); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
