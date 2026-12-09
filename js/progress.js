/*************************************************************************
 * 6. MÓDULO DE PROGRESO, RANGO, INSIGNIAS E HISTORIAL (localStorage)
 *************************************************************************/
const ProgressModule = (() => {
  const STORAGE_KEY = 'kayago_progress_v1';
  const BADGES = [
    { id: 'first_win', icon: '🏆', title: 'Primera Victoria', desc: 'Vence por primera vez a la IA.' },
    { id: 'streak_3', icon: '🔥', title: 'Racha de 3', desc: 'Consigue 3 victorias consecutivas.' },
    { id: 'level_3', icon: '🧠', title: 'Rival Intermedio', desc: 'Alcanza el Nivel 3 de la IA.' },
    { id: 'big_board', icon: '🪵', title: 'Gran Tablero', desc: 'Completa una partida en 13×13 o 19×19.' },
    { id: 'student', icon: '🎯', title: 'Aprendiz del Dojo', desc: 'Supera 3 retos interactivos.' },
    { id: 'master_lessons', icon: '🥋', title: 'Maestro de Retos', desc: 'Completa todos los retos interactivos.' },
    { id: 'rules_scholar', icon: '📖', title: 'Estudiante de las Reglas', desc: 'Comprende las 7 reglas del Go.' }
  ];

  function defaultData() {
    return {
      xp: 0,
      wins: 0,
      losses: 0,
      streak: 0,
      aiLevel: 1,
      autoScale: true,
      boardSize: 9,
      colorPreference: 'black',
      showAtari: false,
      muted: false,
      completedLessons: [],
      readRules: [],
      unlockedBadges: [],
      history: []
    };
  }

  let data = defaultData();

  function sanitizeData(parsed) {
    const validSize = [9, 13, 19].includes(Number(parsed.boardSize)) ? Number(parsed.boardSize) : 9;
    const validColor = ['black', 'random', 'white'].includes(parsed.colorPreference) ? parsed.colorPreference : 'black';
    return {
      ...defaultData(),
      ...parsed,
      xp: Number(parsed.xp) || 0,
      wins: Number(parsed.wins) || 0,
      losses: Number(parsed.losses) || 0,
      streak: Number(parsed.streak) || 0,
      aiLevel: Math.min(5, Math.max(1, Number(parsed.aiLevel) || 1)),
      autoScale: parsed.autoScale !== undefined ? Boolean(parsed.autoScale) : true,
      boardSize: validSize,
      colorPreference: validColor,
      showAtari: Boolean(parsed.showAtari),
      muted: Boolean(parsed.muted),
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      readRules: Array.isArray(parsed.readRules) ? parsed.readRules : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          data = sanitizeData(parsed);
        }
      }
    } catch (e) {
      data = defaultData();
    }
    render();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Ignorar errores de almacenamiento
    }
    render();
  }

  function getRankInfo() {
    const levelsGained = Math.floor(data.xp / 100);
    const kyu = Math.max(1, 25 - levelsGained);
    const nextKyu = Math.max(1, kyu - 1);
    const xpInLevel = data.xp % 100;
    return {
      label: `${kyu} Kyu`,
      nextLabel: kyu === 1 ? '1 Dan' : `${nextKyu} Kyu`,
      xpInLevel
    };
  }

  function unlockBadge(badgeId) {
    if (!data.unlockedBadges.includes(badgeId)) {
      data.unlockedBadges.push(badgeId);
      const found = BADGES.find(b => b.id === badgeId);
      if (found) showToast(`Insignia desbloqueada: ${found.icon} ${found.title}`, 'success');
    }
  }

  function recordMatch({ won, boardSize, aiLevel, margin, reason, moves, blackScore, whiteScore, komi }) {
    const xpEarned = won ? 50 + aiLevel * 15 : 15;
    let scaledUp = false;

    if (won) {
      data.wins++;
      data.streak++;
      unlockBadge('first_win');
      if (data.streak >= 3) unlockBadge('streak_3');
      if (data.autoScale && aiLevel === data.aiLevel && data.aiLevel < 5) {
        data.aiLevel++;
        scaledUp = true;
        if (data.aiLevel >= 3) unlockBadge('level_3');
      }
    } else {
      data.losses++;
      data.streak = 0;
    }

    if (boardSize >= 13) unlockBadge('big_board');
    data.xp += xpEarned;

    const matchId = 'match_' + Date.now();
    data.history.unshift({
      id: matchId,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      won: Boolean(won),
      boardSize: Number(boardSize) || 9,
      aiLevel: Number(aiLevel) || 1,
      margin: Number(margin) || 0,
      blackScore: Number(blackScore) || 0,
      whiteScore: Number(whiteScore) || 0,
      komi: Number(komi) || 6.5,
      reason: reason || 'scoring',
      moves: Array.isArray(moves) ? moves.map(m => ({ color: m.color, r: m.r, c: m.c, pass: Boolean(m.pass) })) : []
    });
    if (data.history.length > 15) data.history.pop();

    save();
    if (window.ReviewModule && window.ReviewModule.refreshSavedList) {
      window.ReviewModule.refreshSavedList();
    }
    return { xpEarned, scaledUp, newAiLevel: data.aiLevel, matchId };
  }

  function markLessonCompleted(lessonId, totalLessons) {
    if (!data.completedLessons.includes(lessonId)) {
      data.completedLessons.push(lessonId);
      data.xp += 35;
      if (data.completedLessons.length >= 3) unlockBadge('student');
      if (data.completedLessons.length >= totalLessons) unlockBadge('master_lessons');
      save();
      return true;
    }
    return false;
  }

  function toggleRuleRead(ruleId, totalRules) {
    const idx = data.readRules.indexOf(ruleId);
    let added = false;
    if (idx === -1) {
      data.readRules.push(ruleId);
      data.xp += 15;
      added = true;
      if (data.readRules.length >= totalRules) unlockBadge('rules_scholar');
    } else {
      data.readRules.splice(idx, 1);
    }
    save();
    return added;
  }

  function setAutoScale(val) {
    data.autoScale = Boolean(val);
    save();
  }

  function setAILevel(lvl) {
    data.aiLevel = Math.min(5, Math.max(1, Number(lvl) || 1));
    save();
  }

  function requestReset() {
    const ctrl = document.getElementById('reset-controls');
    const box = document.getElementById('reset-confirm-box');
    if (ctrl) ctrl.classList.add('hidden');
    if (box) box.classList.remove('hidden');
  }

  function cancelReset() {
    const ctrl = document.getElementById('reset-controls');
    const box = document.getElementById('reset-confirm-box');
    if (ctrl) ctrl.classList.remove('hidden');
    if (box) box.classList.add('hidden');
  }

  function resetConfirm() {
    data = defaultData();
    save();
    cancelReset();
    if (window.GameController) GameController.syncFromProgress();
    if (window.LessonsModule) LessonsModule.renderList();
    if (window.RulesModule) RulesModule.renderAll();
    if (window.ReviewModule) ReviewModule.refreshSavedList();
    showToast('Progreso reiniciado correctamente.', 'info');
  }

  function getData() {
    return data;
  }

  function render() {
    const rank = getRankInfo();
    setText('header-rank', rank.label);
    setText('header-xp', `${data.xp} XP`);
    setText('prog-rank', rank.label);
    setText('prog-xp', `${data.xp} XP`);
    setText('prog-next-rank', `${100 - rank.xpInLevel} XP para ${rank.nextLabel}`);

    const xpBar = document.getElementById('prog-xp-bar');
    if (xpBar) xpBar.style.width = `${rank.xpInLevel}%`;

    setText('prog-wins', String(data.wins));
    setText('prog-losses', String(data.losses));
    setText('prog-streak', String(data.streak));
    setText('prog-ai-level', `Nivel ${data.aiLevel}`);
    const totalLessons = (typeof LessonsModule !== 'undefined' && LessonsModule.getTotalCount)
      ? LessonsModule.getTotalCount()
      : 14;
    setText('prog-lessons-count', `${data.completedLessons.length} / ${totalLessons}`);
    setText('prog-rules-count', `${data.readRules.length} / 7`);

    const badgesGrid = document.getElementById('badges-grid');
    if (badgesGrid) {
      badgesGrid.innerHTML = BADGES.map(b => {
        const unlocked = data.unlockedBadges.includes(b.id);
        return `
          <div class="p-3.5 rounded-xl border ${unlocked ? 'bg-kaya/15 border-kaya/40' : 'bg-washi/60 border-ink/10 opacity-60'} flex items-start gap-3">
            <div class="text-2xl select-none">${b.icon}</div>
            <div>
              <div class="text-xs font-bold text-ink">${b.title}</div>
              <p class="text-[11px] text-inkSoft mt-0.5">${b.desc}</p>
            </div>
          </div>
        `;
      }).join('');
    }

    const histEl = document.getElementById('match-history-list');
    if (histEl) {
      if (!data.history || data.history.length === 0) {
        histEl.innerHTML = '<p class="text-xs text-inkSoft text-center py-4">Aún no has completado ninguna partida. ¡Desafía a la IA para empezar!</p>';
      } else {
        histEl.innerHTML = data.history.map((h, idx) => {
          const safeMargin = Number(h.margin) || 0;
          const detail = h.reason === 'resign'
            ? 'Rendición'
            : `${safeMargin.toFixed(1)} pts`;
          const hasMoves = Array.isArray(h.moves) && h.moves.length > 0;
          return `
            <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-washi/70 border border-ink/10 text-xs">
              <div class="flex items-center gap-2.5">
                <span class="px-2 py-0.5 rounded-md font-bold ${h.won ? 'bg-bamboo/15 text-bamboo' : 'bg-hanko/15 text-hanko'}">
                  ${h.won ? 'Victoria' : 'Derrota'}
                </span>
                <span class="font-semibold text-ink">${h.boardSize}×${h.boardSize} · IA Nv.${h.aiLevel}</span>
                <span class="text-inkSoft">(${detail})</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-inkSoft text-[11px]">${h.date || ''}</span>
                ${hasMoves ? `
                  <button onclick="ReviewModule.openSavedByIndex(${idx})"
                    class="px-2.5 py-1 rounded-lg bg-ink hover:bg-ink/90 text-washi text-[11px] font-semibold transition">
                    Revisar IA →
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('');
      }
    }
  }

  function setPreferences(partial) {
    if (!partial || typeof partial !== 'object') return;
    if ([9, 13, 19].includes(Number(partial.boardSize))) {
      data.boardSize = Number(partial.boardSize);
    }
    if (['black', 'random', 'white'].includes(partial.colorPreference)) {
      data.colorPreference = partial.colorPreference;
    }
    if (partial.showAtari !== undefined) {
      data.showAtari = Boolean(partial.showAtari);
    }
    if (partial.muted !== undefined) {
      data.muted = Boolean(partial.muted);
    }
    save();
  }

  function exportProgress() {
    try {
      const payload = JSON.stringify(data, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kayago-progreso-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Progreso exportado correctamente.', 'success');
    } catch (e) {
      showToast('No se pudo exportar el progreso.', 'error');
    }
  }

  function importProgressFromFile(event) {
    const file = event && event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
        data = sanitizeData(parsed);
        save();
        if (typeof GameController !== 'undefined' && GameController.syncFromProgress) {
          GameController.syncFromProgress();
        }
        if (typeof LessonsModule !== 'undefined' && LessonsModule.renderList) {
          LessonsModule.renderList();
        }
        if (typeof RulesModule !== 'undefined' && RulesModule.renderAll) {
          RulesModule.renderAll();
        }
        showToast('Progreso y preferencias restaurados.', 'success');
      } catch (e) {
        showToast('El archivo JSON no es válido.', 'error');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  return {
    load,
    save,
    getData,
    recordMatch,
    markLessonCompleted,
    toggleRuleRead,
    setAutoScale,
    setAILevel,
    setPreferences,
    exportProgress,
    importProgressFromFile,
    requestReset,
    cancelReset,
    resetConfirm,
    render
  };
})();
