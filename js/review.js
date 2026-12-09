/*************************************************************************
 * 10. MÓDULO DE REVISIÓN DE PARTIDAS CON ANÁLISIS IA (SGF, JSON, GRÁFICA)
 *************************************************************************/
const ReviewModule = (() => {
  let renderer = null;
  let currentMatch = null;
  let states = []; // Array de estados reconstruidos [0..N]
  let analyses = []; // Análisis IA de cada jugada [1..N]
  let currentStep = 0;
  let listFilter = 'all';
  let playTimer = null;

  const SAMPLE_SGF = '(;GM[1]FF[4]SZ[9]KM[6.5]PB[Jugador Ejemplo]PW[KayaGo IA]RE[B+3.5];B[ee];W[ge];B[ce];W[fc];B[df];W[cg];B[dg];W[cf];B[be];W[bf];B[dh];W[ch];B[ec];W[eb];B[db];W[fb];B[dc];W[fd];B[ed];W[gf];B[fg];W[gg];B[fh];W[gh];B[fi];W[di];B[ci];W[bi];B[ei];W[bh];B[gi];W[hi];B[hh];W[hg];B[ih];W[ig])';

  function init() {
    renderer = new GobanRenderer('review-goban');
    refreshSavedList();

    // Navegación con flechas del teclado cuando la vista Revisión está abierta
    window.addEventListener('keydown', (e) => {
      const reviewSection = document.getElementById('view-review');
      if (!reviewSection || reviewSection.classList.contains('hidden')) return;
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      }
    });
  }

  function refreshSavedList() {
    const sel = document.getElementById('review-source-select');
    if (!sel) return;
    const history = ProgressModule.getData().history || [];
    const options = ['<option value="">Selecciona una partida anterior...</option>'];
    history.forEach((h, idx) => {
      if (Array.isArray(h.moves) && h.moves.length > 0) {
        const res = h.won ? 'Victoria' : 'Derrota';
        options.push(`<option value="${idx}">${h.date || 'Partida'} · ${h.boardSize}×${h.boardSize} vs IA Nv.${h.aiLevel} (${res}, ${h.moves.length} jug.)</option>`);
      }
    });
    sel.innerHTML = options.join('');
  }

  function selectSavedMatch(val) {
    if (val === '') return;
    openSavedByIndex(Number(val));
  }

  function openSavedByIndex(idx) {
    const history = ProgressModule.getData().history || [];
    const item = history[idx];
    if (!item || !Array.isArray(item.moves) || item.moves.length === 0) {
      showToast('Esta partida no contiene movimientos guardados.', 'error');
      return;
    }
    App.switchView('review');
    loadMatchObject({
      title: `Partida ${item.date || ''} (${item.boardSize}×${item.boardSize})`,
      blackPlayer: 'Tú (Negras)',
      whitePlayer: `IA Nivel ${item.aiLevel}`,
      boardSize: item.boardSize || 9,
      komi: item.komi || 6.5,
      moves: item.moves
    });
  }

  function loadCurrentActiveGame() {
    const data = GameController.getCurrentMatchData();
    if (!data.moves || data.moves.length === 0) {
      showToast('Aún no hay jugadas en la partida actual. ¡Haz algún movimiento primero!', 'info');
      return;
    }
    loadMatchObject(data);
  }

  function loadSampleGame() {
    const parsed = parseRecordText(SAMPLE_SGF);
    if (parsed) {
      loadMatchObject(parsed);
      showToast('Partida de ejemplo 9×9 analizada.', 'success');
    }
  }

  function togglePasteBox(force) {
    const box = document.getElementById('review-paste-box');
    if (!box) return;
    if (typeof force === 'boolean') box.classList.toggle('hidden', !force);
    else box.classList.toggle('hidden');
  }

  function handleFileUpload(evt) {
    const file = evt.target.files && evt.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseRecordText(text, file.name);
      if (parsed && parsed.moves.length > 0) {
        loadMatchObject(parsed);
        showToast(`Archivo "${file.name}" importado y analizado (${parsed.moves.length} jugadas).`, 'success');
      } else {
        showToast('No se pudieron leer jugadas válidas en ese archivo.', 'error');
      }
    };
    reader.readAsText(file);
    evt.target.value = '';
  }

  function importFromText() {
    const input = document.getElementById('review-paste-input');
    if (!input || !input.value.trim()) {
      showToast('Pega primero un registro SGF, JSON o lista de coordenadas.', 'error');
      return;
    }
    const parsed = parseRecordText(input.value.trim(), 'Registro pegado');
    if (parsed && parsed.moves.length > 0) {
      togglePasteBox(false);
      loadMatchObject(parsed);
      showToast(`Registro analizado (${parsed.moves.length} jugadas).`, 'success');
    } else {
      showToast('Formato no reconocido. Usa SGF, JSON o líneas como "B E5".', 'error');
    }
  }

  // Parser robusto: soporta SGF estándar, JSON de KayaGo y texto de coordenadas
  function parseRecordText(text, fallbackTitle = 'Partida Importada') {
    const trimmed = text.trim();

    // 1. Intento JSON
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const obj = JSON.parse(trimmed);
        const moves = Array.isArray(obj) ? obj : (obj.moves || []);
        return {
          title: obj.title || fallbackTitle,
          blackPlayer: obj.blackPlayer || 'Negras',
          whitePlayer: obj.whitePlayer || 'Blancas',
          boardSize: Number(obj.boardSize || obj.size) || 9,
          komi: Number(obj.komi) || 6.5,
          moves: moves.map((m, i) => ({
            color: Number(m.color) || (i % 2 === 0 ? 1 : 2),
            r: Number(m.r),
            c: Number(m.c),
            pass: Boolean(m.pass)
          }))
        };
      } catch (e) {
        // Seguir probando otros formatos
      }
    }

    // 2. Intento SGF
    if (trimmed.includes(';B[') || trimmed.includes(';W[') || trimmed.includes('SZ[')) {
      const szMatch = trimmed.match(/SZ\[(\d+)\]/i);
      const kmMatch = trimmed.match(/KM\[([\d.]+)\]/i);
      const pbMatch = trimmed.match(/PB\[([^\]]*)\]/i);
      const pwMatch = trimmed.match(/PW\[([^\]]*)\]/i);
      const size = szMatch ? Math.min(19, Math.max(5, Number(szMatch[1]))) : 19;
      const komi = kmMatch ? Number(kmMatch[1]) : 6.5;

      const moves = [];
      const regex = /;\s*([BW])\[([a-z]{0,2})\]/gi;
      let match;
      while ((match = regex.exec(trimmed)) !== null) {
        const color = match[1].toUpperCase() === 'B' ? 1 : 2;
        const coord = match[2].toLowerCase();
        if (!coord || coord === 'tt') {
          moves.push({ color, r: -1, c: -1, pass: true });
        } else if (coord.length === 2) {
          const c = coord.charCodeAt(0) - 97;
          const r = coord.charCodeAt(1) - 97;
          if (r >= 0 && r < size && c >= 0 && c < size) {
            moves.push({ color, r, c, pass: false });
          }
        }
      }
      if (moves.length > 0) {
        return {
          title: fallbackTitle,
          blackPlayer: (pbMatch && pbMatch[1]) ? pbMatch[1] : 'Negras',
          whitePlayer: (pwMatch && pwMatch[1]) ? pwMatch[1] : 'Blancas',
          boardSize: size,
          komi,
          moves
        };
      }
    }

    // 3. Intento lista de coordenadas (ej: "B E5", "W C3", "E5")
    const lines = trimmed.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
    const moves = [];
    let maxRow = 9;
    let maxCol = 9;
    const parsedTokens = [];

    lines.forEach((line, idx) => {
      const m = line.match(/^(?:(B|W|N|NEGRAS|BLANCAS)\s+)?([A-HJ-T])(\d{1,2})$/i);
      if (m) {
        const colorStr = (m[1] || '').toUpperCase();
        const color = colorStr.startsWith('W') || colorStr.startsWith('B') && colorStr !== 'B'
          ? 2
          : (colorStr === 'B' || colorStr === 'N' || colorStr === 'NEGRAS' ? 1 : (idx % 2 === 0 ? 1 : 2));
        const colIdx = GO_COLS.indexOf(m[2].toUpperCase());
        const rowNum = Number(m[3]);
        if (colIdx >= 0 && rowNum >= 1 && rowNum <= 19) {
          maxRow = Math.max(maxRow, rowNum);
          maxCol = Math.max(maxCol, colIdx + 1);
          parsedTokens.push({ color, colIdx, rowNum });
        }
      }
    });

    if (parsedTokens.length > 0) {
      const inferredSize = Math.max(maxRow, maxCol) > 13 ? 19 : (Math.max(maxRow, maxCol) > 9 ? 13 : 9);
      for (const t of parsedTokens) {
        moves.push({ color: t.color, r: inferredSize - t.rowNum, c: t.colIdx, pass: false });
      }
      return {
        title: fallbackTitle,
        blackPlayer: 'Negras',
        whitePlayer: 'Blancas',
        boardSize: inferredSize,
        komi: 6.5,
        moves
      };
    }

    return null;
  }

  // Clasifica la calidad de una jugada comparándola con la mejor jugada de la IA
  function classifyMove(scoreDrop, rankIndex, tags) {
    if (tags && tags.includes('fill_eye')) {
      return { key: 'blunder', label: 'Error Grave', icon: '💥', color: '#A32D27', badgeClass: 'bg-hanko text-washi', accuracy: 18 };
    }
    if (rankIndex === 0 || scoreDrop <= 4) {
      return { key: 'best', label: 'Jugada Óptima', icon: '🌟', color: '#3B6E52', badgeClass: 'bg-bamboo text-washi', accuracy: 100 };
    }
    if (scoreDrop <= 14) {
      return { key: 'good', label: 'Buena Jugada', icon: '✅', color: '#4F8A68', badgeClass: 'bg-bamboo/15 text-bamboo', accuracy: 86 };
    }
    if (scoreDrop <= 30) {
      return { key: 'inaccuracy', label: 'Imprecisión', icon: '⚠️', color: '#C6862C', badgeClass: 'bg-kaya/25 text-kayaDark', accuracy: 65 };
    }
    if (scoreDrop <= 55) {
      return { key: 'mistake', label: 'Error', icon: '❌', color: '#C83E37', badgeClass: 'bg-hanko/15 text-hanko', accuracy: 40 };
    }
    return { key: 'blunder', label: 'Error Grave', icon: '💥', color: '#A32D27', badgeClass: 'bg-hanko text-washi', accuracy: 15 };
  }

  // Analiza la partida completa jugada por jugada
  function loadMatchObject(match) {
    stopAutoPlay();
    currentMatch = match;
    states = [];
    analyses = [];

    const size = match.boardSize || 9;
    const komi = match.komi || 6.5;
    const sim = new GoEngine(size);

    // Estado 0: tablero vacío inicial
    states.push({
      board: sim.cloneBoard(),
      lastMove: null,
      captures: { ...sim.captures },
      turn: 1,
      winrate: 48, // Ligera compensación por Komi
      moveNumbers: {}
    });

    const moveNumbersMap = {};
    let blackAccSum = 0, blackCount = 0;
    let whiteAccSum = 0, whiteCount = 0;
    const counters = { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };

    for (let i = 0; i < match.moves.length; i++) {
      const mv = match.moves[i];
      const color = mv.color || sim.turn;
      const prevWinrate = states[states.length - 1].winrate;

      // Evaluar mejores alternativas ANTES de jugar el movimiento
      const ranked = GoAI.getRankedMoves(sim, color, 5, false);
      const bestAI = ranked.length > 0 ? ranked[0] : null;

      let playedEval = null;
      let rankIdx = -1;
      let scoreDrop = 0;

      if (mv.pass) {
        sim.pass(color);
        playedEval = { score: 0, tags: ['pass'], capturedCount: 0 };
        scoreDrop = bestAI && bestAI.score > 25 ? 24 : 2;
        rankIdx = scoreDrop <= 4 ? 0 : 4;
      } else {
        rankIdx = ranked.findIndex(c => c.r === mv.r && c.c === mv.c);
        playedEval = rankIdx >= 0 ? ranked[rankIdx] : GoAI.evaluateMove(sim, mv.r, mv.c, color, 5, false);
        if (bestAI && playedEval) {
          scoreDrop = Math.max(0, bestAI.score - playedEval.score);
        }
        const playRes = sim.play(mv.r, mv.c, color);
        if (!playRes.valid) {
          // Si un SGF externo tiene un salto o irregularidad, pasamos para no romper el flujo
          sim.pass(color);
        } else {
          moveNumbersMap[`${mv.r},${mv.c}`] = i + 1;
        }
      }

      const newWinrate = GoAI.evaluatePositionWinrate(sim, komi);
      const quality = classifyMove(scoreDrop, rankIdx, playedEval ? playedEval.tags : []);
      counters[quality.key] = (counters[quality.key] || 0) + 1;

      if (color === 1) {
        blackAccSum += quality.accuracy;
        blackCount++;
      } else {
        whiteAccSum += quality.accuracy;
        whiteCount++;
      }

      // Texto explicativo táctico inmediato
      const coordText = mv.pass ? 'Pasar' : formatCoord(mv.r, mv.c, size);
      const bestCoordText = bestAI ? formatCoord(bestAI.r, bestAI.c, size) : null;
      const reasonParts = [];
      const tags = playedEval ? (playedEval.tags || []) : [];

      if (tags.some(t => t.startsWith('capture:'))) reasonParts.push('Captura piedras rivales directamente.');
      if (tags.some(t => t.startsWith('save_atari:'))) reasonParts.push('Salva un grupo propio que estaba en Atari.');
      if (tags.some(t => t.startsWith('put_atari:'))) reasonParts.push('Pone presión poniendo al rival en Atari.');
      if (tags.includes('connect')) reasonParts.push('Conecta y fortalece tus grupos.');
      if (tags.includes('hoshi')) reasonParts.push('Ocupa un punto estratégico Hoshi en la apertura.');
      if (tags.includes('self_atari')) reasonParts.push('Deja tu propia piedra en Atari (peligro de captura).');
      if (tags.includes('fill_eye')) reasonParts.push('Llena un ojo propio, debilitando la vida de tu grupo.');
      if (tags.includes('first_line')) reasonParts.push('Jugar en la primera línea suele ser demasiado pasivo.');

      let summaryText = reasonParts.length > 0
        ? reasonParts.join(' ')
        : (quality.key === 'best' || quality.key === 'good'
            ? 'Jugada sólida que mantiene el equilibrio posicional.'
            : 'Se perdió iniciativa o valor territorial frente a una opción más activa.');

      if (bestAI && !mv.pass && (bestAI.r !== mv.r || bestAI.c !== mv.c) && scoreDrop > 10) {
        summaryText += ` La IA prefería jugar en ${bestCoordText}.`;
      }

      analyses.push({
        moveNum: i + 1,
        color,
        r: mv.r,
        c: mv.c,
        pass: Boolean(mv.pass),
        coord: coordText,
        bestMove: bestAI ? { r: bestAI.r, c: bestAI.c, coord: bestCoordText, tags: bestAI.tags || [] } : null,
        scoreDrop: Math.round(scoreDrop),
        prevWinrate,
        winrate: newWinrate,
        winrateDelta: newWinrate - prevWinrate,
        quality,
        tags,
        summaryText
      });

      states.push({
        board: sim.cloneBoard(),
        lastMove: sim.lastMove,
        captures: { ...sim.captures },
        turn: sim.turn,
        winrate: newWinrate,
        moveNumbers: { ...moveNumbersMap }
      });
    }

    // Actualizar cabecera y estadísticas globales
    setText('review-title', match.title || 'Partida Analizada');
    setText('review-meta', `${match.blackPlayer || 'Negras'} vs ${match.whitePlayer || 'Blancas'} · ${size}×${size} · Komi ${komi}`);
    setText('review-status-pill', `${analyses.length} jugadas analizadas`);

    const bAcc = blackCount > 0 ? Math.round(blackAccSum / blackCount) : 0;
    const wAcc = whiteCount > 0 ? Math.round(whiteAccSum / whiteCount) : 0;

    const statsEl = document.getElementById('review-summary-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="p-3 rounded-xl bg-washi/80 border border-ink/10">
          <div class="text-inkSoft">Precisión Negras</div>
          <div class="font-serif font-bold text-xl text-ink mt-0.5">${bAcc}%</div>
        </div>
        <div class="p-3 rounded-xl bg-washi/80 border border-ink/10">
          <div class="text-inkSoft">Precisión Blancas</div>
          <div class="font-serif font-bold text-xl text-ink mt-0.5">${wAcc}%</div>
        </div>
        <div class="p-2.5 rounded-xl bg-bamboo/10 border border-bamboo/20 text-bamboo font-semibold flex justify-between">
          <span>🌟 Óptimas</span><span>${counters.best}</span>
        </div>
        <div class="p-2.5 rounded-xl bg-hanko/10 border border-hanko/20 text-hanko font-semibold flex justify-between">
          <span>❌ Errores</span><span>${counters.mistake + counters.blunder}</span>
        </div>
      `;
    }

    const slider = document.getElementById('review-slider');
    if (slider) {
      slider.max = String(analyses.length);
      slider.value = String(analyses.length);
    }
    setText('review-slider-max', String(analyses.length));

    renderMovesList();
    goToMove(analyses.length > 0 ? 1 : 0);
  }

  function goToMove(stepIdx) {
    if (!states || states.length === 0) return;
    currentStep = Math.max(0, Math.min(states.length - 1, Number(stepIdx) || 0));

    const slider = document.getElementById('review-slider');
    if (slider) slider.value = String(currentStep);
    setText('review-move-counter', `Jugada ${currentStep} / ${analyses.length}`);

    const coachBox = document.getElementById('review-ai-coach-box');
    if (coachBox) coachBox.classList.add('hidden');

    updateCurrentMoveDetail();
    renderWinrateChart();
    highlightActiveMoveInList();
    redraw();
  }

  function step(delta) {
    goToMove(currentStep + delta);
  }

  function goToEnd() {
    goToMove(analyses.length);
  }

  function toggleAutoPlay() {
    if (playTimer) {
      stopAutoPlay();
      return;
    }
    if (analyses.length === 0) return;
    if (currentStep >= analyses.length) currentStep = 0;

    const btn = document.getElementById('review-btn-play');
    if (btn) btn.textContent = '⏸';

    playTimer = setInterval(() => {
      if (currentStep < analyses.length) {
        goToMove(currentStep + 1);
      } else {
        stopAutoPlay();
      }
    }, 900);
  }

  function stopAutoPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    const btn = document.getElementById('review-btn-play');
    if (btn) btn.textContent = '▶';
  }

  function jumpToKey(kind) {
    if (analyses.length === 0) return;
    const predicate = kind === 'best'
      ? (a) => a.quality.key === 'best'
      : (a) => a.quality.key === 'mistake' || a.quality.key === 'blunder';

    let found = analyses.find(a => a.moveNum > currentStep && predicate(a));
    if (!found) found = analyses.find(predicate);
    if (found) {
      goToMove(found.moveNum);
    } else {
      showToast(kind === 'best' ? 'No se encontraron jugadas óptimas.' : '¡Genial! No hay errores graves detectados.', 'info');
    }
  }

  function setListFilter(f) {
    listFilter = f;
    document.querySelectorAll('.review-filter-btn').forEach(btn => {
      const active = btn.getAttribute('data-rfilter') === f;
      btn.className = active
        ? 'review-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-ink text-washi transition'
        : 'review-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-washiDark text-inkSoft hover:text-ink transition';
    });
    renderMovesList();
  }

  function renderMovesList() {
    const listEl = document.getElementById('review-moves-list');
    if (!listEl) return;

    if (analyses.length === 0) {
      listEl.innerHTML = '<p class="text-xs text-inkSoft text-center py-6">No hay movimientos cargados todavía.</p>';
      return;
    }

    const filtered = analyses.filter(a => {
      if (listFilter === 'best') return a.quality.key === 'best';
      if (listFilter === 'mistakes') return a.quality.key === 'mistake' || a.quality.key === 'blunder' || a.quality.key === 'inaccuracy';
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="text-xs text-inkSoft text-center py-6">No hay jugadas en esta categoría.</p>';
      return;
    }

    listEl.innerHTML = filtered.map(a => {
      const active = a.moveNum === currentStep;
      const colorDot = a.color === 1
        ? '<span class="w-3 h-3 rounded-full bg-ink inline-block flex-shrink-0"></span>'
        : '<span class="w-3 h-3 rounded-full bg-white border border-ink/30 inline-block flex-shrink-0"></span>';
      return `
        <button id="rev-item-${a.moveNum}" onclick="ReviewModule.goToMove(${a.moveNum})"
          class="w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition ${active ? 'bg-kaya/20 border-ink font-semibold' : 'bg-washi/60 border-ink/10 hover:bg-washi'}">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[11px] text-inkSoft w-6">#${a.moveNum}</span>
            ${colorDot}
            <span class="font-mono font-bold text-ink">${a.coord}</span>
            <span class="truncate text-inkSoft">${a.quality.icon} ${a.quality.label}</span>
          </div>
          <span class="text-[11px] font-semibold text-inkSoft flex-shrink-0">${a.winrate}% N</span>
        </button>
      `;
    }).join('');
  }

  function highlightActiveMoveInList() {
    renderMovesList();
    const activeBtn = document.getElementById(`rev-item-${currentStep}`);
    if (activeBtn && activeBtn.scrollIntoView) {
      activeBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function updateCurrentMoveDetail() {
    const badgeEl = document.getElementById('review-move-badge');
    const detailEl = document.getElementById('review-current-detail');
    const winLabel = document.getElementById('review-winrate-label');

    const st = states[currentStep];
    if (st && winLabel) {
      winLabel.textContent = `${st.winrate}% Negras · ${100 - st.winrate}% Blancas`;
    }

    if (currentStep === 0 || !analyses[currentStep - 1]) {
      if (badgeEl) {
        badgeEl.textContent = 'Posición Inicial';
        badgeEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-washiDark text-inkSoft';
      }
      if (detailEl) {
        detailEl.innerHTML = 'Tablero inicial listo. Pulsa <strong>▶</strong> o usa las flechas del teclado para inspeccionar jugada por jugada.';
      }
      return;
    }

    const a = analyses[currentStep - 1];
    const playerLabel = a.color === 1 ? 'Negras' : 'Blancas';
    const deltaSign = a.winrateDelta >= 0 ? `+${a.winrateDelta}%` : `${a.winrateDelta}%`;

    if (badgeEl) {
      badgeEl.textContent = `${a.quality.icon} ${a.quality.label}`;
      badgeEl.className = `text-[11px] font-bold px-2.5 py-0.5 rounded-full ${a.quality.badgeClass}`;
    }

    if (detailEl) {
      detailEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-ink/10">
          <span class="font-bold text-ink">Jugada #${a.moveNum} · ${playerLabel} en <span class="font-mono">${a.coord}</span></span>
          <span class="text-[11px] text-inkSoft">Cambio ventaja Negras: <strong>${deltaSign}</strong></span>
        </div>
        <p class="text-ink">${a.summaryText}</p>
        ${a.bestMove && !a.pass && (a.bestMove.r !== a.r || a.bestMove.c !== a.c) ? `
          <div class="mt-2 pt-2 border-t border-ink/10 flex items-center justify-between text-[11px]">
            <span class="text-bamboo font-semibold">Mejor alternativa IA: <span class="font-mono">${a.bestMove.coord}</span></span>
            <span class="text-inkSoft">Diferencia táctica: -${a.scoreDrop} pts</span>
          </div>
        ` : ''}
      `;
    }
  }

  // Explicación didáctica profunda generada por el motor Sensei IA local
  function askSenseiCoach() {
    if (currentStep === 0 || !analyses[currentStep - 1]) {
      showToast('Avanza al menos a la jugada #1 para pedir un consejo al Sensei.', 'info');
      return;
    }
    const a = analyses[currentStep - 1];
    const playerLabel = a.color === 1 ? 'Negras' : 'Blancas';
    const box = document.getElementById('review-ai-coach-box');
    const content = document.getElementById('review-ai-coach-content');

    const lines = [];
    lines.push(`En la jugada #${a.moveNum}, ${playerLabel} jugó en ${a.coord} (${a.quality.label}).`);

    if (a.quality.key === 'best' || a.quality.key === 'good') {
      lines.push('• Por qué funciona bien: mantiene la iniciativa (sente) y aprovecha la forma natural de tus piedras sin ceder libertades innecesarias.');
    } else {
      lines.push('• Qué ocurrió aquí: esta jugada pierde eficiencia frente a las prioridades urgentes del tablero.');
      if (a.bestMove) {
        lines.push(`• Alternativa recomendada (${a.bestMove.coord}): responde de forma más directa a las libertades y al territorio en disputa (marca verde "IA" en el tablero).`);
      }
    }

    // Concepto didáctico según etiquetas tácticas
    if (a.tags.includes('fill_eye')) {
      lines.push('• Concepto clave (Ojos): nunca llenes tus propios ojos salvo emergencia absoluta; dos ojos son lo que garantiza la vida de tu grupo.');
    } else if (a.tags.includes('self_atari')) {
      lines.push('• Concepto clave (Libertades): antes de apoyar una piedra en contacto, cuenta siempre con cuántas libertades quedará tu grupo tras el movimiento.');
    } else if (a.tags.some(t => t.startsWith('save_atari:'))) {
      lines.push('• Concepto clave (Atari): defender un grupo valioso en Atari es prioridad táctica; solo abandónalo si una captura mayor en otro sector compensa la pérdida.');
    } else if (a.tags.includes('connect')) {
      lines.push('• Concepto clave (Conexión): mantener tus grupos conectados reduce los puntos de corte del rival y simplifica la defensa.');
    } else if (a.tags.includes('first_line')) {
      lines.push('• Concepto clave (Líneas 3ª y 4ª): en apertura y medio juego, prioriza la 3ª línea (territorio) y la 4ª línea (influencia) en lugar del borde.');
    } else {
      lines.push('• Consejo práctico: en cada turno pregúntate primero si algún grupo está en Atari, luego si puedes cortar o conectar, y finalmente busca el área abierta más grande.');
    }

    if (content) content.textContent = lines.join('\n');
    if (box) box.classList.remove('hidden');
  }

  // Gráfica SVG interactiva de ventaja (Winrate)
  function renderWinrateChart() {
    const container = document.getElementById('review-chart-container');
    if (!container) return;

    if (states.length <= 1) {
      container.innerHTML = '<div class="w-full h-full flex items-center justify-center text-xs text-inkSoft">Carga una partida para ver la curva de evaluación</div>';
      return;
    }

    const W = 560;
    const H = 120;
    const padX = 14;
    const padY = 12;
    const usableW = W - padX * 2;
    const usableH = H - padY * 2;
    const n = states.length - 1;

    const pts = states.map((st, idx) => {
      const x = padX + (idx / Math.max(1, n)) * usableW;
      const y = padY + ((100 - st.winrate) / 100) * usableH;
      return { x, y, idx, winrate: st.winrate };
    });

    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${H - padY} L ${pts[0].x.toFixed(1)} ${H - padY} Z`;
    const curPt = pts[currentStep] || pts[0];

    // Marcadores de errores y mejores jugadas sobre la línea
    const keyDots = analyses.map(a => {
      const p = pts[a.moveNum];
      if (!p) return '';
      if (a.quality.key === 'mistake' || a.quality.key === 'blunder') {
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="#C83E37" class="cursor-pointer" onclick="ReviewModule.goToMove(${a.moveNum})" />`;
      }
      if (a.quality.key === 'best') {
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.8" fill="#3B6E52" class="cursor-pointer" onclick="ReviewModule.goToMove(${a.moveNum})" />`;
      }
      return '';
    }).join('');

    // Áreas clicables invisibles para saltar con precisión a cada jugada
    const hitStep = usableW / Math.max(1, n);
    const hitRects = pts.map(p => `
      <rect x="${(p.x - hitStep / 2).toFixed(1)}" y="0" width="${Math.max(6, hitStep).toFixed(1)}" height="${H}"
        fill="transparent" class="cursor-pointer" onclick="ReviewModule.goToMove(${p.idx})">
        <title>Jugada #${p.idx}: ${p.winrate}% Negras</title>
      </rect>
    `).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="w-full h-full block">
        <line x1="${padX}" y1="${H / 2}" x2="${W - padX}" y2="${H / 2}" stroke="rgba(30,32,34,0.18)" stroke-dasharray="4 4" />
        <path d="${areaD}" fill="rgba(30, 32, 34, 0.09)" />
        <path d="${pathD}" fill="none" stroke="#1E2022" stroke-width="2.2" stroke-linejoin="round" />
        <line x1="${curPt.x.toFixed(1)}" y1="${padY}" x2="${curPt.x.toFixed(1)}" y2="${H - padY}" stroke="#B8833B" stroke-width="1.5" stroke-dasharray="2 2" />
        ${keyDots}
        <circle cx="${curPt.x.toFixed(1)}" cy="${curPt.y.toFixed(1)}" r="5" fill="#1E2022" stroke="#F5F2EB" stroke-width="2" />
        ${hitRects}
      </svg>
    `;
  }

  function redraw() {
    if (!renderer) return;
    const size = currentMatch ? (currentMatch.boardSize || 9) : 9;
    const dummyEngine = new GoEngine(size);

    if (states[currentStep]) {
      dummyEngine.board = states[currentStep].board;
      dummyEngine.lastMove = states[currentStep].lastMove;
    }

    const showBest = document.getElementById('toggle-review-best')?.checked;
    const showNums = document.getElementById('toggle-review-numbers')?.checked;
    const currentAnalysis = currentStep > 0 ? analyses[currentStep - 1] : null;

    renderer.overlay = {
      bestMove: (showBest && currentAnalysis && currentAnalysis.bestMove &&
        (currentAnalysis.pass || currentAnalysis.bestMove.r !== currentAnalysis.r || currentAnalysis.bestMove.c !== currentAnalysis.c))
        ? currentAnalysis.bestMove
        : null,
      qualityColor: currentAnalysis ? currentAnalysis.quality.color : null,
      moveNumbers: (showNums && states[currentStep]) ? states[currentStep].moveNumbers : null
    };

    renderer.resize();
    renderer.draw(dummyEngine);
  }

  function exportCurrentSGF() {
    const match = currentMatch || GameController.getCurrentMatchData();
    if (!match || !match.moves || match.moves.length === 0) {
      showToast('No hay ninguna partida con movimientos para exportar.', 'error');
      return;
    }

    const size = match.boardSize || 9;
    const komi = match.komi || 6.5;
    let sgf = `(;GM[1]FF[4]SZ[${size}]KM[${komi}]PB[${match.blackPlayer || 'Negras'}]PW[${match.whitePlayer || 'Blancas'}]`;
    for (const m of match.moves) {
      const tag = m.color === 1 ? 'B' : 'W';
      if (m.pass || m.r < 0 || m.c < 0) {
        sgf += `;${tag}[]`;
      } else {
        const cChar = String.fromCharCode(97 + m.c);
        const rChar = String.fromCharCode(97 + m.r);
        sgf += `;${tag}[${cChar}${rChar}]`;
      }
    }
    sgf += ')';

    try {
      const blob = new Blob([sgf], { type: 'application/x-go-sgf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kayago_${size}x${size}_${Date.now()}.sgf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Archivo SGF descargado correctamente.', 'success');
    } catch (e) {
      showToast('No se pudo descargar el archivo SGF.', 'error');
    }
  }

  function resize() {
    redraw();
  }

  return {
    init,
    refreshSavedList,
    selectSavedMatch,
    openSavedByIndex,
    loadCurrentActiveGame,
    loadMatchObject,
    loadSampleGame,
    togglePasteBox,
    handleFileUpload,
    importFromText,
    goToMove,
    step,
    goToEnd,
    toggleAutoPlay,
    jumpToKey,
    setListFilter,
    askSenseiCoach,
    redraw,
    exportCurrentSGF,
    resize
  };
})();
