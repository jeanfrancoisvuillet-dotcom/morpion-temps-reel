const TicTacToeGame = require('./game');

const waitingQueue = [];
const rooms = new Map();      // roomId -> { game, players: { X: socket, O: socket } }
const socketRoom = new Map(); // socketId -> roomId

function addToQueue(socket, io) {
  // Ignorer si déjà en file ou en partie
  if (waitingQueue.some(s => s.id === socket.id)) return;
  if (socketRoom.has(socket.id)) return;

  if (waitingQueue.length === 0) {
    waitingQueue.push(socket);
    socket.emit('waiting');
    return;
  }

  const opponent = waitingQueue.shift();

  // Attribution aléatoire des symboles
  const [socketX, socketO] = Math.random() < 0.5
    ? [socket, opponent]
    : [opponent, socket];

  const roomId = `room_${socketX.id}_${socketO.id}`;
  const game = new TicTacToeGame();

  rooms.set(roomId, { game, players: { X: socketX, O: socketO } });
  socketRoom.set(socketX.id, roomId);
  socketRoom.set(socketO.id, roomId);

  socketX.join(roomId);
  socketO.join(roomId);

  socketX.emit('game-start', { symbol: 'X', roomId, board: game.getState().board });
  socketO.emit('game-start', { symbol: 'O', roomId, board: game.getState().board });
}

function removeFromQueue(socket) {
  const index = waitingQueue.findIndex(s => s.id === socket.id);
  if (index !== -1) {
    waitingQueue.splice(index, 1);
  }
}

function handleDisconnect(socket, io) {
  // Retirer de la file si en attente
  removeFromQueue(socket);

  // Nettoyer le salon si en partie
  const roomId = socketRoom.get(socket.id);
  if (!roomId) return;

  const room = rooms.get(roomId);
  if (room) {
    io.to(roomId).emit('opponent-left');
    rooms.delete(roomId);
  }

  socketRoom.forEach((rId, sId) => {
    if (rId === roomId) socketRoom.delete(sId);
  });
}

function getGameData(socketId) {
  const roomId = socketRoom.get(socketId);
  if (!roomId) return null;
  const room = rooms.get(roomId);
  if (!room) return null;
  return { roomId, game: room.game, players: room.players };
}

function cleanupRoom(socketId) {
  const roomId = socketRoom.get(socketId);
  if (!roomId) return;
  const room = rooms.get(roomId);
  if (room) {
    socketRoom.delete(room.players.X.id);
    socketRoom.delete(room.players.O.id);
    rooms.delete(roomId);
  }
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, getGameData, cleanupRoom };
