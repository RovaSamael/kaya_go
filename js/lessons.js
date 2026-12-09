/*************************************************************************
 * 8. MÓDULO DE LECCIONES INTERACTIVAS (Retos + Modo Creador JSON)
 *************************************************************************/
const LessonsModule = (() => {
  const LESSONS = [
    {
      id: 'lesson_capture',
      level: 'Básico',
      title: 'Libertades y Captura',
      theory: 'Una piedra blanca está rodeada por tres lados y solo le queda una libertad (está en Atari). Ocupa su última libertad para capturarla.',
      goal: 'Juega con Negras para capturar la piedra blanca central.',
      size: 7,
      setup: [
        [2, 3, 1], [3, 2, 1], [3, 4, 1],
        [3, 3, 2]
      ],
      solutions: [[4, 3]],
      hint: [4, 3],
      successMsg: '¡Excelente! Has quitado la última libertad del grupo rival y lo has capturado.'
    },
    {
      id: 'lesson_escape',
      level: 'Básico',
      title: 'Escapar del Atari',
      theory: 'Tu piedra negra está en peligro inmediato (solo tiene 1 libertad). Al extenderte hacia una intersección vacía, aumentas tus libertades.',
      goal: 'Salva tu piedra negra extendiéndola para ganar nuevas libertades.',
      size: 7,
      setup: [
        [3, 3, 1],
        [2, 3, 2], [3, 2, 2], [3, 4, 2]
      ],
      solutions: [[4, 3]],
      hint: [4, 3],
      successMsg: '¡Bien salvada! Al extenderte has pasado de 1 libertad a 3 libertades.'
    },
    {
      id: 'lesson_two_eyes',
      level: 'Táctico',
      title: 'Vida y Muerte: Dos Ojos',
      theory: 'Un grupo necesita dos ojos separados para vivir permanentemente. Encuentra el punto vital que divide tu espacio interior en dos ojos independientes.',
      goal: 'Coloca la piedra negra que garantiza dos ojos para tu grupo en la esquina.',
      size: 7,
      setup: [
        [0, 1, 1], [1, 0, 1], [1, 1, 1], [1, 2, 1], [1, 3, 1], [0, 4, 1], [1, 4, 1],
        [2, 0, 2], [2, 1, 2], [2, 2, 2], [2, 3, 2], [2, 4, 2], [1, 5, 2], [0, 5, 2]
      ],
      solutions: [[0, 2], [0, 3]],
      hint: [0, 2],
      successMsg: '¡Grupo vivo! Con dos ojos separados, Blancas nunca podrán capturarte.'
    },
    {
      id: 'lesson_double_atari',
      level: 'Táctico',
      title: 'Doble Atari',
      theory: 'El Doble Atari es un tesuji clásico que amenaza dos piedras rivales simultáneamente. Tu oponente solo podrá salvar una de ellas.',
      goal: 'Encuentra la jugada de Negras que pone en Atari a dos piedras blancas a la vez.',
      size: 7,
      setup: [
        [2, 3, 2], [3, 2, 2],
        [1, 3, 1], [2, 4, 1], [3, 1, 1], [4, 2, 1], [2, 2, 1]
      ],
      solutions: [[3, 3]],
      hint: [3, 3],
      successMsg: '¡Magnífico Tesuji! Ambas piedras blancas quedan en Atari y al menos una caerá.'
    },
    {
      id: 'lesson_net',
      level: 'Estrategia',
      title: 'Captura en Red (Geta)',
      theory: 'A veces no hace falta dar Atari directo: rodear a distancia con una "Red" (Geta) impide que la piedra enemiga escape por cualquier dirección.',
      goal: 'Atrapa la piedra blanca central con una jugada en red.',
      size: 7,
      setup: [
        [3, 3, 2],
        [2, 3, 1], [3, 2, 1], [4, 4, 1]
      ],
      solutions: [[3, 4], [2, 4]],
      hint: [2, 4],
      successMsg: '¡Gran visión estratégica! La piedra blanca queda encerrada sin salida.'
    }
  ];

  let currentFilter = 'all';
  let currentLesson = LESSONS[0];
  let engine = new GoEngine(7);
  let renderer = null;
  let solvedCurrent = false;

  function init() {
    renderer = new GobanRenderer('lesson-goban');
    const canvas = document.getElementById('lesson-goban');
    if (canvas) {
      canvas.addEventListener('mousemove', (e) => {
        if (solvedCurrent) return;
        renderer.hoverPos = renderer.getBoardCoordsFromEvent(e);
        renderer.draw(engine);
      });
      canvas.addEventListener('mouseleave', () => {
        renderer.hoverPos = null;
        renderer.draw(engine);
      });
      canvas.addEventListener('click', (e) => {
        if (solvedCurrent) return;
        const pos = renderer.getBoardCoordsFromEvent(e);
        if (pos) handleAttempt(pos.r, pos.c);
      });
    }

    // Plantilla inicial del Modo Creador
    const creatorInput = document.getElementById('creator-json-input');
    if (creatorInput) {
      creatorInput.value = JSON.stringify({
        id: 'custom_' + Date.now(),
        level: 'Personalizado',
        title: 'Mi Reto de Captura',
        theory: 'Coloca una piedra negra para capturar la piedra blanca en la esquina.',
        goal: 'Captura la piedra blanca en A7.',
        size: 7,
        setup: [[0, 0, 2], [0, 1, 1]],
        solutions: [[1, 0]],
        hint: [1, 0],
        successMsg: '¡Reto personalizado superado!'
      }, null, 2);
    }

    renderList();
    loadLesson(LESSONS[0]);
  }

  function switchSubTab(tab) {
    const tabs = ['rules', 'challenges', 'creator'];
    tabs.forEach(t => {
      const view = document.getElementById(`subview-${t}`);
      const btn = document.getElementById(`subtab-${t}`);
      if (view) view.classList.toggle('hidden', t !== tab);
      if (btn) {
        if (t === tab) {
          btn.className = 'subtab-btn px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all bg-ink text-washi shadow-sm';
        } else {
          btn.className = 'subtab-btn px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all text-inkSoft hover:text-ink';
        }
      }
    });
    if (tab === 'challenges') {
      setTimeout(() => resize(), 40);
    } else if (tab === 'rules') {
      RulesModule.renderAll();
    }
  }

  function filter(cat) {
    currentFilter = cat;
    document.querySelectorAll('.lesson-filter-btn').forEach(btn => {
      const active = btn.getAttribute('data-filter') === cat;
      btn.className = active
        ? 'lesson-filter-btn px-4 py-1.5 rounded-xl text-xs font-semibold bg-ink text-washi transition'
        : 'lesson-filter-btn px-4 py-1.5 rounded-xl text-xs font-semibold bg-white border border-ink/10 text-inkSoft hover:text-ink transition';
    });
    renderList();
  }

  function renderList() {
    const completed = ProgressModule.getData().completedLessons || [];
    const pct = Math.round((completed.length / LESSONS.length) * 100);
    setText('lessons-progress-text', `${completed.length} / ${LESSONS.length} completados`);
    const bar = document.getElementById('lessons-progress-bar');
    if (bar) bar.style.width = `${pct}%`;

    const listEl = document.getElementById('lessons-list');
    if (!listEl) return;

    const filtered = currentFilter === 'all'
      ? LESSONS
      : LESSONS.filter(l => l.level === currentFilter);

    listEl.innerHTML = filtered.map(l => {
      const isDone = completed.includes(l.id);
      const isActive = currentLesson && currentLesson.id === l.id;
      return `
        <button onclick="LessonsModule.selectById('${l.id}')"
          class="w-full text-left p-4 rounded-2xl border transition ${isActive ? 'bg-white border-ink shadow-md' : 'bg-white/75 border-ink/10 hover:bg-white'}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-kaya/20 text-kayaDark">${l.level}</span>
            <span class="text-xs font-semibold ${isDone ? 'text-bamboo' : 'text-inkSoft'}">${isDone ? '✓ Completado' : 'Pendiente'}</span>
          </div>
          <div class="font-serif font-bold text-base text-ink">${l.title}</div>
          <p class="text-xs text-inkSoft mt-1 line-clamp-2">${l.goal}</p>
        </button>
      `;
    }).join('');
  }

  function selectById(id) {
    const found = LESSONS.find(l => l.id === id);
    if (found) {
      loadLesson(found);
      renderList();
    }
  }

  function loadLesson(lesson) {
    currentLesson = lesson;
    solvedCurrent = false;
    engine = new GoEngine(lesson.size || 7);
    for (const [r, c, color] of (lesson.setup || [])) {
      if (engine.inBounds(r, c)) engine.board[r][c] = color;
    }
    engine.turn = 1;

    setText('active-lesson-badge', lesson.level || 'Reto');
    setText('active-lesson-title', lesson.title || 'Reto');
    setText('active-lesson-theory', lesson.theory || '');
    setText('active-lesson-goal', lesson.goal || '');

    const completed = (ProgressModule.getData().completedLessons || []).includes(lesson.id);
    const statusEl = document.getElementById('active-lesson-status');
    if (statusEl) {
      statusEl.textContent = completed ? '✓ Completado' : 'Pendiente';
      statusEl.className = completed
        ? 'text-xs font-semibold px-2.5 py-1 rounded-lg bg-bamboo/15 text-bamboo'
        : 'text-xs font-semibold px-2.5 py-1 rounded-lg bg-washiDark text-inkSoft';
    }

    const fb = document.getElementById('lesson-feedback');
    if (fb) fb.classList.add('hidden');
    const btnNext = document.getElementById('btn-next-lesson');
    if (btnNext) btnNext.classList.add('hidden');

    if (renderer) {
      renderer.hintPos = null;
      renderer.hoverPos = null;
      renderer.resize();
      renderer.draw(engine);
    }
  }

  function handleAttempt(r, c) {
    const res = engine.play(r, c, 1);
    if (!res.valid) {
      showToast('Movimiento ilegal en esa intersección.', 'error');
      return;
    }

    if (res.capturedCount > 0) SoundEngine.playCapture();
    else SoundEngine.playStone();

    renderer.hintPos = null;
    renderer.draw(engine);

    const isCorrect = (currentLesson.solutions || []).some(([sr, sc]) => sr === r && sc === c);
    const fb = document.getElementById('lesson-feedback');

    if (isCorrect) {
      solvedCurrent = true;
      if (fb) {
        fb.className = 'mt-4 rounded-xl p-3.5 text-sm font-medium bg-bamboo/15 border border-bamboo/30 text-bamboo';
        fb.textContent = `✓ ${currentLesson.successMsg || '¡Correcto!'}`;
        fb.classList.remove('hidden');
      }
      const btnNext = document.getElementById('btn-next-lesson');
      if (btnNext) btnNext.classList.remove('hidden');

      const isOfficial = LESSONS.some(l => l.id === currentLesson.id);
      if (isOfficial) {
        const firstTime = ProgressModule.markLessonCompleted(currentLesson.id, LESSONS.length);
        if (firstTime) showToast('¡Reto superado! +35 XP', 'success');
        renderList();
      }
    } else {
      if (fb) {
        fb.className = 'mt-4 rounded-xl p-3.5 text-sm font-medium bg-hanko/15 border border-hanko/30 text-hanko';
        fb.textContent = '✗ Esa jugada no cumple el objetivo. Inténtalo de nuevo o usa la pista.';
        fb.classList.remove('hidden');
      }
      setTimeout(() => {
        if (!solvedCurrent) {
          engine.undo();
          renderer.draw(engine);
        }
      }, 750);
    }
  }

  function showHint() {
    if (!currentLesson || !currentLesson.hint || !renderer) return;
    renderer.hintPos = { r: currentLesson.hint[0], c: currentLesson.hint[1] };
    renderer.draw(engine);
    showToast('Pista marcada en verde sobre el tablero.', 'info');
  }

  function resetCurrent() {
    if (currentLesson) loadLesson(currentLesson);
  }

  function nextLesson() {
    const idx = LESSONS.findIndex(l => l.id === currentLesson.id);
    const next = LESSONS[(idx + 1) % LESSONS.length];
    loadLesson(next);
    renderList();
  }

  function loadCustomJSON() {
    try {
      const raw = document.getElementById('creator-json-input').value;
      const parsed = JSON.parse(raw);
      if (!parsed.title || !Array.isArray(parsed.solutions) || parsed.solutions.length === 0) {
        showToast('El JSON necesita al menos "title" y "solutions".', 'error');
        return;
      }
      switchSubTab('challenges');
      loadLesson(parsed);
      showToast('Reto personalizado cargado en el tablero.', 'success');
    } catch (e) {
      showToast('Error de formato JSON. Revisa comillas y llaves.', 'error');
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
    switchSubTab,
    filter,
    renderList,
    selectById,
    showHint,
    resetCurrent,
    nextLesson,
    loadCustomJSON,
    resize
  };
})();
