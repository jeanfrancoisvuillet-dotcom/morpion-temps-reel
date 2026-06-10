const TicTacToeGame = require('./game');

// File d'attente et parties en cours
const waitingQueue = [];
const activeGames = new Map();

function addPlayer(socket) {
  if (waitingQueue.length === 0) {
    waitingQueue.push(socket);
    socket.emit('waiting');
    return;
  }

  const opponent = waitingQueue.shift();
  const game = new TicTacToeGame();

  activeGames.set(socket.id, { game, opponent });
  activeGames.set(opponent.id, { game, opponent: socket });

  opponent.emit('game-start', { symbol: 'X', board: game.getState().board });
  socket.emit('game-start', { symbol: 'O', board: game.getState().board });
}

function removePlayer(socketId) {
  // Retirer de la file d'attente si présent
  const index = waitingQueue.findIndex(s => s.id === socketId);
  if (index !== -1) {
    waitingQueue.splice(index, 1);
    return;
  }

  // Prévenir l'adversaire si une partie était en cours
  const entry = activeGames.get(socketId);
  if (entry) {
    entry.opponent.emit('opponent-left');
    activeGames.delete(entry.opponent.id);
    activeGames.delete(socketId);
  }
}

function getGame(socketId) {
  return activeGames.get(socketId) || null;
}

module.exports = { addPlayer, removePlayer, getGame };
