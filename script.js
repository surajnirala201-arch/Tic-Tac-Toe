const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let board = Array(9).fill("");
let current = "X";
let mode = "computer";
let gameOver = false;
let scores = { X: 0, O: 0, draw: 0 };

const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const xScoreEl = document.getElementById("x-score");
const oScoreEl = document.getElementById("o-score");
const drawScoreEl = document.getElementById("draw-score");
const modeButtons = document.querySelectorAll(".mode");

function turnText() {
  if (mode === "computer") return "Your turn (X)";
  return `Player ${current}'s turn`;
}

function getWinningLine(b) {
  return WIN_LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]) || null;
}

function makeMove(index) {
  if (gameOver || board[index]) return;

  board[index] = current;
  cells[index].textContent = current;
  cells[index].classList.add(current.toLowerCase());
  cells[index].disabled = true;

  const line = getWinningLine(board);
  if (line) {
    endGame(current, line);
    return;
  }
  if (board.every(Boolean)) {
    endGame(null);
    return;
  }

  current = current === "X" ? "O" : "X";
  statusEl.textContent = turnText();

  if (mode === "computer" && current === "O") {
    setBoardLocked(true);
    setTimeout(computerMove, 400);
  }
}

function setBoardLocked(locked) {
  cells.forEach((c, i) => (c.disabled = locked || Boolean(board[i])));
}

function computerMove() {
  if (gameOver) return;
  makeMove(bestMove());
  if (!gameOver) setBoardLocked(false);
}

// Simple AI: win if possible, block if needed, else centre, corner, edge
function bestMove() {
  const empty = board.map((v, i) => (v ? null : i)).filter(i => i !== null);

  for (const player of ["O", "X"]) {
    for (const i of empty) {
      const test = [...board];
      test[i] = player;
      if (getWinningLine(test)) return i;
    }
  }
  if (empty.includes(4)) return 4;
  const corners = [0, 2, 6, 8].filter(i => empty.includes(i));
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

function endGame(winner, line) {
  gameOver = true;
  if (winner) {
    scores[winner]++;
    line.forEach(i => cells[i].classList.add("win"));
    statusEl.textContent =
      mode === "computer"
        ? (winner === "X" ? "🎉 You win!" : "Computer wins.")
        : `🎉 Player ${winner} wins!`;
  } else {
    scores.draw++;
    statusEl.textContent = "It's a draw.";
  }
  updateScores();
  cells.forEach(c => (c.disabled = true));
}

function updateScores() {
  xScoreEl.textContent = scores.X;
  oScoreEl.textContent = scores.O;
  drawScoreEl.textContent = scores.draw;
}

function newRound() {
  board = Array(9).fill("");
  current = "X";
  gameOver = false;
  cells.forEach(c => {
    c.textContent = "";
    c.className = "cell";
    c.disabled = false;
  });
  statusEl.textContent = turnText();
}

function resetScores() {
  scores = { X: 0, O: 0, draw: 0 };
  updateScores();
  newRound();
}

cells.forEach(c => c.addEventListener("click", () => makeMove(Number(c.dataset.index))));
document.getElementById("new-round").addEventListener("click", newRound);
document.getElementById("reset").addEventListener("click", resetScores);

modeButtons.forEach(btn =>
  btn.addEventListener("click", () => {
    mode = btn.dataset.mode;
    modeButtons.forEach(b => b.classList.toggle("active", b === btn));
    resetScores();
  })
);
