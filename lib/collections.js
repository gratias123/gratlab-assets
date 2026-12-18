"use strict";

const COLLECTIONS = [
  {
    slug: "cartes-de-visite",
    rule: { title: /^cartes? de visite/ },
    q: "visite",
    h: "Cartes de visite modifiables en PSD",
    title: "Cartes de visite à personnaliser en PSD",
    lead: "Des cartes de visite prêtes à imprimer : changez le nom, le titre et les coordonnées, exportez en PDF et envoyez à l’imprimeur.",
    body: [
      "Chaque modèle présente le recto et le verso de la carte sur une table, avec ombres réalistes, en PSD à calques. Le nom, la fonction, le téléphone, l’e-mail et le site sont des calques de texte séparés : vous modifiez uniquement ce qui change.",
      "Les modèles existent en plusieurs palettes (nuit et or, papier et rouge) pour s’adapter à un freelance, une boutique, un restaurant ou une agence. Ouvrez le fichier dans un éditeur compatible PSD, remplacez le texte, puis exportez en PDF haute définition."
    ],
    faq: [
      ["Quel format de carte de visite proposez-vous ?", "Les cartes sont dessinées au ratio 85×55 mm, le format le plus courant en imprimerie."],
      ["Puis-je modifier le texte et les couleurs ?", "Oui. Tous les textes sont des calques modifiables et les couleurs se changent depuis les calques de fond et de formes."],
      ["Puis-je imprimer la carte pour un client ?", "Oui, l’usage est libre pour des projets personnels et commerciaux. Seule la revente du fichier tel quel est interdite."]
    ]
  },
  {
    slug: "annonces-et-flyers",
    rule: { title: /^(annonce|flyer)/ },
    q: "annonce",
    h: "Annonces et flyers prêts à modifier",
    title: "Annonces, flyers et publicités à personnaliser",
    lead: "Promotion, recrutement, ouverture, événement : des annonces où il suffit de remplacer le titre, la date et le contact.",
    body: [
      "Ces modèles sont pensés pour les commerçants, les associations, les églises, les écoles et les entrepreneurs qui doivent publier vite. Le titre, le prix, la date, le lieu et le numéro de téléphone sont des calques indépendants.",
      "Les formats couvrent l’impression (A5, A4) et les réseaux sociaux (carré, story). Exportez en PNG pour WhatsApp et Facebook, ou en PDF pour l’imprimeur."
    ],
    faq: [
      ["Comment modifier le texte d’une annonce ?", "Ouvrez le PSD, double-cliquez sur le calque de texte concerné et tapez votre message. Le reste de la mise en page ne bouge pas."],
      ["Ces annonces conviennent-elles à WhatsApp et Facebook ?", "Oui. Exportez le fichier en PNG ou en JPG depuis votre logiciel pour le partager en ligne."]
    ]
  },
  {
    slug: "affiches-modernes",
    rule: { title: /^affiche/ },
    q: "affiche",
    h: "Affiches modernes en PSD",
    title: "Affiches modernes et professionnelles à télécharger",
    lead: "Affiches d’événement, de formation, de concert ou de promotion, à calques, au format A3 et A4.",
    body: [
      "Les affiches utilisent de grands titres, des aplats nets et des compositions actuelles. Chaque élément (titre, visuel, informations pratiques, pied de page) est sur son propre calque.",
      "Elles sont livrées en haute définition, avec des textes convertis en tracés pour que l’affichage soit identique sur tous les ordinateurs."
    ],
    faq: [
      ["Quels formats d’affiches sont disponibles ?", "Les affiches sont au ratio A (1240×1754 px) et s’impriment en A4, A3 ou plus grand sans perte visible."],
      ["Les polices sont-elles à installer ?", "Non. Les textes d’origine sont intégrés aux calques, vous pouvez les remplacer par la police de votre choix."]
    ]
  },
  {
    slug: "icones-psd",
    rule: { category: "Icônes & UI" },
    q: "icône",
    h: "Icônes PSD sans fond",
    title: "Icônes individuelles en PSD, fond transparent",
    lead: "Chaque icône est un fichier à part, sans arrière-plan, à recolorer et à redimensionner.",
    body: [
      "Les icônes sont regroupées par thème : commerce, réseaux sociaux, travail, interface et vie quotidienne. Chacune se télécharge seule, en 512×512 px, sur fond transparent.",
      "Le trait est un tracé net : vous changez la couleur et l’épaisseur sans perdre en qualité. Idéal pour une application, un site, une présentation ou une boutique."
    ],
    faq: [
      ["Les icônes ont-elles un fond ?", "Non, le fond est transparent. Vous les placez sur n’importe quelle couleur ou image."],
      ["Puis-je changer la couleur d’une icône ?", "Oui, le trait est un calque vectoriel que vous recolorez en un clic."]
    ]
  },
  {
    slug: "miniatures-youtube",
    rule: { title: /^miniature youtube/ },
    q: "youtube",
    h: "Miniatures YouTube modifiables",
    title: "Miniatures YouTube à personnaliser en PSD",
    lead: "Des miniatures 1280×720 au grand titre lisible, pour attirer le clic.",
    body: [
      "Le titre, le personnage et les accents graphiques sont séparés en calques. Remplacez le texte et ajoutez votre propre photo pour obtenir une miniature unique en quelques minutes."
    ],
    faq: [["Quelle taille doit avoir une miniature YouTube ?", "1280×720 pixels, en 16:9, c’est la taille recommandée et celle de ces modèles."]]
  },
  {
    slug: "certificats-et-diplomes",
    rule: { title: /^certificat/ },
    q: "certificat",
    h: "Certificats et diplômes à compléter",
    title: "Modèles de certificats et de diplômes",
    lead: "Certificats de formation, attestations et diplômes prêts à remplir et à imprimer.",
    body: [
      "Utilisez ces modèles pour une formation, un atelier, un concours ou une remise de prix. Le nom du bénéficiaire, l’intitulé, la date et la signature sont des calques modifiables."
    ],
    faq: [["Puis-je ajouter mon logo ?", "Oui, placez votre logo sur un nouveau calque dans l’emplacement prévu en haut du document."]]
  },
  {
    slug: "bannieres-et-couvertures",
    rule: { title: /^(couverture facebook|banniere linkedin)/ },
    q: "couverture",
    h: "Bannières et couvertures de réseaux sociaux",
    title: "Couvertures Facebook et bannières LinkedIn",
    lead: "Couvertures et bannières aux bonnes dimensions, pour une page ou un profil qui fait professionnel.",
    body: [
      "Ces modèles respectent les dimensions actuelles des plateformes et laissent la place nécessaire à la photo de profil. Changez le nom, la fonction et les services en éditant les calques de texte."
    ],
    faq: [["Quelles sont les dimensions d’une couverture Facebook ?", "Les modèles font 1640×624 px, adaptés à l’affichage sur ordinateur et sur mobile."]]
  },
  {
    slug: "menus-et-documents",
    rule: { title: /^menu/ },
    q: "menu",
    h: "Menus de restaurant en PSD",
    title: "Menus de restaurant à personnaliser",
    lead: "Menus A4 sur deux colonnes, avec rubriques, prix et descriptions, prêts à imprimer.",
    body: [
      "Remplacez le nom de l’établissement, les plats et les prix : chaque colonne est un calque de texte modifiable. La mise en page reste équilibrée même si vous ajoutez ou retirez une ligne."
    ],
    faq: [["Puis-je changer les prix et les plats ?", "Oui. Les noms, descriptions et prix sont des calques de texte modifiables dans un éditeur compatible PSD."]]
  },
  {
    slug: "branding-et-logos",
    rule: { category: "Logos & Branding", title: /^(planche de marque|etiquette)/ },
    q: "branding",
    h: "Branding, logos et planches de marque",
    title: "Modèles de branding et d’identité visuelle",
    lead: "Planches de marque, monogrammes et éléments d’identité à adapter pour un projet ou un client.",
    body: [
      "Présentez une identité visuelle complète sur une seule planche : logo, palette de couleurs, typographies et applications. Remplacez les éléments par ceux de votre marque."
    ],
    faq: [["À quoi sert une planche de marque ?", "Elle regroupe les règles visuelles d’une marque pour que tous les supports restent cohérents."]]
  },
  {
    slug: "cv-modernes",
    rule: { title: /^cv/ },
    h: "Modèles de CV en PSD",
    title: "Modèles de CV à personnaliser",
    lead: "Des CV sur une page, avec en-tête, expériences et compétences, prêts à remplir avec vos informations.",
    body: [
      "Chaque CV contient des textes d’exemple fictifs à remplacer par les vôtres. Les rubriques sont organisées en calques séparés pour que la mise en page reste propre.",
      "Plusieurs structures sont proposées : classique, bandeau, chronologie et premier emploi."
    ],
    faq: [["Les informations affichées sont-elles réelles ?", "Non. Les noms, postes et coordonnées sont des exemples fictifs à remplacer."]]
  },
  {
    slug: "evenements-et-ceremonies",
    rule: { title: /^(affiche (anniversaire|bapteme|ceremonie|soiree|festival)|invitation|carte de voeux|carte cadeau)/ },
    h: "Affiches et cartes pour événements et cérémonies",
    title: "Événements, cérémonies et invitations",
    lead: "Anniversaire, baptême, mariage, remise de diplômes, gala ou festival : des supports prêts à personnaliser.",
    body: [
      "Remplacez le nom, la date, le lieu et le contact : ces informations sont des calques de texte distincts. Les affiches sont au format portrait, les cartes et invitations se préparent pour l’impression.",
      "Les textes d’exemple sont fictifs et doivent être remplacés avant diffusion."
    ],
    faq: [["Puis-je imprimer l’invitation ?", "Oui, exportez le fichier modifié en PDF ou en image depuis votre éditeur."]]
  },
  {
    slug: "etiquettes-produits",
    rule: { title: /^etiquette/ },
    h: "Étiquettes de produits et de bouteilles",
    title: "Étiquettes à personnaliser",
    lead: "Étiquettes de bouteille, rondes ou de produit, avec nom, détails et mentions à adapter.",
    body: [
      "Chaque étiquette est un PSD à calques : fond, motifs, nom du produit et mentions sont séparés.",
      "Vérifiez les mentions légales obligatoires de votre produit avant l’impression."
    ],
    faq: [["Les mentions légales sont-elles incluses ?", "Non. Les textes sont des exemples : ajoutez les mentions exigées pour votre produit."]]
  },
  {
    slug: "mockups-psd",
    rule: { category: "Mockups" },
    h: "Mockups de présentation en PSD",
    title: "Mockups téléphone, ordinateur et print",
    lead: "Maquettes pour présenter un site, une application ou un support imprimé.",
    body: [
      "Chaque mockup est un PSD à calques où l’écran ou le visuel se remplace.",
      "Les ombres et les surfaces sont séparées pour garder un rendu réaliste."
    ],
    faq: [["Comment remplacer l’écran ?", "Ouvrez le calque de l’écran, collez votre visuel puis exportez."]]
  }
];
const BY_SLUG = Object.fromEntries(COLLECTIONS.map((c) => [c.slug, c]));

const HOME_FAQ = [
  ["Les visuels sont-ils vraiment gratuits ?", "Oui. Vous pouvez les utiliser pour des projets personnels et commerciaux, sans inscription et sans crédit à acheter."],
  ["Que contient un fichier PSD ?", "Un PSD à calques garde chaque texte, forme et image séparés. Vous pouvez l’ouvrir dans un éditeur compatible PSD et modifier uniquement ce que vous voulez."],
  ["Puis-je revendre les fichiers ?", "Non, la revente des fichiers tels quels n’est pas autorisée. Vous pouvez en revanche livrer un travail personnalisé à un client."],
  ["Comment rechercher un visuel ?", "Tapez un mot (affiche, carte, icône, téléphone) dans la barre de recherche, ou parcourez les collections par thème."]
];

const norm = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/’/g, "'");
function belongs(c, a) {
  const r = c.rule;
  if (r.category && a.category !== r.category) return false;
  if (r.title && !r.title.test(norm(a.title))) return false;
  return true;
}
module.exports = { COLLECTIONS, BY_SLUG, HOME_FAQ, belongs };
