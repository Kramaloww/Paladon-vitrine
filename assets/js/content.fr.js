// Textes français rendus par site.js. Le reste est écrit directement dans index.html.
// Même ordre et mêmes identifiants que content.en.js. `features` : [capture, titre, texte].
const APPS = [
  { id: 'lifeline', name: 'Lifeline', job: 'Le quotidien et l’argent',
    title: 'Savoir où vous en êtes, dès le matin.', lead: 'Ce qu’il vous reste jusqu’à la paie, ce qui tombe cette semaine, ce qu’il y a à faire. Une page, lue en une minute.',
    features: [ // dans l'ordre du menu de l'application
      ['accueil', 'Votre journée sur une page', 'Le reste à vivre jusqu’à la paie, les prélèvements de la semaine, les choses à faire et les habitudes à tenir.'],
      ['budget', 'Où part l’argent', 'Chaque dépense est rangée dans sa catégorie et comparée à votre moyenne des trois derniers mois.'],
      ['patrimoine', 'Tout ce que vous possédez', 'Comptes, livrets, PEA et assurance-vie réunis sur une seule courbe, mois après mois.'],
      ['habitudes', 'Ce que vous voulez tenir', 'La lecture, le sport, le budget restaurants : vous cochez la journée, la série se compte toute seule.']],
    link: ['finsight', 'Vos placements sont saisis ici une seule fois. Finsight les lit et les analyse.'] },
  { id: 'finsight', name: 'Finsight', job: 'La bourse, analysée',
    title: 'Comprendre ce que fait le marché.', lead: 'Les indices, les secteurs et vos placements sur le même écran. Finsight regarde et explique ; il ne passe jamais d’ordre.',
    features: [
      ['accueil', 'La séance d’un coup d’œil', 'Les grands indices, puis vos placements comparés au CAC 40 sur un an.'],
      ['cours', 'Un titre, toute son histoire', 'De la séance du jour aux cinq dernières années, avec vos lignes et vos favoris à portée de main.'],
      ['secteurs', 'Ce qui monte, ce qui baisse', 'Chaque secteur sur la journée, la semaine ou le mois. Vous touchez une barre, vous voyez les titres.'],
      ['graphiques', 'L’atelier des graphiques', 'Bougies, moyennes mobiles, RSI, MACD : les indicateurs sont calculés par du code testé, jamais par l’IA.']],
    link: ['lifeline', 'Finsight surveille un cours. Quand il franchit votre seuil, Lifeline vous prévient sur le téléphone.'] },
  { id: 'mindform', name: 'Mindform', job: 'Les idées, reliées',
    title: 'Vos idées finissent par se rejoindre.', lead: 'Vous écrivez une note, vous en citez une autre : le lien se dessine. Peu à peu, la carte de ce que vous avez en tête apparaît.',
    features: [
      ['notes', 'Toutes vos notes, un seul endroit', 'Rangées par dossier, retrouvées par une recherche. À côté de la liste, la carte montre déjà ce qui les relie.'],
      ['note', 'Écrire d’abord, ranger ensuite', 'Une note montre celles qui la citent. De là, l’IA de votre machine peut imaginer un projet qui les réunit.'],
      ['graphe', 'La carte de vos notes', 'Chaque point est une note, chaque trait un lien que vous avez écrit. On s’y promène à la souris ou au doigt.'],
      ['veille', 'Une veille qui trie pour vous', 'Vos sources sont relevées trois fois par jour. Vous ne gardez que ce qui nourrit vos idées.']],
    link: ['lifeline', 'Le même compte que Lifeline : une connexion suffit pour retrouver vos notes.'] },
  { id: 'operator', name: 'Operator', job: 'Les agents IA, sous contrôle',
    title: 'Confiez une tâche à un agent. Gardez la main.', lead: 'Vous décrivez le travail, vous suivez l’agent en direct, vous l’arrêtez quand vous voulez.',
    features: [
      ['accueil', 'Ce qu’il vous reste', 'Quotas, consommation par modèle et état de vos projets, avant de lancer la mission suivante.'],
      ['missions', 'Rien n’est fusionné sans vous', 'Un agent travaille toujours dans sa propre copie du projet. À la fin, il vous rend une proposition à relire.'],
      ['mission', 'Chaque étape sous vos yeux', 'Ce que l’agent lit, ce qu’il modifie, pourquoi il le fait : le déroulé s’écrit pendant qu’il travaille.']],
    link: ['lifeline', 'Operator ne voit aucune donnée bancaire : ce qui est dans Lifeline reste dans Lifeline.'] },
]
// Services appelés par chaque application, relevés dans le code le 2026-12-30 :
// [nom, à quoi ça sert, ce qui est envoyé ('' = rien de personnel), facultatif]
const API = {
  lifeline: [
    ['Enable Banking', 'Opérations et soldes des comptes courants', 'des demandes de lecture, après accord de la banque', 1],
    ['Yahoo Finance', 'Valeur des placements', 'le symbole ou l’ISIN du titre'],
    ['Open-Meteo', 'Météo', 'la ville choisie, puis ses coordonnées'],
    ['Flux RSS', 'Actualités', ''],
    ['Hugging Face', 'Classement des IA d’Arena', ''],
    ['Agenda iCal', 'Rendez-vous de votre agenda', 'l’adresse privée de l’agenda, à son hébergeur', 1],
    ['ESPN', 'Matchs, résultats et classements', 'la date et l’équipe ou la compétition'],
    ['PandaScore', 'Matchs d’esport', 'la clé et l’équipe suivie', 1],
    ['Lichess', 'Parties d’échecs', 'l’identifiant FIDE du joueur'],
    ['Twitch', 'Chaînes en direct', 'la clé et le nom des chaînes', 1],
    ['The Odds API', 'Cotes des paris fictifs', 'la clé et le nom des compétitions', 1],
    ['Google Actualités', 'Infos sur un joueur avant un pari fictif', 'le nom du joueur ou du tournoi'],
    ['Web Push', 'Notifications sur le téléphone', 'le message, chiffré de bout en bout', 1],
    ['Discord', 'Notifications dans un salon', 'le texte du message, avec ou sans montants', 1],
  ],
  finsight: [
    ['Yahoo Finance', 'Cours, historiques et indices', 'le symbole ou l’ISIN du titre'],
    ['Finnhub', 'Actualités d’un titre', 'la clé et le symbole du titre', 1],
    ['OpenFIGI', 'Places où un titre est coté', 'l’ISIN du titre'],
    ['Wikidata', 'ISIN d’un titre favori', 'le symbole du titre'],
    ['Euronext', 'ISIN, si Wikidata ne l’a pas', 'le symbole du titre'],
  ],
  mindform: [['Flux RSS', 'Veille : une trentaine de sources, que vous pouvez changer', '']],
  operator: [
    ['Claude', 'L’agent qui réalise la mission', 'la consigne et les fichiers du projet qu’il lit'],
    ['GitHub', 'État des projets et propositions à relire', 'la branche écrite par l’agent'],
    ['Leonardo', 'Crédits restants et dernières images', 'la clé', 1],
  ],
}
const UI = {
  discover: 'Découvrir', next: 'Continuer avec', by: 'par Paladon', optional: 'Facultatif', gets: 'Reçoit', getsNothing: 'Ne reçoit rien de personnel',
  personal: 'Projet personnel sans but commercial.', legal: 'Mentions légales', legalUrl: 'mentions-legales.html',
}
