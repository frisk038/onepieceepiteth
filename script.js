// PLACEHOLDER — sera remplacé par epithets.js
// (ces entrées sont utilisées uniquement si epithets.js n'est pas chargé)
const EPITHETS_PLACEHOLDER = [
  { epithet: "Le Roux", character: "Shanks", level: 1 },
  { epithet: "Poing de Feu", character: "Portgas D. Ace", level: 1 },
  { epithet: "Le Chasseur de Pirates", character: "Roronoa Zoro", level: 1 },
  { epithet: "Le Chirurgien de la Mort", character: "Trafalgar D. Water Law", level: 2 },
  { epithet: "Faucon d'Or", character: "Marco le Phénix", level: 3 },
];

// Utilise EPITHETS fourni par epithets.js, sinon le placeholder
const DATA = (typeof EPITHETS !== "undefined" && Array.isArray(EPITHETS) && EPITHETS.length > 0)
  ? EPITHETS
  : EPITHETS_PLACEHOLDER;

// ── State ──────────────────────────────────────────────────

const state = {
  level: null,
  deck: [],       // épithètes du niveau courant, mélangées
  index: 0,       // position dans le deck
  score: 0,       // nombre de bonnes réponses déclarées
  revealed: false,
  scored: false,  // si le joueur a déjà cliqué ✅/❌ pour cette carte
};

// ── DOM refs ───────────────────────────────────────────────

const screens = {
  level: document.getElementById("screen-level"),
  game:  document.getElementById("screen-game"),
  end:   document.getElementById("screen-end"),
};

const ui = {
  scoreDisplay:   document.getElementById("score-display"),
  epithetText:    document.getElementById("epithet-text"),
  revealZone:     document.getElementById("reveal-zone"),
  characterName:  document.getElementById("character-name"),
  btnReveal:      document.getElementById("btn-reveal"),
  btnScoreGroup:  document.getElementById("btn-score-group"),
  btnKnew:        document.getElementById("btn-knew"),
  btnDidnt:       document.getElementById("btn-didnt"),
  btnNext:        document.getElementById("btn-next"),
  endScoreText:   document.getElementById("end-score-text"),
  endComment:     document.getElementById("end-comment"),
  btnReplay:      document.getElementById("btn-replay"),
  btnChangeLevel: document.getElementById("btn-change-level"),
};

// ── Helpers ────────────────────────────────────────────────

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function endComment(score, total) {
  const pct = total === 0 ? 0 : score / total;
  if (pct === 1)   return "Parfait ! Tu es digne d'un Yonkou. 🏆";
  if (pct >= 0.8)  return "Impressionnant, l'équipage serait fier !";
  if (pct >= 0.5)  return "Pas mal, continue à naviguer !";
  if (pct >= 0.25) return "Le Grand Line te réserve encore des surprises…";
  return "Les mers te sont encore inconnues, Rookie !";
}

// ── Game logic ─────────────────────────────────────────────

function startLevel(level) {
  state.level    = level;
  state.deck     = shuffle(DATA.filter(e => e.level === level));
  state.index    = 0;
  state.score    = 0;
  showCard();
  showScreen("game");
}

function showCard() {
  const card = state.deck[state.index];
  state.revealed = false;
  state.scored   = false;

  ui.epithetText.textContent = card.epithet;
  ui.characterName.textContent = card.character;

  // Reset UI
  ui.revealZone.classList.add("hidden");
  ui.btnReveal.disabled = false;
  ui.btnScoreGroup.classList.add("hidden");
  ui.btnNext.classList.add("hidden");
  updateScore();
}

function updateScore() {
  const total = state.index; // nombre de cartes jouées jusqu'ici (avant la courante)
  ui.scoreDisplay.textContent = `${state.score} / ${total}`;
}

function reveal() {
  if (state.revealed) return;
  state.revealed = true;

  ui.revealZone.classList.remove("hidden");
  // Force reflow pour relancer l'animation à chaque révélation
  ui.characterName.style.animation = "none";
  void ui.characterName.offsetWidth;
  ui.characterName.style.animation = "";

  ui.btnReveal.disabled = true;
  ui.btnScoreGroup.classList.remove("hidden");
}

function registerScore(knew) {
  if (state.scored) return;
  state.scored = true;
  state.index++;

  if (knew) state.score++;

  // Désactiver les boutons de score
  ui.btnKnew.disabled  = true;
  ui.btnDidnt.disabled = true;

  updateScore();

  if (state.index >= state.deck.length) {
    // Toutes les cartes épuisées → délai puis fin
    setTimeout(endGame, 600);
  } else {
    ui.btnNext.classList.remove("hidden");
  }
}

function endGame() {
  ui.endScoreText.textContent = `${state.score} / ${state.deck.length}`;
  ui.endComment.textContent   = endComment(state.score, state.deck.length);
  showScreen("end");
}

// ── Event listeners ────────────────────────────────────────

document.querySelectorAll(".btn-level").forEach(btn => {
  btn.addEventListener("click", () => {
    const level = parseInt(btn.dataset.level, 10);
    startLevel(level);
  });
});

ui.btnReveal.addEventListener("click", reveal);

ui.btnKnew.addEventListener("click", () => {
  ui.btnKnew.disabled  = false; // ensure clickable before guard
  registerScore(true);
});

ui.btnDidnt.addEventListener("click", () => {
  ui.btnDidnt.disabled = false;
  registerScore(false);
});

ui.btnNext.addEventListener("click", () => {
  // Re-enable score buttons for next card
  ui.btnKnew.disabled  = false;
  ui.btnDidnt.disabled = false;
  showCard();
});

ui.btnReplay.addEventListener("click", () => {
  startLevel(state.level);
});

ui.btnChangeLevel.addEventListener("click", () => {
  showScreen("level");
});
