class TicTacToeGame {
  constructor() {
    this.board = Array(9).fill(null);
    this.currentTurn = 'X';
  }

  makeMove(cellIndex, symbol) {
    // Coup invalide : mauvais joueur, case hors limites, déjà occupée ou partie terminée
    if (symbol !== this.currentTurn) return { valid: false };
    if (cellIndex < 0 || cellIndex > 8) return { valid: false };
    if (this.board[cellIndex] !== null) return { valid: false };
    if (this.getWinner() || this.isDraw()) return { valid: false };

    this.board[cellIndex] = symbol;

    const winner = this.getWinner();
    const isDraw = !winner && this.isDraw();

    if (!winner && !isDraw) {
      this.currentTurn = this.currentTurn === 'X' ? 'O' : 'X';
    }

    return {
      valid: true,
      symbol,
      winner,
      isDraw,
      board: this.board,
    };
  }

  getState() {
    return {
      board: this.board,
      currentTurn: this.currentTurn,
    };
  }

  getWinner() {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // lignes
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // colonnes
      [0, 4, 8], [2, 4, 6],             // diagonales
    ];

    for (const [a, b, c] of lines) {
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return this.board[a];
      }
    }

    return null;
  }

  isDraw() {
    return this.board.every(cell => cell !== null);
  }
}

module.exports = TicTacToeGame;
