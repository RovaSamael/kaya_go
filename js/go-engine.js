/*************************************************************************
 * 3. MOTOR DE GO (Reglas completas: grupos, libertades, capturas, Ko, área)
 *************************************************************************/
class GoEngine {
  constructor(size = 9) {
    this.reset(size);
  }

  reset(size = 9) {
    const safeSize = Math.min(19, Math.max(5, Number(size) || 9));
    this.size = safeSize;
    this.board = Array.from({ length: safeSize }, () => Array(safeSize).fill(0));
    this.turn = 1; // 1 = Negras, 2 = Blancas
    this.captures = { 1: 0, 2: 0 };
    this.lastMove = null;
    this.consecutivePasses = 0;
    this.gameOver = false;
    this.previousBoardHash = null;
    this.history = [];
    this.moveList = [];
    this.territoryMap = null;
  }

  cloneBoard(b = this.board) {
    return b.map(row => row.slice());
  }

  hashBoard(b = this.board) {
    return b.map(row => row.join('')).join('|');
  }

  inBounds(r, c) {
    return r >= 0 && r < this.size && c >= 0 && c < this.size;
  }

  getNeighbors(r, c) {
    const res = [];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (this.inBounds(nr, nc)) res.push([nr, nc]);
    }
    return res;
  }

  getGroup(r, c, b = this.board) {
    const color = b[r][c];
    if (color === 0) return { stones: [], liberties: new Set() };
    const visited = new Set();
    const stones = [];
    const liberties = new Set();
    const stack = [[r, c]];
    visited.add(`${r},${c}`);

    while (stack.length > 0) {
      const [cr, cc] = stack.pop();
      stones.push([cr, cc]);
      for (const [nr, nc] of this.getNeighbors(cr, cc)) {
        const key = `${nr},${nc}`;
        if (b[nr][nc] === 0) {
          liberties.add(key);
        } else if (b[nr][nc] === color && !visited.has(key)) {
          visited.add(key);
          stack.push([nr, nc]);
        }
      }
    }
    return { stones, liberties };
  }

  simulateMove(r, c, color = this.turn) {
    if (!this.inBounds(r, c) || this.board[r][c] !== 0) {
      return { valid: false, reason: 'occupied' };
    }
    const testBoard = this.cloneBoard();
    testBoard[r][c] = color;
    const opponent = color === 1 ? 2 : 1;
    let capturedCount = 0;

    for (const [nr, nc] of this.getNeighbors(r, c)) {
      if (testBoard[nr][nc] === opponent) {
        const group = this.getGroup(nr, nc, testBoard);
        if (group.liberties.size === 0) {
          for (const [sr, sc] of group.stones) {
            testBoard[sr][sc] = 0;
            capturedCount++;
          }
        }
      }
    }

    const ownGroup = this.getGroup(r, c, testBoard);
    if (ownGroup.liberties.size === 0 && capturedCount === 0) {
      return { valid: false, reason: 'suicide' };
    }

    const newHash = this.hashBoard(testBoard);
    if (this.previousBoardHash && newHash === this.previousBoardHash) {
      return { valid: false, reason: 'ko' };
    }

    return { valid: true, newBoard: testBoard, capturedCount, newHash };
  }

  play(r, c, forcedColor = null) {
    if (this.gameOver) return { valid: false, reason: 'gameover' };
    const color = forcedColor || this.turn;
    const sim = this.simulateMove(r, c, color);
    if (!sim.valid) return sim;

    this.history.push({
      board: this.cloneBoard(),
      turn: this.turn,
      captures: { ...this.captures },
      lastMove: this.lastMove,
      consecutivePasses: this.consecutivePasses,
      previousBoardHash: this.previousBoardHash
    });

    this.previousBoardHash = this.hashBoard(this.board);
    this.board = sim.newBoard;
    this.captures[color] += sim.capturedCount;
    this.lastMove = { r, c, color };
    this.moveList.push({ color, r, c, pass: false });
    this.consecutivePasses = 0;
    this.turn = color === 1 ? 2 : 1;

    return { valid: true, capturedCount: sim.capturedCount };
  }

  pass(forcedColor = null) {
    if (this.gameOver) return;
    const color = forcedColor || this.turn;
    this.history.push({
      board: this.cloneBoard(),
      turn: this.turn,
      captures: { ...this.captures },
      lastMove: this.lastMove,
      consecutivePasses: this.consecutivePasses,
      previousBoardHash: this.previousBoardHash
    });

    this.lastMove = { pass: true, color };
    this.moveList.push({ color, r: -1, c: -1, pass: true });
    this.consecutivePasses++;
    this.turn = color === 1 ? 2 : 1;

    if (this.consecutivePasses >= 2) {
      this.gameOver = true;
      this.territoryMap = this.calculateTerritory();
    }
  }

  undo() {
    if (this.history.length === 0) return false;
    const prev = this.history.pop();
    if (this.moveList.length > 0) this.moveList.pop();
    this.board = prev.board;
    this.turn = prev.turn;
    this.captures = prev.captures;
    this.lastMove = prev.lastMove;
    this.consecutivePasses = prev.consecutivePasses;
    this.previousBoardHash = prev.previousBoardHash;
    this.gameOver = false;
    this.territoryMap = null;
    return true;
  }

  getAtariStones() {
    const atari = [];
    const visited = new Set();
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.board[r][c] !== 0 && !visited.has(`${r},${c}`)) {
          const g = this.getGroup(r, c);
          g.stones.forEach(([sr, sc]) => visited.add(`${sr},${sc}`));
          if (g.liberties.size === 1) {
            atari.push(...g.stones);
          }
        }
      }
    }
    return atari;
  }

  calculateTerritory(komi = 6.5) {
    const visited = Array.from({ length: this.size }, () => Array(this.size).fill(false));
    const map = Array.from({ length: this.size }, () => Array(this.size).fill(0));
    let blackArea = 0;
    let whiteArea = 0;

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.board[r][c] === 1) {
          blackArea++;
        } else if (this.board[r][c] === 2) {
          whiteArea++;
        } else if (!visited[r][c]) {
          const region = [];
          const borders = new Set();
          const stack = [[r, c]];
          visited[r][c] = true;

          while (stack.length > 0) {
            const [cr, cc] = stack.pop();
            region.push([cr, cc]);
            for (const [nr, nc] of this.getNeighbors(cr, cc)) {
              if (this.board[nr][nc] === 0 && !visited[nr][nc]) {
                visited[nr][nc] = true;
                stack.push([nr, nc]);
              } else if (this.board[nr][nc] !== 0) {
                borders.add(this.board[nr][nc]);
              }
            }
          }

          if (borders.size === 1) {
            const owner = Array.from(borders)[0];
            for (const [rr, rc] of region) {
              map[rr][rc] = owner;
            }
            if (owner === 1) blackArea += region.length;
            else whiteArea += region.length;
          }
        }
      }
    }

    const finalWhite = whiteArea + komi;
    return {
      map,
      blackScore: blackArea,
      whiteScore: finalWhite,
      komi,
      winner: blackArea > finalWhite ? 1 : 2,
      margin: Math.abs(blackArea - finalWhite)
    };
  }
}
