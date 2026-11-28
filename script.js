// PLACEHOLDER — utilisé uniquement si epithets.js n'est pas chargé
const EPITHETS_PLACEHOLDER = [
  { epithet: "Le Roux",               character: "Shanks",                  level: 1 },
  { epithet: "Le Chasseur de Pirates",character: "Roronoa Zoro",             level: 1 },
  { epithet: "Poing de Feu",          character: "Portgas D. Ace",           level: 1 },
  { epithet: "Le Chirurgien de la Mort", character: "Trafalgar D. Water Law",level: 2 },
  { epithet: "Le Renard Argenté",     character: "Foxy",                     level: 3 },
];

const DATA = (typeof EPITHETS !== "undefined" && Array.isArray(EPITHETS) && EPITHETS.length > 0)
  ? EPITHETS
  : EPITHETS_PLACEHOLDER;

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  level: 1,
  deck:  [],
  index: 0,
};

// ── DOM ────────────────────────────────────────────────────────────────────
const ui = {
  levelBadge:    document.getElementById("level-badge"),
  epithetText:   document.getElementById("epithet-text"),
  revealZone:    document.getElementById("reveal-zone"),
  characterName: document.getElementById("character-name"),
  guessActions:  document.getElementById("guess-actions"),
  btnReveal:     document.getElementById("btn-reveal"),
  btnSkip:       document.getElementById("btn-skip"),
  btnNext:       document.getElementById("btn-next"),
  btnNextLevel:  document.getElementById("btn-next-level"),
  nextLevelNum:  document.getElementById("next-level-num"),
};

// ── Helpers ────────────────────────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Logique ────────────────────────────────────────────────────────────────
function startLevel(level) {
  state.level = level;
  state.deck  = shuffle(DATA.filter(e => e.level === level));
  state.index = 0;

  const labels = { 1: "Niveau 1 — Marin débutant", 2: "Niveau 2 — Pirate confirmé", 3: "Niveau 3 — Roi des Pirates" };
  ui.levelBadge.textContent = labels[level] || `Niveau ${level}`;

  showCard();
}

function showCard() {
  // Si le deck est épuisé, on le remélange (boucle infinie)
  if (state.index >= state.deck.length) {
    const last = state.deck[state.deck.length - 1];
    state.deck = shuffle(state.deck);
    // Évite que la dernière carte vue ressorte immédiatement en tête
    if (state.deck.length > 1 && state.deck[0] === last) {
      [state.deck[0], state.deck[state.deck.length - 1]] =
        [state.deck[state.deck.length - 1], state.deck[0]];
    }
    state.index = 0;
  }

  const card = state.deck[state.index];
  ui.epithetText.textContent   = card.epithet;
  ui.characterName.textContent = card.character;

  // Reset
  ui.revealZone.classList.add("hidden");
  ui.guessActions.classList.remove("hidden");
  ui.btnNext.classList.add("hidden");
  ui.btnNextLevel.classList.add("hidden");
}

// Avance d'une carte (après une révélation ou un skip)
function nextCard() {
  state.index++;
  showCard();
}

function reveal() {
  ui.revealZone.classList.remove("hidden");

  // Relance l'animation à chaque révélation
  ui.characterName.style.animation = "none";
  void ui.characterName.offsetWidth;
  ui.characterName.style.animation = "";

  ui.guessActions.classList.add("hidden");
  ui.btnNext.classList.remove("hidden");

  // Bouton "niveau suivant" seulement si un niveau supérieur existe dans les données
  const nextLevel = state.level + 1;
  if (DATA.some(e => e.level === nextLevel)) {
    ui.nextLevelNum.textContent = nextLevel;
    ui.btnNextLevel.classList.remove("hidden");
  }
}

// ── Événements ─────────────────────────────────────────────────────────────
ui.btnReveal.addEventListener("click", reveal);
ui.btnSkip.addEventListener("click", nextCard);
ui.btnNext.addEventListener("click", nextCard);

ui.btnNextLevel.addEventListener("click", () => {
  startLevel(state.level + 1);
});

// ── Démarrage direct sur le niveau 1 ───────────────────────────────────────
startLevel(1);
