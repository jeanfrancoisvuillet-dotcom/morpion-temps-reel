const socket = io();

const statusEl = document.getElementById('status');
const findBtn = document.getElementById('find-btn');
const replayBtn = document.getElementById('replay-btn');
const cells = document.querySelectorAll('.cell');

let mySymbol = null;
let myRoomId = null;
let myTurn = false;

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function setStatus(msg, turnSymbol = null) {
  statusEl.textContent = msg;
  statusEl.className = turnSymbol ? `turn-${turnSymbol}` : '';
}

function setSearching(searching) {
  findBtn.disabled = searching;
  findBtn.innerHTML = searching
    ? '<span class="spinner"></span> Recherche...'
    : 'Trouver une partie';
}

function resetBoard() {
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.disabled = true;
  });
}

function renderBoard(board) {
  board.forEach((val, i) => {
    if (val && !cells[i].textContent) {
      cells[i].textContent = val;
      cells[i].classList.add(val);
      cells[i].disabled = true;
    }
  });
}

function highlightWinningCells(board, winner) {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] === winner && board[b] === winner && board[c] === winner) {
      cells[a].classList.add('winner');
      cells[b].classList.add('winner');
      cells[c].classList.add('winner');
      return;
    }
  }
}

function enableMyTurn() {
  cells.forEach(cell => {
    if (!cell.textContent) cell.disabled = false;
  });
}

function disableCells() {
  cells.forEach(cell => cell.disabled = true);
}

function startSearch() {
  resetBoard();
  replayBtn.hidden = true;
  setSearching(true);
  mySymbol = null;
  myRoomId = null;
  myTurn = false;
  setStatus("Recherche d'un adversaire...");
  socket.emit('find-game');
}

resetBoard();

findBtn.addEventListener('click', startSearch);
replayBtn.addEventListener('click', startSearch);

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    if (!myTurn || cell.disabled || cell.textContent) return;
    const index = parseInt(cell.dataset.index);
    disableCells();
    socket.emit('make-move', { index, symbol: mySymbol, roomId: myRoomId });
  });
});

socket.on('waiting', () => {
  setStatus("En attente d'un autre joueur...");
});

socket.on('game-start', ({ symbol, roomId, board }) => {
  mySymbol = symbol;
  myRoomId = roomId;
  myTurn = symbol === 'X';
  setSearching(false);
  renderBoard(board);
  if (myTurn) enableMyTurn();
  const turnSymbol = myTurn ? mySymbol : (mySymbol === 'X' ? 'O' : 'X');
  setStatus(
    myTurn ? `C'est ton tour — tu joues ${symbol}` : `C'est le tour de l'adversaire — tu joues ${symbol}`,
    myTurn ? mySymbol : null
  );
});

socket.on('move-made', ({ board, symbol }) => {
  renderBoard(board);
  myTurn = symbol !== mySymbol;
  if (myTurn) enableMyTurn(); else disableCells();
  const nextSymbol = myTurn ? mySymbol : (mySymbol === 'X' ? 'O' : 'X');
  setStatus(
    myTurn ? "C'est ton tour" : "C'est le tour de l'adversaire",
    myTurn ? mySymbol : null
  );
});

socket.on('game-over', ({ winner, isDraw, board }) => {
  renderBoard(board);
  if (winner) highlightWinningCells(board, winner);
  disableCells();
  replayBtn.hidden = false;
  if (isDraw) setStatus('Match nul !');
  else if (winner === mySymbol) setStatus('Tu as gagné !');
  else setStatus('Tu as perdu.');
});

socket.on('opponent-left', () => {
  disableCells();
  replayBtn.hidden = false;
  setStatus('Adversaire déconnecté.');
});
