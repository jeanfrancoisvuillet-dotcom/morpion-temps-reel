const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { addToQueue, handleDisconnect, getGameData, cleanupRoom } = require('./matchmaking');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('find-game', () => {
    addToQueue(socket, io);
  });

  socket.on('make-move', ({ index, symbol }) => {
    const data = getGameData(socket.id);
    if (!data) return;

    // Vérifier que le symbole envoyé appartient bien à ce socket
    const { roomId, game, players } = data;
    if (!players[symbol] || players[symbol].id !== socket.id) return;

    // Valider l'index
    const cellIndex = parseInt(index, 10);
    if (!Number.isInteger(cellIndex)) return;

    const result = game.makeMove(cellIndex, symbol);
    if (!result.valid) return;

    io.to(roomId).emit('move-made', {
      index: cellIndex,
      symbol: result.symbol,
      board: result.board,
    });

    if (result.winner || result.isDraw) {
      io.to(roomId).emit('game-over', {
        winner: result.winner,
        isDraw: result.isDraw,
        board: result.board,
      });
      cleanupRoom(socket.id);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    handleDisconnect(socket, io);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
