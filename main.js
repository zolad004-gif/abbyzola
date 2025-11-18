document.addEventListener('DOMContentLoaded', () => {
  const board = document.querySelector('.game-board');
  const resetBtn = document.getElementById('reset-game');
  const startBtn = document.getElementById('start-game');
  const startScreen = document.getElementById('start-screen');
  const gameArea = document.getElementById('game-area');
  const movesEl = document.getElementById('moves');
  const matchesEl = document.getElementById('matches');
  const bgMusic = document.getElementById('bg-music');
  const startSound = document.getElementById('start-sound');
  const bonusSound = document.getElementById('bonus-sound');
  let musicStarted = false;
  let gameStarted = false;

  const emojis = ['🍩','🧁','🍪','🍰','🍫','🍦','🥧','🍮'];
  let deck = [];
  let first = null;
  let lock = false;
  let moves = 0;
  let matches = 0;

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function setup() {
    board.innerHTML = '';
    moves = 0; matches = 0; lock = false; first = null;
    movesEl.textContent = '0';
    matchesEl.textContent = '0';
    deck = shuffle([...emojis, ...emojis]).map((symbol, idx) => ({ id: idx, symbol, matched: false }));
    deck.forEach(card => board.appendChild(renderCard(card)));
    
    // Start background music when game starts (only once)
    if (!musicStarted && bgMusic) {
      bgMusic.play().catch(err => console.log('Audio play failed:', err));
      musicStarted = true;
    }
  }

  function startGame() {
    // Play start sound
    if (startSound) {
      startSound.play().catch(err => console.log('Start sound play failed:', err));
    }
    
    startScreen.style.display = 'none';
    gameArea.style.display = 'block';
    gameStarted = true;
    setup();
  }

  function renderCard(card) {
    const el = document.createElement('button');
    el.className = 'card-tile';
    el.setAttribute('aria-label', 'card');
    el.dataset.id = String(card.id);
    el.textContent = '';
    el.addEventListener('click', () => onFlip(el));
    return el;
  }

  function onFlip(el) {
    if (lock) return;
    const card = deck[Number(el.dataset.id)];
    if (card.matched || el.classList.contains('revealed')) return;

    reveal(el, card);
    if (!first) { first = { el, card }; return; }

    moves++; movesEl.textContent = String(moves);
    const second = { el, card };
    if (first.card.symbol === second.card.symbol) {
      // match
      first.card.matched = true;
      second.card.matched = true;
      first.el.classList.add('matched');
      second.el.classList.add('matched');
      matches++; matchesEl.textContent = String(matches);
      
      // Play bonus sound on match
      if (bonusSound) {
        bonusSound.currentTime = 0; // Reset to start for immediate replay
        bonusSound.play().catch(err => console.log('Bonus sound play failed:', err));
      }
      
      first = null;
      if (matches === emojis.length) setTimeout(() => alert('Great job! You matched them all.'), 200);
    } else {
      lock = true;
      setTimeout(() => {
        hide(first.el); hide(second.el);
        first = null; lock = false;
      }, 800);
    }
  }

  function reveal(el, card) {
    el.classList.add('revealed');
    el.textContent = card.symbol;
  }
  function hide(el) {
    el.classList.remove('revealed');
    el.textContent = '';
  }

  startBtn.addEventListener('click', startGame);
  resetBtn.addEventListener('click', setup);
});
