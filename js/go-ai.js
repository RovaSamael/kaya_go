/*************************************************************************
 * 4. INTELIGENCIA ARTIFICIAL (5 Niveles + Evaluación para Revisión IA)
 *************************************************************************/
const GoAI = (() => {
  const LEVEL_INFO = {
    1: { rank: '25 Kyu', name: 'Principiante', desc: 'Movimientos legales básicos con ligera preferencia por el centro y cercanía. Ideal para tus primeras partidas.' },
    2: { rank: '20 Kyu', name: 'Aprendiz', desc: 'Detecta capturas inmediatas y defiende sus propias piedras cuando están en atari.' },
    3: { rank: '15 Kyu', name: 'Intermedio', desc: 'Evalúa libertades, evita llenar sus propios ojos y busca conexiones y cortes básicos.' },
    4: { rank: '10 Kyu', name: 'Avanzado', desc: 'Heurística posicional completa (esquinas, hoshi, influencia) y presión táctica.' },
    5: { rank: '5 Kyu', name: 'Maestro Local', desc: 'Lectura local intensa, respuestas rápidas en pelea y valoración de territorio eficiente.' }
  };

  function isOwnEye(engine, r, c, color) {
    const neighbors = engine.getNeighbors(r, c);
    if (!neighbors.every(([nr, nc]) => engine.board[nr][nc] === color)) return false;
    const diags = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    let oppDiags = 0;
    let totalDiags = 0;
    for (const [dr, dc] of diags) {
      const nr = r + dr;
      const nc = c + dc;
      if (engine.inBounds(nr, nc)) {
        totalDiags++;
        if (engine.board[nr][nc] === (color === 1 ? 2 : 1)) oppDiags++;
      }
    }
    return totalDiags === 4 ? oppDiags <= 1 : oppDiags === 0;
  }

  function getHoshiPoints(size) {
    if (size === 9) return [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]];
    if (size === 13) return [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]];
    if (size === 19) return [[3, 3], [3, 9], [3, 15], [9, 3], [9, 9], [9, 15], [15, 3], [15, 9], [15, 15]];
    const mid = Math.floor(size / 2);
    return [[mid, mid]];
  }

  // Evalúa una jugada legal concreta y devuelve puntuación + etiquetas tácticas
  function evaluateMove(engine, r, c, color, level = 5, addNoise = false) {
    const sim = engine.simulateMove(r, c, color);
    if (!sim.valid) return null;

    const opponent = color === 1 ? 2 : 1;
    const size = engine.size;
    const mid = (size - 1) / 2;
    const tags = [];
    let score = 0;

    // Evitar llenar ojos propios
    if (isOwnEye(engine, r, c, color)) {
      score -= level >= 3 ? 110 : 25;
      tags.push('fill_eye');
    }

    // Capturas directas
    if (sim.capturedCount > 0) {
      const capBonus = level === 1 ? 22 : (65 + sim.capturedCount * 38);
      score += capBonus;
      tags.push(`capture:${sim.capturedCount}`);
    }

    // Análisis del propio grupo resultante
    const afterGroup = engine.getGroup(r, c, sim.newBoard);
    const afterLibs = afterGroup.liberties.size;

    if (afterLibs === 1 && sim.capturedCount === 0) {
      // Auto-atari
      score -= level >= 2 ? 48 : 10;
      tags.push('self_atari');
    } else if (afterLibs >= 3) {
      score += level >= 3 ? 10 : 3;
    }

    // Vecinos antes de jugar: defender atari propio, atacar atari rival, conectar
    let friendlyGroups = new Set();
    let enemyAtariCount = 0;
    let savedAtariStones = 0;

    for (const [nr, nc] of engine.getNeighbors(r, c)) {
      const cell = engine.board[nr][nc];
      if (cell === color) {
        const g = engine.getGroup(nr, nc, engine.board);
        const gid = g.stones[0].join(',');
        friendlyGroups.add(gid);
        if (g.liberties.size === 1 && afterLibs > 1) {
          savedAtariStones += g.stones.length;
        }
      } else if (cell === opponent) {
        const gAfter = engine.getGroup(nr, nc, sim.newBoard);
        if (gAfter.stones.length > 0 && gAfter.liberties.size === 1) {
          enemyAtariCount += gAfter.stones.length;
        } else if (gAfter.stones.length > 0 && gAfter.liberties.size === 2) {
          score += level >= 4 ? 14 : 4;
        }
      }
    }

    if (savedAtariStones > 0) {
      score += (level >= 2 ? 52 : 12) + savedAtariStones * 18;
      tags.push(`save_atari:${savedAtariStones}`);
    }
    if (enemyAtariCount > 0) {
      score += (level >= 2 ? 32 : 8) + enemyAtariCount * 10;
      tags.push(`put_atari:${enemyAtariCount}`);
    }
    if (friendlyGroups.size >= 2) {
      score += level >= 3 ? 22 : 5;
      tags.push('connect');
    }

    // Valor posicional: líneas 3 y 4, puntos Hoshi y proximidad a la acción
    const distEdge = Math.min(r, c, size - 1 - r, size - 1 - c);
    if (level >= 3) {
      if (distEdge === 2 || distEdge === 3) {
        score += 14;
        tags.push('good_line');
      } else if (distEdge === 1) {
        score += 4;
      } else if (distEdge === 0) {
        score -= 10;
        tags.push('first_line');
      }
    }

    // Bonus por puntos estrella (hoshi) en apertura
    const totalStones = engine.moveList.length;
    if (totalStones < size * 2 && level >= 3) {
      const hoshis = getHoshiPoints(size);
      if (hoshis.some(([hr, hc]) => hr === r && hc === c)) {
        score += 18;
        tags.push('hoshi');
      }
    }

    // Proximidad a la última jugada rival (respuesta local)
    if (engine.lastMove && !engine.lastMove.pass && level >= 3) {
      const distLast = Math.abs(r - engine.lastMove.r) + Math.abs(c - engine.lastMove.c);
      if (distLast === 1) score += level >= 4 ? 14 : 6;
      else if (distLast === 2) score += level >= 4 ? 16 : 8;
      else if (distLast === 3) score += 6;
    }

    // Ligero sesgo central en apertura temprana
    const distCenter = Math.hypot(r - mid, c - mid);
    score += Math.max(0, 6 - distCenter * 0.8);

    // Ruido controlado según nivel para que los niveles bajos sean vencibles y variados
    if (addNoise) {
      const noiseScale = [0, 42, 24, 14, 7, 2.5][level] || 10;
      score += (Math.random() - 0.5) * noiseScale;
    }

    return { r, c, score, tags, capturedCount: sim.capturedCount, afterLibs };
  }

  // Obtiene los mejores candidatos ordenados
  function getRankedMoves(engine, color, level = 5, addNoise = false) {
    const candidates = [];
    for (let r = 0; r < engine.size; r++) {
      for (let c = 0; c < engine.size; c++) {
        if (engine.board[r][c] === 0) {
          const ev = evaluateMove(engine, r, c, color, level, addNoise);
          if (ev) candidates.push(ev);
        }
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    return candidates;
  }

  // Selecciona la jugada de la IA en partida
  function chooseMove(engine, level = 1) {
    const color = engine.turn;
    const candidates = getRankedMoves(engine, color, level, true);

    if (candidates.length === 0) return { pass: true };

    // Si el mejor movimiento llena un ojo propio o tiene puntuación muy negativa, pasa
    const best = candidates[0];
    if (best.score < -35) return { pass: true };

    // Si el rival acaba de pasar y el tablero ya está bastante lleno sin jugadas útiles
    if (engine.consecutivePasses === 1 && best.score < 12) {
      return { pass: true };
    }

    return { r: best.r, c: best.c, pass: false };
  }

  // Estima la probabilidad de victoria de Negras (0 a 100) para una posición
  function evaluatePositionWinrate(engine, komi = 6.5) {
    const terr = engine.calculateTerritory(komi);
    let blackInfluence = terr.blackScore;
    let whiteInfluence = terr.whiteScore;

    // Suma ligera por libertades y salud de los grupos
    const visited = new Set();
    for (let r = 0; r < engine.size; r++) {
      for (let c = 0; c < engine.size; c++) {
        const col = engine.board[r][c];
        if (col !== 0 && !visited.has(`${r},${c}`)) {
          const g = engine.getGroup(r, c);
          g.stones.forEach(([sr, sc]) => visited.add(`${sr},${sc}`));
          const libs = g.liberties.size;
          const health = libs === 1 ? -1.8 * g.stones.length : Math.min(libs, 6) * 0.35;
          if (col === 1) blackInfluence += health;
          else whiteInfluence += health;
        }
      }
    }

    const diff = blackInfluence - whiteInfluence;
    // Función sigmoide suave para convertir ventaja en probabilidad (5% - 95%)
    const scale = engine.size === 9 ? 9 : (engine.size === 13 ? 14 : 20);
    const rawProb = 1 / (1 + Math.exp(-diff / scale));
    return Math.round(Math.max(4, Math.min(96, rawProb * 100)));
  }

  return {
    LEVEL_INFO,
    evaluateMove,
    getRankedMoves,
    chooseMove,
    evaluatePositionWinrate
  };
})();
