"use strict";
const { text, rect, circle, PAL } = require("./lib");
const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rr = (x, y, w, h, r = 2) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const dot = (x, y) => `M${x} ${y}h.01`;
const SETS = {
  commerce: {
    title: "Commerce & paiement",
    icons: {
      "Panier": "M3 4h3l2.4 11h9.2L20 7H7M9.5 20h.01M17 20h.01",
      "Sac": "M5 8h14l1 12H4ZM9 8V6a3 3 0 0 1 6 0v2",
      "Boutique": "M4 9 5.5 4h13L20 9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5 11v9h14v-9M10 20v-5h4v5",
      "\xC9tiquette": "M3 12V4h8l10 10-8 8ZM7.5 8h.01",
      "Carte bancaire": rr(3, 6, 18, 12, 2) + "M3 10h18M7 15h4",
      "Mobile Money": rr(7, 2.5, 10, 19, 2) + "M12 18.5h.01M12 6.5v5.5M10 8.2c.4-.6 1.2-.9 2-.9s1.8.4 1.8 1.2-.8 1.1-1.8 1.4-1.8.5-1.8 1.4 1 1.2 1.9 1.2 1.6-.3 2-.9",
      "Pi\xE8ces": c(9, 9, 5.5) + "M15 6.4A5.5 5.5 0 1 1 8 14.6M9 7v4M7.5 8.5h3",
      "Facture": "M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6M9 16h3",
      "Livraison": "M2 6h11v10H2ZM13 9h4l3 3v4h-7ZM6.5 19.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM16.5 19.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Z",
      "Colis": "M3 8l9-5 9 5v8l-9 5-9-5ZM3 8l9 5 9-5M12 13v8M7.5 5.5l9 5",
      "Re\xE7u": "M7 3h10a1 1 0 0 1 1 1v17l-2.2-1.6L13.6 21l-1.6-1.6L10.4 21l-2.2-1.6L6 21V4a1 1 0 0 1 1-1ZM9.5 8h5M9.5 12h5",
      "Code-barres": "M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14",
      "Caisse": rr(4, 4, 16, 6, 1.5) + "M6 10l-2 10h16l-2-10M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01M15 17h.01",
      "Cadeau": rr(3, 8, 18, 4, 1) + "M5 12v9h14v-9M12 8v13M12 8c-1-3-4.5-4.5-5-2.5S9 8 12 8c3 0 5-.5 4.5-2.5S13 5 12 8",
      "Remise": "M19 5 5 19M7.5 7.5h.01M16.5 16.5h.01" + c(7.5, 7.5, 2) + c(16.5, 16.5, 2),
      "Portefeuille": "M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1ZM4 7l11-3v3M16.5 13.5h.01",
      "Ventes": "M4 20V4M4 20h16M7 15l4-4 3 3 5-6M16 8h3v3",
      "Banque": "M3 9 12 4l9 5ZM5 9v8M9 9v8M15 9v8M19 9v8M3 20h18",
      "Coffre": rr(3, 4, 18, 16, 2) + c(12, 12, 3.5) + "M12 10.5v3M10.5 12h3M7 20v1.5M17 20v1.5",
      "Calculatrice": rr(5, 3, 14, 18, 2) + "M8 7h8v3H8ZM8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01",
      "Billet": rr(2, 6, 20, 12, 1.5) + c(12, 12, 2.8) + "M5.5 9.5h.01M18.5 14.5h.01",
      "Bo\xEEte": "M4 8h16v12H4ZM3 4h18v4H3ZM10 12h4",
      "Retour": "M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3",
      "Panier plein": "M3 4h3l2.4 11h9.2L20 7H7M10 11.5h6M9.8 8.5h8.4M9.5 20h.01M17 20h.01",
      "Avis": "m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z",
      "Scanner QR": "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8h3v3H8ZM13 13h3v3h-3ZM13 8h3M8 13h.01",
      "Horloge": c(12, 12, 8.5) + "M12 7v5l3.5 2",
      "Localisation": "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21Z" + c(12, 9.5, 2.5),
      "Assistance": "M4 14v-2a8 8 0 0 1 16 0v2M4 13h2.5v5H5a1 1 0 0 1-1-1ZM20 13h-2.5v5H19a1 1 0 0 0 1-1ZM17.5 18c0 2-2 3-4.5 3",
      "Garantie": "M12 3 5 6v5.5c0 4.600 3 8 7 9.500 4-1.500 7-4.900 7-9.500V6ZM8.800 12 11 14.200 15.500 9.800"
    }
  },
  social: {
    title: "Communication & r\xE9seaux",
    icons: {
      "Message": "M4 5h16v11H9.500L5 20v-4H4Z",
      "Appel": "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
      "Vid\xE9o": rr(3, 6, 12, 12, 2) + "M15 10.500 21 7v10l-6-3.500",
      "E-mail": rr(3, 5, 18, 14, 2) + "M3.500 7 12 13l8.500-6",
      "Partage": c(18, 5.5, 2.5) + c(6, 12, 2.5) + c(18, 18.5, 2.5) + "M8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100",
      "M\xE9gaphone": "M4 10v4h3l8 4V6L7 10ZM18 9a4 4 0 0 1 0 6M7 14l1.500 6h2.500L10 14.500",
      "Discussion": "M4 4h11v8H8l-3 3v-3H4ZM9 15v1.500a1 1 0 0 0 1 1h5l3 3v-3h1a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1h-3",
      "Arobase": c(12, 12, 3.5) + "M15.500 12v1.500a2.500 2.500 0 0 0 5 0V12a8.500 8.500 0 1 0-3.400 6.800",
      "Hashtag": "M9 4 7 20M17 4l-2 16M4 9h17M3 15h17",
      "J\u2019aime": "M7 11v9H4v-9ZM7 11l4-7c2 0 2.500 1.500 2 3.500L12.500 10H19a1.500 1.500 0 0 1 1.500 1.800l-1.300 7A2 2 0 0 1 17.200 20H7",
      "Abonn\xE9s": c(9, 8, 3.5) + "M2.500 20c0-3.500 3-5.500 6.500-5.500s6.500 2 6.500 5.500M16 5a3.500 3.500 0 0 1 0 6.500M18.500 14.800c1.800.7 3 2.300 3 5.200",
      "Notification": "M6 17V11a6 6 0 1 1 12 0v6l2 2H4ZM10 21h4",
      "Micro": rr(9, 3, 6, 11, 3) + "M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M9 21h6",
      "Haut-parleur": "M4 9v6h4l5 4V5L8 9ZM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11",
      "Envoyer": "M3 11 21 3l-6 18-3-7.500ZM12 13.500 21 3",
      "Lien": "M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1",
      "Globe": c(12, 12, 8.5) + "M3.500 12h17M12 3.500c-3 3-3 14 0 17M12 3.500c3 3 3 14 0 17",
      "Wi-Fi": "M3 9a13 13 0 0 1 18 0M6 12.500a8.500 8.500 0 0 1 12 0M9 16a4 4 0 0 1 6 0M12 19.500h.01",
      "Flux": "M5 19.500h.01M5 12a7.500 7.500 0 0 1 7.500 7.500M5 5.500A14 14 0 0 1 18.500 19.500",
      "Calendrier": rr(3.5, 5, 17, 15, 2) + "M3.500 10h17M8 3v4M16 3v4",
      "Podcast": c(12, 11, 2) + "M7.800 15a6 6 0 1 1 8.400 0M5.200 18a9.500 9.500 0 1 1 13.600 0M12 13v8",
      "Lecture": c(12, 12, 8.5) + "M10 8.500v7l6-3.500Z",
      "Appareil photo": "M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4ZM12 11a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z",
      "Image": rr(3.5, 4.5, 17, 15, 2) + "M3.500 16l5-5 4 4 3-3 5 5M9 9.500h.01",
      "Galerie": rr(3, 6, 14, 14, 2) + "M7 3h12a2 2 0 0 1 2 2v12M3 16l4-4 3 3 3-3 4 4",
      "\xC9moji": c(12, 12, 8.5) + "M8.500 14a4 4 0 0 0 7 0M9 9.500h.01M15 9.500h.01",
      "Commentaire": "M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM8 9h8M8 12h5",
      "Direct": c(12, 12, 2) + "M7.800 7.800a6 6 0 0 0 0 8.400M16.200 7.800a6 6 0 0 1 0 8.400M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14",
      "Annonce": "M6 4h12v16l-6-4-6 4ZM9.500 8.500h5",
      "Bo\xEEte de r\xE9ception": "M3 13 6 5h12l3 8v6H3ZM3 13h5l1 2.500h6l1-2.500h5"
    }
  },
  work: {
    title: "Travail & \xE9ducation",
    icons: {
      "Livre": "M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2ZM5 18a2 2 0 0 1 2-2h12M9 8h6",
      "Dipl\xF4me": "M2.500 9 12 4.500 21.500 9 12 13.500ZM6.500 11.500V16c1.500 1.500 3.300 2.200 5.500 2.200s4-.7 5.500-2.200v-4.500M21.500 9v6",
      "Crayon": "M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19ZM14.500 6.500l3 3",
      "R\xE8gle": "M3 16 16 3l5 5L8 21ZM7 12l2 2M10 9l2 2M13 6l2 2",
      "Ordinateur": rr(4, 5, 16, 11, 1.5) + "M2 19h20M9 16v3M15 16v3",
      "Code": "M8.500 7 3.500 12l5 5M15.500 7l5 5-5 5M13.500 5 10.500 19",
      "Base de donn\xE9es": "M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3ZM4 6v6c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12v6c0 1.700 3.600 3 8 3s8-1.300 8-3v-6",
      "Serveur": rr(3.5, 4, 17, 6.5, 1.5) + rr(3.5, 13.5, 17, 6.5, 1.5) + "M7.500 7.200h.01M7.500 16.800h.01M11 7.200h6M11 16.800h6",
      "Cloud": "M7 18a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.5 8.500Z",
      "Mallette": rr(3, 7, 18, 13, 2) + "M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M11 13h2",
      "Histogramme": "M4 20V4M4 20h16M8 17v-5M12 17V8M16 17v-3M20 17V6",
      "Camembert": "M12 3v9h9a9 9 0 1 1-9-9ZM15 3.500A9 9 0 0 1 20.500 9H15Z",
      "Objectif": c(12, 12, 8.5) + c(12, 12, 4.5) + "M12 12h.01M12 12 19 5M16.500 4.500 19 5l.5 2.500",
      "Id\xE9e": "M9 18h6M10 21h4M12 3a6.500 6.500 0 0 0-3.500 12c.6.5 1 1.300 1 2h5c0-.7.400-1.500 1-2A6.500 6.500 0 0 0 12 3Z",
      "Puzzle": "M5 9h3a2 2 0 1 1 4 0h3v3a2 2 0 1 1 0 4v4H5v-4a2 2 0 1 0 0-4Z",
      "Boussole": c(12, 12, 8.5) + "M15.500 8.500 13.500 13.500 8.500 15.500 10.500 10.500Z",
      "Troph\xE9e": "M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4v1.500A3.500 3.500 0 0 0 7.500 11M17 6h3v1.500A3.500 3.500 0 0 1 16.500 11M12 14v4M8.500 20h7",
      "Chrono": c(12, 13.5, 7.5) + "M12 9.500v4l2.500 1.500M9.500 3h5M18.500 6.500 20 5",
      "Loupe": c(11, 11, 6.5) + "M20 20l-4.400-4.400",
      "Dossier": "M3 6a1 1 0 0 1 1-1h5l2 2.500h9a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z",
      "Fichier": "M6 3h8l5 5v13H6ZM14 3v5h5M9 13h7M9 17h5",
      "Imprimante": "M7 9V3h10v6M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3M7 14h10v7H7Z",
      "Tableau": rr(3, 4, 18, 12, 1.5) + "M7 9h6M7 12h9M8 20l2-4M16 20l-2-4",
      "\xC9cole": "M3 10 12 4l9 6M5 10v10h14V10M9 20v-6h6v6M12 7.500h.01",
      "\xC9quipe": c(8, 8, 2.8) + c(16.5, 8, 2.8) + "M2.500 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M14 14.200c.8-.2 1.500-.3 2.500-.3 3 0 5 2 5 5",
      "Certificat": "M5 4h14v11H5ZM9 8h6M9 11h4M9 15l-1.500 5 4-2 4 2-1.500-5",
      "Liste": "M5 6.500 6.500 8 9 5M5 12.500 6.500 14 9 11M5 18.500 6.500 20 9 17M12 7h8M12 13h8M12 19h8",
      "Fus\xE9e": "M12 3c3.500 2.500 5 6 4.500 10L12 17.500 7.500 13C7 9 8.500 5.500 12 3ZM12 9.500h.01M7.500 13 4 14.500l2 3M16.500 13l3.500 1.500-2 3M10 19l-1 3M14 19l1 3",
      "Cerveau": "M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0ZM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1",
      "Bureau": "M3 9h18v3H3ZM5 12v8M19 12v8M9 12v5h6v-5M8 6h8"
    }
  },
  ui: {
    title: "Interface & syst\xE8me",
    icons: {
      "Accueil": "M3 11 12 3.500 21 11M5.500 9.500V20h5v-6h3v6h5V9.500",
      "Menu": "M4 7h16M4 12h16M4 17h16",
      "Fermer": "M6 6 18 18M18 6 6 18",
      "Valider": "M4.500 12.500 9.500 17.500 19.500 7",
      "Ajouter": "M12 5v14M5 12h14",
      "Retirer": "M5 12h14",
      "Fl\xE8che haut": "M12 19V5M6 11l6-6 6 6",
      "Fl\xE8che bas": "M12 5v14M6 13l6 6 6-6",
      "Fl\xE8che gauche": "M19 12H5M11 6l-6 6 6 6",
      "Fl\xE8che droite": "M5 12h14M13 6l6 6-6 6",
      "Recherche": c(11, 11, 6.5) + "M20 20l-4.400-4.400",
      "R\xE9glages": c(12, 12, 3) + "M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800",
      "Utilisateur": c(12, 8, 4) + "M4 20.500c0-4 3.600-6 8-6s8 2 8 6",
      "Verrou": rr(5, 11, 14, 10, 2) + "M8 11V8a4 4 0 0 1 8 0v3M12 15.500v2",
      "Cadenas ouvert": rr(5, 11, 14, 10, 2) + "M8 11V8a4 4 0 0 1 7.500-1.800",
      "Voir": "M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12ZM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z",
      "Masquer": "M3 3l18 18M10 6.200A9 9 0 0 1 12 6c6.500 0 10 6 10 6a17 17 0 0 1-3 3.500M6.500 7.500A16 16 0 0 0 2 12s3.500 7 10 7a9.500 9.500 0 0 0 4.200-1M9.800 9.800a3 3 0 0 0 4.400 4.400",
      "Corbeille": "M4 7h16M10 3.500h4M6 7l1 13h10l1-13M10 11v5M14 11v5",
      "Modifier": "M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19ZM14.500 6.500l3 3",
      "Copier": rr(8.5, 8.5, 11.5, 11.5, 2) + "M15.500 8.500V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.500a2 2 0 0 0 2 2h2.500",
      "T\xE9l\xE9charger": "M12 4v11m0 0-4-4m4 4 4-4M4 20h16",
      "T\xE9l\xE9verser": "M12 16V5m0 0-4 4m4-4 4 4M4 20h16",
      "Filtre": "M3 5h18l-7 8.500V20l-4-2v-4.500Z",
      "Tri": "M7 4v16M7 20l-3.500-3.500M7 20l3.500-3.500M17 20V4M17 4l-3.500 3.500M17 4l3.500 3.500",
      "Actualiser": "M20 12a8 8 0 1 1-2.400-5.700M20 4v5h-5",
      "Info": c(12, 12, 8.5) + "M12 11v5.500M12 7.800h.01",
      "Alerte": "M12 3.500 22 20H2ZM12 10v4.500M12 17.500h.01",
      "Aide": c(12, 12, 8.5) + "M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 17h.01",
      "Favori": "M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11Z",
      "Signet": "M6 3.500h12v17l-6-4.500-6 4.500Z"
    }
  },
  life: {
    title: "Services & vie quotidienne",
    icons: {
      "Sant\xE9": "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z",
      "Pouls": "M3 12h4l2-6 4 12 2-6h6",
      "Maison": "M3 11 12 3.500 21 11M5.500 9.500V20h13V9.500M10 20v-5h4v5",
      "Voiture": "M4 15v-3l2-5h12l2 5v3M4 15h16v3H4ZM7 18v2M17 18v2M7.500 13h.01M16.500 13h.01",
      "Moto": c(6, 17, 3) + c(18, 17, 3) + "M9 17h6M18 14l-2.500-6H13M13 8l-1.500 4H7.500L6 9H4M10.500 6h3",
      "Bus": rr(4, 3.5, 16, 14, 2.5) + "M4 11h16M7.500 14.500h.01M16.500 14.500h.01M6 17.500V20M18 17.500V20",
      "Valise": "M5 8h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM9 8V5.500a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V8M9 12v5M15 12v5",
      "\xC9lectricit\xE9": "M13 2 5 14h6l-1 8 8-12h-6Z",
      "Eau": "M12 3c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 3Z",
      "Feuille": "M5 19C5 10 10 5 20 4c0 10-5 15-14 15ZM5 19l8-8",
      "Soleil": c(12, 12, 4) + "M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800",
      "Pluie": "M7 15a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 7.500 3.800 3.800 0 0 1 17.500 15ZM8 18l-1 3M12 18l-1 3M16 18l-1 3",
      "Restaurant": "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.500 1.500-3.500 4-3.500 7v3H17",
      "Caf\xE9": "M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 9h1.500a2.500 2.500 0 0 1 0 5H17M8 3v2M12 3v2",
      "Courses": "M4 6h2l2.500 10h9L20 8H7.200M10 20h.01M17 20h.01",
      "Musique": "M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z",
      "Football": c(12, 12, 8.5) + "M12 8.500 15.500 11l-1.300 4h-4.400L8.500 11ZM12 3.500v5M15.500 11l4.500-1.500M14.200 15l2.800 3.500M9.800 15 7 18.500M8.500 11 4 9.500",
      "T\xE9l\xE9phone": rr(7, 2.5, 10, 19, 2.5) + "M12 18.500h.01M10.500 5.500h3",
      "C\u0153ur sant\xE9": "M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11ZM12 9v4M10 11h4",
      "Pharmacie": "M6 8h12v12H6ZM9 4h6v4H9ZM12 11.500v5M9.500 14h5",
      "Mariage": c(9, 14, 5) + c(15, 14, 5) + "M7 5.500 9 8l2-2.500M13 5.500 15 8l2-2.500",
      "Ballon": c(12, 9, 6) + "M12 15l-1.500 2.500h3ZM12 17.500c-1 1.500 1 2.500 0 4",
      "\xC9toile": "m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8Z",
      "Lune": "M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500Z",
      "Montagne": "M2 20 9 7l4 7 2.500-4L22 20ZM9 7l2 3.500",
      "V\xE9lo": c(6, 16, 4) + c(18, 16, 4) + "M6 16l4-8h5l3 8M10 8H8M15 8l-2.500 8M13.500 5.500h2.500",
      "Casque audio": "M4 14v-3a8 8 0 0 1 16 0v3M4 13h3v6H5.500A1.500 1.500 0 0 1 4 17.500ZM20 13h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500Z",
      "Arbre": "M12 21v-6M12 15a6 6 0 1 1 1-11.900A5.500 5.500 0 0 1 18 14a4 4 0 0 1-6 1ZM9 11.500l3 2",
      "Parapluie": "M3 12a9 9 0 0 1 18 0ZM12 3V2M12 12v6.500a2.200 2.200 0 0 0 4.400 0",
      "Panneau solaire": "M4 15l2-9h12l2 9ZM4 15h16v3H4ZM9 6l-1 9M15 6l1 9M5 10.500h14M12 18v3M8.500 21h7"
    }
  }
};
function sheet({ set, pal, style }) {
  const W = 1800, H = 1500, p = PAL[pal], S = SETS[set];
  const names = Object.keys(S.icons);
  const tileCols = [p[1], p[0], p[2], p[1], p[0], p[2]];
  let body = rect(0, 0, W, H, style === "tuiles" ? p[3] : p[3]);
  names.forEach((n, i) => {
    const cx = 175 + i % 6 * 290, cy = 190 + Math.floor(i / 6) * 270;
    if (style === "tuiles") {
      const col = tileCols[(i + Math.floor(i / 6)) % 6];
      const fg = col === p[2] || col === p[3] ? p[0] : p[3];
      body += rect(cx - 70, cy - 78, 140, 140, col, 36) + `<g transform="translate(${cx - 38} ${cy - 46}) scale(3.17)" fill="none" stroke="${fg}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${S.icons[n]}"/></g>` + text(n, { x: cx, y: cy + 118, fam: "sans", weight: 600, size: 25, fill: p[0], anchor: "middle" });
    } else {
      body += rect(cx - 125, cy - 105, 250, 235, "#fff", 30, 'opacity=".9"') + `<g transform="translate(${cx - 48} ${cy - 80}) scale(4)" fill="none" stroke="${p[0]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${S.icons[n]}"/></g>` + text(n, { x: cx, y: cy + 104, fam: "sans", weight: 600, size: 25, fill: p[0], anchor: "middle" });
    }
  });
  return { w: W, h: H, defs: "", layers: [{ name: "Fond", svg: rect(0, 0, W, H, p[3]) }, { name: "Ic\xF4nes", svg: body.replace(rect(0, 0, W, H, p[3]), "") }] };
}
const I = (title, set, pal, style, tags, desc) => [title, "Ic\xF4nes & UI", sheet, { set, pal, style }, ["ic\xF4nes", "ui", "pictogrammes", ...tags], desc, "svg"];
const SET_PAL = { commerce: "rose", social: "ocean", work: "indigo", ui: "ink", life: "forest" };
function single({ set, name }) {
  const p = PAL[SET_PAL[set]], d = SETS[set].icons[name];
  const svg = `<g transform="translate(40 40) scale(18)" fill="none" stroke="${p[0]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>`;
  return { w: 512, h: 512, defs: "", layers: [{ name: "Ic\xF4ne", svg }] };
}
const singles = [];
for (const k of Object.keys(SETS)) for (const n of Object.keys(SETS[k].icons)) {
  singles.push([`Ic\xF4ne ${n} \u2014 ${SETS[k].title}`, "Ic\xF4nes & UI", single, { set: k, name: n }, ["ic\xF4ne", n.toLowerCase(), "fond transparent", "png transparent", "psd", ...SETS[k].title.toLowerCase().split(/[ &]+/).filter((w) => w.length > 3)], `Ic\xF4ne \xAB ${n} \xBB \xE0 trait, sur fond transparent, pr\xEAte \xE0 recolorer et \xE0 int\xE9grer dans vos maquettes, sites et applications.`, "psd"]);
}
module.exports = {
  SETS,
  singles,
  list: [
    I("Ic\xF4nes Commerce \u2014 30 pictos \xE0 trait", "commerce", "sand", "trait", ["commerce", "paiement", "boutique"], "30 ic\xF4nes de commerce et de paiement (panier, mobile money, livraison, facture\u2026) \xE0 trait fin sur grille 24 px. Vectoriel."),
    I("Ic\xF4nes R\xE9seaux \u2014 30 pictos \xE0 trait", "social", "ocean", "trait", ["r\xE9seaux sociaux", "communication", "message"], "30 ic\xF4nes de communication et de r\xE9seaux sociaux (message, appel, partage, podcast\u2026) \xE0 trait fin. Vectoriel."),
    I("Ic\xF4nes Travail & \xE9ducation \u2014 30 pictos", "work", "indigo", "trait", ["\xE9ducation", "travail", "bureau"], "30 ic\xF4nes pour \xE9coles, entreprises et tutoriels (livre, dipl\xF4me, code, serveur, fus\xE9e\u2026). Vectoriel."),
    I("Ic\xF4nes Interface \u2014 30 pictos \xE0 trait", "ui", "ink", "trait", ["interface", "application", "syst\xE8me"], "30 ic\xF4nes d\u2019interface essentielles (menu, recherche, r\xE9glages, filtre, corbeille\u2026) pour sites et applications. Vectoriel."),
    I("Ic\xF4nes Vie quotidienne \u2014 30 pictos", "life", "forest", "trait", ["services", "sant\xE9", "transport"], "30 ic\xF4nes de services, de sant\xE9, de transport et de vie quotidienne (moto, eau, pharmacie, caf\xE9\u2026). Vectoriel."),
    I("Ic\xF4nes Commerce en tuiles color\xE9es", "commerce", "rose", "tuiles", ["commerce", "tuiles", "application"], "Les 30 ic\xF4nes de commerce sur tuiles arrondies color\xE9es, pr\xEAtes pour des \xE9crans d\u2019accueil ou des menus d\u2019application."),
    I("Ic\xF4nes R\xE9seaux en tuiles color\xE9es", "social", "indigo", "tuiles", ["r\xE9seaux sociaux", "tuiles", "application"], "Les 30 ic\xF4nes de communication sur tuiles arrondies color\xE9es. Vectoriel, modifiable couleur par couleur."),
    I("Ic\xF4nes Travail & \xE9ducation en tuiles", "work", "forest", "tuiles", ["\xE9ducation", "tuiles", "formation"], "Les 30 ic\xF4nes d\u2019\xE9ducation et de travail sur tuiles color\xE9es, pour plateformes de cours et tableaux de bord."),
    I("Ic\xF4nes Interface en tuiles color\xE9es", "ui", "ocean", "tuiles", ["interface", "tuiles", "ui kit"], "Les 30 ic\xF4nes d\u2019interface sur tuiles color\xE9es, pour maquettes d\u2019application et kits UI."),
    I("Ic\xF4nes Vie quotidienne en tuiles", "life", "sunset", "tuiles", ["services", "tuiles", "quotidien"], "Les 30 ic\xF4nes de services et de vie quotidienne sur tuiles chaudes, pour sites de quartier, annuaires et applications locales.")
  ]
};
