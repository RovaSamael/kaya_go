/*************************************************************************
 * 9. CONTROLADOR PRINCIPAL DE PARTIDA VS IA
 *************************************************************************/
const GameController = (() => {
  let engine = new GoEngine(9);
  let renderer = null;
  let boardSize = 9;
  let aiLevel = 1;
  let colorPreference = 'black'; // 'black' | 'random' | 'white'
  let playerColor = 1; // 1 = Negras, 2 = Blancas
  let aiThinking = false;
  let aiTimeout = null;

  function getAiColor() {
    return playerColor === 1 ? 2 : 1;
  }

  function init() {
    renderer = new GobanRenderer('main-goban');
    const canvas = document.getElementById('main-goban');
    if (canvas) {
      canvas.addEventListener('mousemove', (e) => {
        if (aiThinking || engine.gameOver || engine.turn !== playerColor) return;
        renderer.hoverPos = renderer.getBoardCoordsFromEvent(e);
        renderer.draw(engine);
      });
      canvas.addEventListener('mouseleave', () => {
        renderer.hoverPos = null;
        renderer.draw(engine);
      });
      canvas.addEventListener('click', (e) => {
        if (aiThinking || engine.gameOver || engine.turn !== playerColor) return;
        const pos = renderer.getBoardCoordsFromEvent(e);
        if (pos) playerMove(pos.r, pos.c);
      });
    }

    syncFromProgress();
    startNewGame(true);
  }

  function syncFromProgress() {
    const p = ProgressModule.getData();
    aiLevel = p.aiLevel || 1;
    boardSize = [9, 13, 19].includes(Number(p.boardSize)) ? Number(p.boardSize) : 9;
    colorPreference = ['black', 'random', 'white'].includes(p.colorPreference) ? p.colorPreference : 'black';

    const autoToggle = document.getElementById('toggle-autoscale');
    if (autoToggle) autoToggle.checked = Boolean(p.autoScale);

    const atariToggle = document.getElementById('toggle-atari');
    if (atariToggle) atariToggle.checked = Boolean(p.showAtari);
    if (renderer) {
      renderer.showAtari = Boolean(p.showAtari);
      renderer.draw(engine);
    }

    if (typeof SoundEngine !== 'undefined' && SoundEngine.setMuted) {
      SoundEngine.setMuted(Boolean(p.muted));
    }

    updateBoardSizeUI();
    updateColorPreferenceUI();
    updateAILevelUI();
  }

  function startNewGame(silent = false) {
    if (aiTimeout) clearTimeout(aiTimeout);
    aiThinking = false;

    if (colorPreference === 'black') playerColor = 1;
    else if (colorPreference === 'white') playerColor = 2;
    else playerColor = Math.random() < 0.5 ? 1 : 2;

    engine.reset(boardSize);
    if (renderer) {
      renderer.hintPos = null;
      renderer.hoverPos = null;
      renderer.resize();
      renderer.draw(engine);
    }
    closeModal();
    updateUI();

    if (!silent) {
      const colorName = playerColor === 1 ? 'Negras' : 'Blancas';
      showToast(`Nueva partida ${boardSize}×${boardSize} · Juegas con ${colorName} vs IA Nivel ${aiLevel}.`, 'info');
    }

    // En Go siempre mueven primero las Negras; si el jugador eligió Blancas, abre la IA
    if (playerColor === 2) {
      scheduleAIMove();
    }
  }

  function updateColorPreferenceUI() {
    document.querySelectorAll('.color-pref-btn').forEach(btn => {
      const active = btn.getAttribute('data-color') === colorPreference;
      btn.className = active
        ? 'color-pref-btn py-2 rounded-xl text-xs font-bold bg-ink text-washi transition flex items-center justify-center gap-1.5'
        : 'color-pref-btn py-2 rounded-xl text-xs font-bold bg-washiDark text-inkSoft hover:text-ink transition flex items-center justify-center gap-1.5';
    });
  }

  function setColorPreference(pref) {
    if (!['black', 'random', 'white'].includes(pref)) return;
    colorPreference = pref;
    ProgressModule.setPreferences({ colorPreference });
    updateColorPreferenceUI();
    startNewGame();
  }

  function updateBoardSizeUI() {
    document.querySelectorAll('.board-size-btn').forEach(btn => {
      const active = Number(btn.getAttribute('data-size')) === boardSize;
      btn.className = active
        ? 'board-size-btn py-2 rounded-xl text-xs font-bold bg-ink text-washi transition'
        : 'board-size-btn py-2 rounded-xl text-xs font-bold bg-washiDark text-inkSoft hover:text-ink transition';
    });
  }

  function setBoardSize(size) {
    boardSize = Number(size) || 9;
    ProgressModule.setPreferences({ boardSize });
    updateBoardSizeUI();
    startNewGame();
  }

  function setAILevel(lvl) {
    aiLevel = Math.min(5, Math.max(1, Number(lvl) || 1));
    ProgressModule.setAILevel(aiLevel);
    updateAILevelUI();
    updateUI();
    showToast(`IA ajustada a Nivel ${aiLevel} (${GoAI.LEVEL_INFO[aiLevel].name}).`, 'info');
  }

  function updateAILevelUI() {
    const info = GoAI.LEVEL_INFO[aiLevel] || GoAI.LEVEL_INFO[1];
    setText('ai-badge-lvl', `Nv.${aiLevel}`);
    setText('sidebar-ai-rank', info.rank);
    setText('ai-level-label', `Nivel ${aiLevel} · ${info.name}`);
    setText('ai-level-desc', info.desc);

    document.querySelectorAll('.ai-lvl-btn').forEach(btn => {
      const active = Number(btn.getAttribute('data-ai-lvl')) === aiLevel;
      btn.className = active
        ? 'ai-lvl-btn py-2 rounded-xl text-xs font-bold bg-ink text-washi transition'
        : 'ai-lvl-btn py-2 rounded-xl text-xs font-bold bg-washiDark text-inkSoft hover:text-ink transition';
    });
  }

  function toggleAutoScale(checked) {
    ProgressModule.setAutoScale(checked);
  }

  function toggleAtari(checked) {
    ProgressModule.setPreferences({ showAtari: checked });
    if (renderer) {
      renderer.showAtari = checked;
      renderer.draw(engine);
    }
  }

  function playerMove(r, c) {
    const res = engine.play(r, c);
    if (!res.valid) {
      const msgs = {
        occupied: 'Esa intersección ya está ocupada.',
        suicide: 'Movimiento ilegal: regla del suicidio.',
        ko: 'Movimiento ilegal: regla del Ko (no repetir posición).'
      };
      showToast(msgs[res.reason] || 'Jugada no permitida.', 'error');
      return;
    }

    if (res.capturedCount > 0) SoundEngine.playCapture();
    else SoundEngine.playStone();

    renderer.hintPos = null;
    renderer.hoverPos = null;
    renderer.draw(engine);
    updateUI();
    scheduleAIMove();
  }

  function scheduleAIMove() {
    if (engine.gameOver) return;
    aiThinking = true;
    updateUI();

    const delay = 360 + Math.random() * 240;
    aiTimeout = setTimeout(() => {
      const move = GoAI.chooseMove(engine, aiLevel);
      aiThinking = false;

      if (move.pass) {
        engine.pass();
        showToast('La IA ha pasado su turno.', 'info');
      } else {
        const res = engine.play(move.r, move.c);
        if (res.valid) {
          if (res.capturedCount > 0) SoundEngine.playCapture();
          else SoundEngine.playStone();
        } else {
          engine.pass();
        }
      }

      renderer.draw(engine);
      updateUI();

      if (engine.gameOver) {
        finalizeGame('scoring');
      }
    }, delay);
  }

  function passTurn() {
    if (aiThinking || engine.gameOver || engine.turn !== playerColor) return;
    engine.pass();
    showToast('Has pasado tu turno.', 'info');
    renderer.draw(engine);
    updateUI();

    if (engine.gameOver) {
      finalizeGame('scoring');
    } else {
      scheduleAIMove();
    }
  }

  function undoMove() {
    if (aiThinking) return;
    const minHistory = playerColor === 2 ? 1 : 0;
    if (engine.history.length <= minHistory) {
      showToast('No hay jugadas tuyas para deshacer.', 'info');
      return;
    }
    // Deshacer jugada de IA y jugada del jugador para devolver el turno al humano
    engine.undo();
    if (engine.turn !== playerColor && engine.history.length > minHistory) {
      engine.undo();
    }
    renderer.hintPos = null;
    renderer.draw(engine);
    updateUI();
  }

  function showHint() {
    if (aiThinking || engine.gameOver || engine.turn !== playerColor) return;
    const best = GoAI.chooseMove(engine, 5);
    if (best.pass) {
      showToast('La IA sugiere pasar turno.', 'info');
      return;
    }
    renderer.hintPos = { r: best.r, c: best.c };
    renderer.draw(engine);
    showToast(`Pista IA: prueba en ${formatCoord(best.r, best.c, engine.size)}.`, 'success');
  }

  function resign() {
    if (engine.gameOver) return;
    if (aiTimeout) clearTimeout(aiTimeout);
    aiThinking = false;
    engine.gameOver = true;
    engine.territoryMap = engine.calculateTerritory(6.5);
    renderer.draw(engine);
    updateUI();
    finalizeGame('resign');
  }

  function finalizeGame(reason) {
    const terr = engine.territoryMap || engine.calculateTerritory(6.5);
    const aiColor = getAiColor();
    const playerWon = reason === 'resign' ? false : terr.winner === playerColor;

    const result = ProgressModule.recordMatch({
      won: playerWon,
      boardSize: engine.size,
      aiLevel,
      margin: terr.margin,
      reason,
      moves: engine.moveList,
      blackScore: terr.blackScore,
      whiteScore: terr.whiteScore,
      komi: terr.komi
    });

    if (result.scaledUp) {
      aiLevel = result.newAiLevel;
      updateAILevelUI();
    }

    setText('modal-icon', playerWon ? '🏆' : '🎋');
    setText('modal-title', playerWon ? '¡Victoria!' : 'Victoria de la IA');
    setText('modal-subtitle', reason === 'resign'
      ? 'Te has rendido. Revisa la partida para descubrir dónde mejorar.'
      : (playerWon
          ? `Ganaste por ${terr.margin.toFixed(1)} puntos (Reglas Chinas).`
          : `La IA ganó por ${terr.margin.toFixed(1)} puntos (con Komi 6.5).`));

    const details = document.getElementById('modal-score-details');
    if (details) {
      const blackRole = playerColor === 1 ? 'Tú' : 'IA';
      const whiteRole = playerColor === 2 ? 'Tú' : 'IA';
      details.innerHTML = `
        <div class="flex justify-between"><span class="text-inkSoft">Negras (${blackRole}):</span><strong>${terr.blackScore.toFixed(1)} pts</strong></div>
        <div class="flex justify-between"><span class="text-inkSoft">Blancas (${whiteRole} + Komi ${terr.komi}):</span><strong>${terr.whiteScore.toFixed(1)} pts</strong></div>
        <div class="flex justify-between"><span class="text-inkSoft">Capturas:</span><strong>Tú ${engine.captures[playerColor]} · IA ${engine.captures[aiColor]}</strong></div>
        <div class="flex justify-between"><span class="text-inkSoft">Total de jugadas:</span><strong>${engine.moveList.length}</strong></div>
      `;
    }

    const xpBanner = document.getElementById('modal-xp-banner');
    if (xpBanner) {
      xpBanner.textContent = result.scaledUp
        ? `+${result.xpEarned} XP ganados · ¡Auto-escalado activado! Ahora enfrentas a IA Nivel ${result.newAiLevel}`
        : `+${result.xpEarned} XP ganados en tu camino del Go.`;
    }

    const modal = document.getElementById('modal-gameover');
    if (modal) modal.classList.remove('hidden');
  }

  function closeModal() {
    const modal = document.getElementById('modal-gameover');
    if (modal) modal.classList.add('hidden');
  }

  function getCurrentMatchData() {
    return {
      title: `Partida Actual (${engine.size}×${engine.size} vs IA Nv.${aiLevel})`,
      blackPlayer: playerColor === 1 ? 'Tú (Negras)' : `IA Nivel ${aiLevel}`,
      whitePlayer: playerColor === 2 ? 'Tú (Blancas)' : `IA Nivel ${aiLevel}`,
      boardSize: engine.size,
      komi: 6.5,
      moves: engine.moveList.map(m => ({ color: m.color, r: m.r, c: m.c, pass: Boolean(m.pass) }))
    };
  }

  function reviewLastGame() {
    closeModal();
    App.switchView('review');
    ReviewModule.loadMatchObject(getCurrentMatchData());
  }

  function updateUI() {
    setText('captures-black', String(engine.captures[1]));
    setText('captures-white', String(engine.captures[2]));
    setText('move-counter', `Jugada ${engine.moveList.length} · Komi 6.5`);
    setText('label-black', playerColor === 1 ? 'Tú (Negras)' : `IA Nv.${aiLevel}`);
    setText('label-white', playerColor === 2 ? 'Tú (Blancas)' : `IA Nv.${aiLevel}`);

    const cardB = document.getElementById('card-black');
    const cardW = document.getElementById('card-white');

    if (engine.gameOver) {
      setText('turn-indicator', 'Partida Finalizada');
      if (cardB) cardB.classList.remove('ring-2', 'ring-ink');
      if (cardW) cardW.classList.remove('ring-2', 'ring-ink');
    } else if (aiThinking) {
      const aiColor = getAiColor();
      setText('turn-indicator', 'La IA está pensando...');
      if (cardB) {
        cardB.classList.toggle('ring-2', aiColor === 1);
        cardB.classList.toggle('ring-ink', aiColor === 1);
      }
      if (cardW) {
        cardW.classList.toggle('ring-2', aiColor === 2);
        cardW.classList.toggle('ring-ink', aiColor === 2);
      }
    } else {
      setText('turn-indicator', engine.turn === 1 ? 'Turno de Negras' : 'Turno de Blancas');
      if (cardB) {
        cardB.classList.toggle('ring-2', engine.turn === 1);
        cardB.classList.toggle('ring-ink', engine.turn === 1);
      }
      if (cardW) {
        cardW.classList.toggle('ring-2', engine.turn === 2);
        cardW.classList.toggle('ring-ink', engine.turn === 2);
      }
    }
  }

  function resize() {
    if (renderer) {
      renderer.resize();
      renderer.draw(engine);
    }
  }

  return {
    init,
    syncFromProgress,
    startNewGame,
    setBoardSize,
    setColorPreference,
    setAILevel,
    toggleAutoScale,
    toggleAtari,
    passTurn,
    undoMove,
    showHint,
    resign,
    closeModal,
    getCurrentMatchData,
    reviewLastGame,
    resize
  };
})();
