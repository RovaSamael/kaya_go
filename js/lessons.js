/*************************************************************************
 * 8. MÓDULO DE LECCIONES INTERACTIVAS (Retos + Modo Creador JSON)
 *************************************************************************/
const LessonsModule = (() => {
  const LESSONS = [
    // --- CAPÍTULO 1: EL PROCEDIMIENTO DEL GO ---
    {
      id: 'lesson_capture',
      level: 'Cap. 1',
      chapterLabel: '1. Procedimiento',
      title: 'Libertades y Captura',
      theory: 'Según el Cap. 1 de "The Way to Go", cada punto vacío adyacente en línea recta a una piedra es una libertad. Cuando ocupas todas las libertades de una unidad rival, la capturas.',
      goal: 'Juega con Negras para ocupar la última libertad de la piedra blanca central y capturarla.',
      size: 7,
      setup: [
        [2, 3, 1], [3, 2, 1], [3, 4, 1],
        [3, 3, 2]
      ],
      solutions: [[4, 3]],
      hint: [4, 3],
      successMsg: '¡Excelente! Has quitado la última libertad de la piedra blanca y la has capturado como prisionera.'
    },
    {
      id: 'lesson_capture_chain',
      level: 'Cap. 1',
      chapterLabel: '1. Procedimiento',
      title: 'Capturar una Unidad Conectada',
      theory: 'Las piedras del mismo color conectadas en línea recta forman una unidad inseparable y comparten sus libertades. Si pierden su última libertad, caen todas juntas.',
      goal: 'Encuentra la única libertad que le queda al grupo de tres piedras blancas para capturarlo entero.',
      size: 7,
      setup: [
        [3, 2, 2], [3, 3, 2], [3, 4, 2],
        [2, 2, 1], [2, 3, 1], [2, 4, 1],
        [3, 1, 1], [3, 5, 1],
        [4, 2, 1], [4, 4, 1]
      ],
      solutions: [[4, 3]],
      hint: [4, 3],
      successMsg: '¡Bien hecho! Al ocupar la última libertad compartida, las tres piedras blancas son capturadas.'
    },
    {
      id: 'lesson_edge_capture',
      level: 'Cap. 1',
      chapterLabel: '1. Procedimiento',
      title: 'Bordes y Esquinas',
      theory: 'Una piedra en el centro tiene 4 libertades, en el borde tiene 3 y en la esquina solo 2. Por eso es más fácil rodear y capturar piedras en los bordes y esquinas.',
      goal: 'Aprovecha que la piedra blanca está en la esquina para capturarla en una jugada.',
      size: 7,
      setup: [
        [0, 0, 2],
        [0, 1, 1]
      ],
      solutions: [[1, 0]],
      hint: [1, 0],
      successMsg: '¡Exacto! En la esquina solo tenía dos libertades y has cerrado la última.'
    },
    {
      id: 'lesson_escape',
      level: 'Cap. 1',
      chapterLabel: '1. Procedimiento',
      title: 'Extender para Escapar del Atari',
      theory: 'Cuando una unidad tiene una sola libertad está en Atari. Una forma directa de ganar libertades y evitar la captura es extenderse hacia una intersección vacía.',
      goal: 'Salva tu piedra negra en Atari extendiéndola para ganar nuevas libertades.',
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
      id: 'lesson_connect',
      level: 'Cap. 1',
      chapterLabel: '1. Procedimiento',
      title: 'Formar Conexiones',
      theory: 'Otra forma de salvar una piedra en Atari es conectarla con otra unidad amiga adyacente: al unirse, suman y comparten todas sus libertades.',
      goal: 'Conecta tu piedra negra amenazada con tu grupo de la derecha para salvarla.',
      size: 7,
      setup: [
        [3, 2, 1], [3, 4, 1], [2, 4, 1],
        [2, 2, 2], [3, 1, 2], [4, 2, 2]
      ],
      solutions: [[3, 3]],
      hint: [3, 3],
      successMsg: '¡Conexión sólida! Ahora todas tus piedras forman una única unidad con muchas libertades.'
    },
    {
      id: 'lesson_capture_to_save',
      level: 'Cap. 1',
      chapterLabel: '1. Procedimiento',
      title: 'Capturar para Escapar',
      theory: 'Como muestra el Diagrama 29 de la guía, si tu piedra está en Atari pero una piedra rival que la rodea también tiene una sola libertad, capturar primero abre nuevas libertades para ti.',
      goal: 'Tu piedra en C5 está en Atari. Captura la piedra blanca de arriba para salvarla.',
      size: 7,
      setup: [
        [2, 2, 1], [1, 1, 1], [1, 3, 1],
        [1, 2, 2], [2, 1, 2], [2, 3, 2]
      ],
      solutions: [[0, 2]],
      hint: [0, 2],
      successMsg: '¡Gran respuesta! Al capturar la piedra blanca, tu piedra en C5 recupera libertades.'
    },

    // --- CAPÍTULO 2: ATRAPADO O SEGURO ---
    {
      id: 'lesson_two_eyes',
      level: 'Cap. 2',
      chapterLabel: '2. Atrapado o Seguro',
      title: 'Vida y Muerte: Dos Ojos',
      theory: 'Según el Cap. 2 ("Trapped or Safe"), un grupo necesita al menos dos ojos separados para vivir para siempre: el rival no puede jugar dentro de ninguno sin cometer suicidio.',
      goal: 'Coloca la piedra negra en el punto vital que divide tu espacio en dos ojos independientes.',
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
      id: 'lesson_vital_point',
      level: 'Cap. 2',
      chapterLabel: '2. Atrapado o Seguro',
      title: 'Destruir el Punto Vital',
      theory: 'En el Cap. 2 se explica que si un grupo encierra un espacio pequeño de 3 puntos, quien juegue en el punto central decide la vida o muerte: si lo ocupas tú, el rival no podrá formar dos ojos.',
      goal: 'Juega en el punto vital del grupo blanco en la esquina para impedirle hacer dos ojos.',
      size: 7,
      setup: [
        [1, 0, 2], [1, 1, 2], [1, 2, 2], [1, 3, 2], [0, 3, 2],
        [2, 0, 1], [2, 1, 1], [2, 2, 1], [2, 3, 1], [1, 4, 1], [0, 4, 1]
      ],
      solutions: [[0, 1]],
      hint: [0, 1],
      successMsg: '¡Punto vital ocupado! El grupo blanco queda reducido a un solo ojo y está atrapado.'
    },
    {
      id: 'lesson_double_atari',
      level: 'Cap. 2',
      chapterLabel: '2. Atrapado o Seguro',
      title: 'Doble Atari',
      theory: 'El Doble Atari es un tesuji clásico que amenaza dos unidades rivales simultáneamente. Tu oponente solo podrá salvar una de ellas en su turno.',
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

    // --- CAPÍTULO 3: FINALIZAR LA PARTIDA ---
    {
      id: 'lesson_close_wall',
      level: 'Cap. 3',
      chapterLabel: '3. Fin de Partida',
      title: 'Cerrar la Frontera',
      theory: 'El Cap. 3 ("Ending the Game") recuerda que no se debe pasar mientras queden muros incompletos. Si hay una brecha en tu frontera, el rival puede invadir tu territorio.',
      goal: 'Cierra la brecha en tu muro derecho para asegurar tu territorio antes del final de la partida.',
      size: 7,
      setup: [
        [0, 4, 1], [1, 4, 1], [2, 4, 1], [4, 4, 1], [5, 4, 1], [6, 4, 1],
        [0, 3, 2], [1, 3, 2], [2, 3, 2], [3, 3, 2], [4, 3, 2], [5, 3, 2], [6, 3, 2]
      ],
      solutions: [[3, 4]],
      hint: [3, 4],
      successMsg: '¡Frontera sellada! Ahora tu territorio derecho está completamente rodeado y seguro.'
    },
    {
      id: 'lesson_fill_dame',
      level: 'Cap. 3',
      chapterLabel: '3. Fin de Partida',
      title: 'Rellenar los Dame (Puntos Neutrales)',
      theory: 'Según el Cap. 3, los "dame" son intersecciones vacías entre muros rivales que ninguno de los dos bandos puede rodear. Los jugadores los rellenan antes de pasar para finalizar la partida.',
      goal: 'Ocupa el único punto neutral (dame) que queda entre las fronteras de Negras y Blancas.',
      size: 7,
      setup: [
        [0, 4, 1], [1, 4, 1], [2, 4, 1], [3, 4, 1], [4, 4, 1], [5, 4, 1], [6, 4, 1],
        [0, 2, 2], [1, 2, 2], [2, 2, 2], [3, 2, 2], [4, 2, 2], [5, 2, 2], [6, 2, 2],
        [0, 3, 1], [1, 3, 1], [2, 3, 2], [4, 3, 2], [5, 3, 1], [6, 3, 1]
      ],
      solutions: [[3, 3]],
      hint: [3, 3],
      successMsg: '¡Dame cubierto! Con todos los puntos neutrales ocupados, ambos jugadores ya pueden pasar.'
    },
    {
      id: 'lesson_loose_ends_dia1',
      level: 'Cap. 3',
      chapterLabel: '3. Fin de Partida',
      title: 'Cabos Sueltos · Diagrama 1',
      theory: 'En "Tying Up the Loose Ends" (Dia. 1), Negras aún no pueden pasar: el muro blanco tiene una brecha abierta para invadir su territorio, y además una piedra negra en el borde inferior está en Atari.',
      goal: 'Decide antes de pasar: irrumpe por la brecha del muro blanco o conecta tu piedra negra en Atari.',
      size: 7,
      setup: [
        [0, 2, 2], [1, 2, 2], [3, 2, 2], [4, 2, 2], [5, 2, 2], [6, 2, 2], [6, 4, 2],
        [0, 3, 1], [1, 3, 1], [2, 3, 1], [3, 3, 1], [4, 3, 1], [6, 3, 1]
      ],
      solutions: [[2, 2], [5, 3]],
      hint: [2, 2],
      successMsg: '¡Bien visto! Mientras queden brechas en los muros o piedras en Atari en la frontera, no es momento de pasar.'
    },
    {
      id: 'lesson_loose_ends_dia2',
      level: 'Cap. 3',
      chapterLabel: '3. Fin de Partida',
      title: 'Cabos Sueltos · Diagrama 2',
      theory: 'En "Tying Up the Loose Ends" (Dia. 2), tampoco se puede pasar: hay una piedra blanca en Atari, una piedra negra en Atari y los muros fronterizos aún están sin cerrar.',
      goal: 'Resuelve los cabos sueltos: captura la piedra blanca en Atari o salva tu piedra negra conectándola.',
      size: 7,
      setup: [
        [0, 2, 2], [1, 2, 2], [2, 3, 2], [3, 2, 2], [4, 1, 2], [5, 2, 2], [6, 2, 2],
        [0, 3, 1], [1, 3, 1], [2, 4, 1], [3, 3, 1], [4, 2, 1], [4, 4, 1], [5, 3, 1], [6, 3, 1]
      ],
      solutions: [[2, 2], [4, 3]],
      hint: [2, 2],
      successMsg: '¡Correcto! Has aprovechado la situación de Atari en la frontera antes de cerrar el juego.'
    },
    {
      id: 'lesson_loose_ends_dia3',
      level: 'Cap. 3',
      chapterLabel: '3. Fin de Partida',
      title: 'Cabos Sueltos · Diagrama 3 (Punto X)',
      theory: 'En "Tying Up the Loose Ends" (Dia. 3), todos los muros están completos y no hay piedras en Atari en la frontera (hay 2 piedras blancas atrapadas arriba a la izquierda y 2 negras arriba a la derecha). Solo queda un punto neutral X sin ocupar.',
      goal: 'Juega en el último punto neutral (X) para no ser el primero en pasar y entregar un prisionero.',
      size: 9,
      setup: [
        // Esquina superior izquierda: muro negro + 2 blancas atrapadas
        [0, 3, 1], [1, 3, 1], [2, 3, 1], [2, 2, 1], [2, 1, 1], [2, 0, 1],
        [0, 0, 2], [0, 1, 2],
        // Conexión central y territorio inferior derecho de Negras
        [3, 2, 1], [3, 3, 1], [4, 4, 1], [5, 4, 1], [6, 4, 1], [7, 4, 1], [8, 4, 1],
        [6, 6, 1], [7, 6, 1],
        // Esquina superior derecha: muro blanco + 2 negras atrapadas
        [0, 4, 2], [1, 4, 2], [2, 4, 2], [3, 4, 2], [3, 5, 2], [3, 6, 2], [3, 7, 2], [3, 8, 2],
        [0, 7, 1], [0, 8, 1],
        // Territorio inferior izquierdo de Blancas
        [3, 0, 2], [3, 1, 2], [4, 2, 2], [5, 3, 2], [6, 3, 2], [7, 3, 2], [8, 3, 2],
        [6, 1, 2], [7, 1, 2]
      ],
      solutions: [[4, 3]],
      hint: [4, 3],
      successMsg: '¡Exacto! Ese es el punto X (dame). Tras ocuparlo, ambos jugadores ya pueden pasar y contar el territorio.'
    },

    // --- CAPÍTULO 4: LA REGLA DEL KO ---
    {
      id: 'lesson_ko_capture',
      level: 'Cap. 4',
      chapterLabel: '4. Regla del Ko',
      title: 'Iniciar un Ko',
      theory: 'El Cap. 4 ("The Rule of Ko") explica que "Ko" significa eternidad: para evitar capturas infinitas, la regla prohíbe repetir inmediatamente la posición global anterior del tablero.',
      goal: 'Captura la piedra blanca para iniciar el Ko (Blancas no podrán recapturar de inmediato).',
      size: 7,
      setup: [
        [2, 3, 1], [3, 2, 1], [4, 3, 1],
        [2, 4, 2], [3, 5, 2], [4, 4, 2], [3, 3, 2]
      ],
      solutions: [[3, 4]],
      hint: [3, 4],
      successMsg: '¡Ko iniciado! Blancas tienen prohibido recapturar en D4 inmediatamente y deben buscar una amenaza fuera.'
    },
    {
      id: 'lesson_ko_connect',
      level: 'Cap. 4',
      chapterLabel: '4. Regla del Ko',
      title: 'Conectar y Ganar el Ko',
      theory: 'Como explica el Cap. 4, si el rival ignora tu amenaza de Ko o te cede el turno, puedes conectar sólidamente en el punto del Ko para asegurar tus piedras de forma definitiva.',
      goal: 'Conecta en el punto del Ko para unir tus piedras y eliminar la amenaza de captura.',
      size: 7,
      setup: [
        [2, 3, 1], [3, 2, 1], [4, 3, 1], [3, 4, 1],
        [2, 4, 2], [3, 5, 2], [4, 4, 2]
      ],
      solutions: [[3, 3]],
      hint: [3, 3],
      successMsg: '¡Ko resuelto! Tu grupo queda conectado de forma sólida e invulnerable.'
    },

    // --- CAPÍTULO 5: PROVERBIOS PARA PRINCIPIANTES ---
    {
      id: 'lesson_divide_conquer',
      level: 'Cap. 5',
      chapterLabel: '5. Proverbios',
      title: 'Divide y Vencerás',
      theory: 'Uno de los proverbios del Cap. 5 es "Divide and Conquer": impide que las piedras enemigas se conecten, ya que las unidades aisladas son mucho más fáciles de atacar y rodear.',
      goal: 'Corta entre las dos piedras blancas separadas por un salto para evitar que formen una unidad.',
      size: 7,
      setup: [
        [3, 1, 2], [3, 2, 2], [3, 4, 2], [3, 5, 2],
        [2, 3, 1]
      ],
      solutions: [[3, 3]],
      hint: [3, 3],
      successMsg: '¡Corte perfecto! Ahora Blancas tienen dos grupos separados que defender.'
    },
    {
      id: 'lesson_keep_connected',
      level: 'Cap. 5',
      chapterLabel: '5. Proverbios',
      title: 'Mantén tus Piedras Conectadas',
      theory: 'El proverbio "Keep Your Stones Connected" aconseja mantener tus piedras a distancia de conexión. Si el rival amenaza con cortar tu salto de un punto, conecta sólidamente.',
      goal: 'Une tus dos grupos negros antes de que Blancas los dividan por el centro.',
      size: 7,
      setup: [
        [3, 1, 1], [3, 2, 1], [3, 4, 1], [3, 5, 1],
        [2, 3, 2], [4, 3, 2]
      ],
      solutions: [[3, 3]],
      hint: [3, 3],
      successMsg: '¡Unidad reforzada! Tus piedras quedan conectadas y seguras frente al corte.'
    },
    {
      id: 'lesson_net',
      level: 'Cap. 5',
      chapterLabel: '5. Proverbios',
      title: 'Captura en Red (Geta)',
      theory: 'Aplicando la visión global de los proverbios del Cap. 5, a veces es mejor rodear a distancia con una "Red" (Geta) que dar Atari directo, impidiendo que la piedra enemiga escape.',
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
        ? 'lesson-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ink text-washi transition'
        : 'lesson-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-ink/10 text-inkSoft hover:text-ink transition';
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
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-kaya/20 text-kayaDark">${l.chapterLabel || l.level}</span>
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

    setText('active-lesson-badge', lesson.chapterLabel || lesson.level || 'Reto');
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
    getTotalCount: () => LESSONS.length,
    resize
  };
})();
