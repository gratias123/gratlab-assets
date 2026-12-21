"use strict";
(() => {
  const GL = window.GL;
  GL.ELEMENTS = [
    ["Étoile", "M50 4 L61 37 L96 37 L68 58 L79 92 L50 71 L21 92 L32 58 L4 37 L39 37 Z", "fill"],
    ["Cœur", "M50 90 C10 62 4 38 18 22 C30 9 46 15 50 28 C54 15 70 9 82 22 C96 38 90 62 50 90 Z", "fill"],
    ["Triangle", "M50 6 L96 92 L4 92 Z", "fill"],
    ["Losange", "M50 4 L96 50 L50 96 L4 50 Z", "fill"],
    ["Hexagone", "M26 8 L74 8 L98 50 L74 92 L26 92 L2 50 Z", "fill"],
    ["Croix", "M38 4 H62 V38 H96 V62 H62 V96 H38 V62 H4 V38 H38 Z", "fill"],
    ["Éclair", "M58 4 L16 56 H44 L38 96 L84 40 H54 Z", "fill"],
    ["Bulle", "M10 10 H90 V64 H44 L24 90 V64 H10 Z", "fill"],
    ["Ruban", "M4 22 H96 L84 50 L96 78 H4 L16 50 Z", "fill"],
    ["Vague", "M2 50 C18 20 34 20 50 50 S82 80 98 50 V80 H2 Z", "fill"],
    ["Goutte", "M50 4 C50 4 90 44 90 66 A40 40 0 0 1 10 66 C10 44 50 4 50 4 Z", "fill"],
    ["Flèche", "M4 38 H58 V14 L96 50 L58 86 V62 H4 Z", "fill"],
    ["Coche", "M10 54 L22 42 L40 60 L78 20 L90 32 L40 84 Z", "fill"],
    ["Cadre", "M6 6 H94 V94 H6 Z M16 16 V84 H84 V16 Z", "fill"],
    ["Trait", "M2 50 H98", "stroke"],
    ["Trait pointillé", "M2 50 H98", "dash"],
    ["Flèche fine", "M2 50 H90 M72 30 L94 50 L72 70", "stroke"],
    ["Accolade", "M34 4 C20 4 20 18 20 28 C20 42 14 48 6 50 C14 52 20 58 20 72 C20 82 20 96 34 96", "stroke"]
  ];
  GL.PALETTES = [
    ["GratLab", ["#E4007C", "#00A3D9", "#FFD200", "#15181B", "#F6F6F4"]],
    ["Nuit et or", ["#0C1226", "#1B2547", "#E9C46A", "#FBFAF7", "#8A94B5"]],
    ["Forêt", ["#0E2A22", "#1F9D6B", "#D6F26B", "#F3FAEE", "#12382C"]],
    ["Océan", ["#06263A", "#0A8FD1", "#8FE3F5", "#EEFAFF", "#0C3C5C"]],
    ["Prune", ["#2B0B2E", "#E4007C", "#FF9BC9", "#FFF1F8", "#5A1A5E"]],
    ["Sable", ["#2A2118", "#C98A3E", "#F2D49B", "#FBF5E9", "#6B4E2A"]],
    ["Neutres", ["#000000", "#333333", "#777777", "#CCCCCC", "#FFFFFF"]]
  ];
  GL.GRADIENTS = [
    { angle: 160, stops: [[0, "#0C1226"], [1, "#1B2547"]] },
    { angle: 135, stops: [[0, "#E4007C"], [1, "#FFD200"]] },
    { angle: 180, stops: [[0, "#06263A"], [1, "#0A8FD1"]] },
    { angle: 135, stops: [[0, "#0E2A22"], [1, "#1F9D6B"]] },
    { angle: 160, stops: [[0, "#FBF5E9"], [1, "#F2D49B"]] },
    { angle: 135, stops: [[0, "#2B0B2E"], [1, "#E4007C"]] }
  ];
  GL.TEXT_PRESETS = [
    ["Titre", { fontFamily: "Bricolage Grotesque", fontWeight: 800, k: 0.085 }],
    ["Sous-titre", { fontFamily: "DM Sans", fontWeight: 600, k: 0.042 }],
    ["Texte courant", { fontFamily: "DM Sans", fontWeight: 400, k: 0.03 }]
  ];
  GL.PAIRS = [
    ["Syne + DM Sans", ["Syne", 800, "Titre fort"], ["DM Sans", 500, "Sous-titre à compléter"]],
    ["DM Serif Display + DM Sans", ["DM Serif Display", 400, "Titre élégant"], ["DM Sans", 500, "Sous-titre à compléter"]],
    ["Bebas Neue + Space Grotesk", ["Bebas Neue", 400, "TITRE IMPACT"], ["Space Grotesk", 500, "Sous-titre à compléter"]]
  ];
})();
