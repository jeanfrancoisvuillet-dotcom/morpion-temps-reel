const socket = io();

const statusEl = document.getElementById('status');
const findBtn = document.getElementById('find-btn');
const replayBtn = document.getElementById('replay-btn');
const cells = document.querySelectorAll('.cell');

let mySymbol = null;
let myTurn = false;

function setStatus(msg) {
  statusEl.textContent = msg;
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
    if (val) {
      cells[i].textContent = val;
      cells[i].classList.add(val);
      cells[i].disabled = true;
    }
  });
}

function enableMyTurn() {
  cells.forEach(cell => {
    if (!cell.textContent) cell.disabled = false;
  });
}

function disableCells() {
  cells.forEach(cell => cell.disabled = true);
}

resetBoard();

findBtn.addEventListener('click', () => {
  resetBoard();
  replayBtn.hidden = true;
  findBtn.disabled = true;
  mySymbol = null;
  myTurn = false;
  socket.emit('find-game');
});

replayBtn.addEventListener('click', () => {
  resetBoard();
  replayBtn.hidden = true;
  findBtn.disabled = true;
  mySymbol = null;
  myTurn = false;
  socket.emit('find-game');
});

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    if (!myTurn || cell.disabled) return;
    const index = parseInt(cell.dataset.index);
    disableCells();
    socket.emit('make-move', { index, symbol: mySymbol });
  });
});

socket.on('waiting', () => {
  setStatus("En attente d'un adversaire...");
});

socket.on('game-start', ({ symbol, board }) => {
  mySymbol = symbol;
  myTurn = symbol === 'X';
  renderBoard(board);
  if (myTurn) enableMyTurn();
  setStatus(myTurn ? `C'est ton tour (${symbol})` : `Tour de l'adversaire — tu es ${symbol}`);
});

socket.on('move-made', ({ board, symbol }) => {
  renderBoard(board);
  myTurn = symbol !== mySymbol;
  if (myTurn) enableMyTurn(); else disableCells();
  setStatus(myTurn ? "C'est ton tour" : "Tour de l'adversaire");
});

socket.on('game-over', ({ winner, isDraw, board }) => {
  renderBoard(board);
  disableCells();
  replayBtn.hidden = false;
  findBtn.disabled = false;
  if (isDraw) setStatus('Match nul !');
  else if (winner === mySymbol) setStatus('Tu as gagné !');
  else setStatus('Tu as perdu.');
});

socket.on('opponent-left', () => {
  disableCells();
  replayBtn.hidden = false;
  findBtn.disabled = false;
  setStatus("L'adversaire a quitté la partie.");
});
