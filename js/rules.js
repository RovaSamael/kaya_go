/*************************************************************************
 * 7. MÓDULO DE REGLAS INTERACTIVAS DEL GO (7 Módulos + Glosario)
 *************************************************************************/
const RulesModule = (() => {
  const RULES = [
    {
      id: 'rule_board',
      num: '01',
      title: 'El Tablero y el Objetivo',
      summary: 'Las piedras se colocan en las intersecciones de las líneas (no en los cuadros). Negras mueven primero y el objetivo es rodear más territorio que el rival.',
      challengeId: null,
      states: [
        {
          label: 'Intersecciones',
          caption: 'Las piedras van sobre los cruces. El centro y las esquinas se llaman puntos Hoshi.',
          size: 5,
          stones: [[1, 1, 1], [3, 3, 2], [2, 2, 1]],
          markers: [{ r: 1, c: 3, type: 'dot', color: '#3B6E52' }, { r: 3, c: 1, type: 'dot', color: '#3B6E52' }]
        },
        {
          label: 'Territorio',
          caption: 'Rodea cruces vacíos con tus piedras para convertirlos en puntos de territorio.',
          size: 5,
          stones: [[0, 2, 1], [1, 2, 1], [2, 1, 1], [2, 0, 1], [2, 4, 2], [3, 3, 2], [4, 2, 2]],
          markers: [
            { r: 0, c: 0, type: 'sq', color: '#1E2022' }, { r: 0, c: 1, type: 'sq', color: '#1E2022' },
            { r: 1, c: 0, type: 'sq', color: '#1E2022' }, { r: 1, c: 1, type: 'sq', color: '#1E2022' },
            { r: 3, c: 4, type: 'sq', color: '#FFFFFF' }, { r: 4, c: 3, type: 'sq', color: '#FFFFFF' }, { r: 4, c: 4, type: 'sq', color: '#FFFFFF' }
          ]
        }
      ]
    },
    {
      id: 'rule_liberties',
      num: '02',
      title: 'Libertades y Grupos',
      summary: 'Las intersecciones vacías adyacentes (arriba, abajo, izquierda, derecha) son las libertades de una piedra. Las piedras del mismo color pegadas en línea forman un grupo.',
      challengeId: 'lesson_capture',
      states: [
        {
          label: 'Piedra aislada (4)',
          caption: 'Una piedra en el centro tiene 4 libertades (puntos verdes). Las diagonales no cuentan.',
          size: 5,
          stones: [[2, 2, 1]],
          markers: [
            { r: 1, c: 2, type: 'dot', color: '#3B6E52' }, { r: 3, c: 2, type: 'dot', color: '#3B6E52' },
            { r: 2, c: 1, type: 'dot', color: '#3B6E52' }, { r: 2, c: 3, type: 'dot', color: '#3B6E52' }
          ]
        },
        {
          label: 'Grupo unido (6)',
          caption: 'Dos piedras conectadas comparten sus libertades y son mucho más fuertes juntas.',
          size: 5,
          stones: [[2, 1, 1], [2, 2, 1]],
          markers: [
            { r: 1, c: 1, type: 'dot', color: '#3B6E52' }, { r: 1, c: 2, type: 'dot', color: '#3B6E52' },
            { r: 3, c: 1, type: 'dot', color: '#3B6E52' }, { r: 3, c: 2, type: 'dot', color: '#3B6E52' },
            { r: 2, c: 0, type: 'dot', color: '#3B6E52' }, { r: 2, c: 3, type: 'dot', color: '#3B6E52' }
          ]
        }
      ]
    },
    {
      id: 'rule_atari',
      num: '03',
      title: 'Atari y Captura',
      summary: 'Cuando un grupo se queda con una sola libertad está en Atari. Si el rival ocupa esa última libertad, el grupo queda sin aire y es capturado.',
      challengeId: 'lesson_escape',
      states: [
        {
          label: 'En Atari (1 libertad)',
          caption: 'La piedra blanca solo tiene 1 libertad (punto rojo). Negras amenazan capturarla.',
          size: 5,
          stones: [[2, 2, 2], [1, 2, 1], [2, 1, 1], [2, 3, 1]],
          markers: [{ r: 3, c: 2, type: 'dot', color: '#C83E37' }]
        },
        {
          label: '¡Capturada!',
          caption: 'Al jugar en la última libertad, la piedra blanca se retira del tablero.',
          size: 5,
          stones: [[1, 2, 1], [2, 1, 1], [2, 3, 1], [3, 2, 1]],
          markers: [{ r: 2, c: 2, type: 'x', color: '#C83E37' }]
        }
      ]
    },
    {
      id: 'rule_suicide',
      num: '04',
      title: 'Regla del Suicidio',
      summary: 'No puedes colocar una piedra en un cruce sin libertades (suicidio), salvo que esa misma jugada capture piedras del oponente y te abra aire.',
      challengeId: null,
      states: [
        {
          label: 'Ilegal (Suicidio)',
          caption: 'Blancas no pueden jugar en la X roja: quedaría con 0 libertades sin capturar nada.',
          size: 5,
          stones: [[1, 2, 1], [3, 2, 1], [2, 1, 1], [2, 3, 1]],
          markers: [{ r: 2, c: 2, type: 'x', color: '#C83E37' }]
        },
        {
          label: 'Legal (Captura)',
          caption: 'Aquí sí es legal para Blancas jugar en el punto verde, porque captura la piedra negra vecina.',
          size: 5,
          stones: [[1, 2, 1], [3, 2, 1], [2, 1, 1], [2, 3, 1], [0, 2, 2], [1, 1, 2], [1, 3, 2]],
          markers: [{ r: 2, c: 2, type: 'dot', color: '#3B6E52' }]
        }
      ]
    },
    {
      id: 'rule_ko',
      num: '05',
      title: 'Regla del Ko (No repetición)',
      summary: 'Para evitar bucles infinitos de captura y recaptura inmediata, está prohibido hacer una jugada que devuelva el tablero exactamente a la posición anterior.',
      challengeId: null,
      states: [
        {
          label: 'Posición de Ko',
          caption: 'Negras juegan en el cruce marcado y capturan una piedra blanca.',
          size: 5,
          stones: [[1, 2, 1], [2, 1, 1], [3, 2, 1], [2, 3, 2], [1, 3, 2], [3, 3, 2], [2, 4, 2]],
          markers: [{ r: 2, c: 2, type: 'dot', color: '#3B6E52' }]
        },
        {
          label: 'Recaptura prohibida',
          caption: 'Blancas NO pueden recapturar en la X roja de inmediato; deben jugar en otro sitio antes.',
          size: 5,
          stones: [[1, 2, 1], [2, 1, 1], [3, 2, 1], [2, 2, 1], [1, 3, 2], [3, 3, 2], [2, 4, 2]],
          markers: [{ r: 2, c: 3, type: 'x', color: '#C83E37' }]
        }
      ]
    },
    {
      id: 'rule_eyes',
      num: '06',
      title: 'Vida, Muerte y los Dos Ojos',
      summary: 'Un grupo que encierra dos espacios vacíos independientes (dos "ojos") nunca puede ser capturado, porque el rival no puede jugar en ambos a la vez sin suicidarse.',
      challengeId: 'lesson_two_eyes',
      states: [
        {
          label: '1 Ojo (Vulnerable)',
          caption: 'Con un solo ojo grande, Blancas pueden reducirlo desde dentro o rodear por fuera.',
          size: 5,
          stones: [[0, 1, 1], [1, 0, 1], [1, 1, 1], [1, 2, 1], [0, 3, 1], [1, 3, 1]],
          markers: [{ r: 0, c: 2, type: 'dot', color: '#C83E37' }]
        },
        {
          label: '2 Ojos (¡Inmortal!)',
          caption: 'Dividiendo el espacio en dos ojos separados, el grupo negro vive para siempre.',
          size: 5,
          stones: [[0, 1, 1], [1, 0, 1], [1, 1, 1], [1, 2, 1], [0, 2, 1], [1, 3, 1], [0, 4, 1], [1, 4, 1]],
          markers: [{ r: 0, c: 0, type: 'dot', color: '#3B6E52' }, { r: 0, c: 3, type: 'dot', color: '#3B6E52' }]
        }
      ]
    },
    {
      id: 'rule_end',
      num: '07',
      title: 'Fin de Partida, Territorio y Komi',
      summary: 'La partida termina cuando ambos jugadores pasan su turno consecutivamente. Se cuentan piedras y territorio (reglas chinas) y Blancas reciben 6.5 puntos de Komi por mover segundo.',
      challengeId: null,
      states: [
        {
          label: 'Recuento Final',
          caption: 'Cada cruce rodeado y cada piedra viva suman 1 punto. El Komi (+6.5) evita empates.',
          size: 5,
          stones: [
            [0, 2, 1], [1, 2, 1], [2, 2, 1], [3, 2, 1], [4, 2, 1],
            [0, 3, 2], [1, 3, 2], [2, 3, 2], [3, 3, 2], [4, 3, 2]
          ],
          markers: [
            { r: 1, c: 0, type: 'sq', color: '#1E2022' }, { r: 2, c: 1, type: 'sq', color: '#1E2022' },
            { r: 1, c: 4, type: 'sq', color: '#FFFFFF' }, { r: 3, c: 4, type: 'sq', color: '#FFFFFF' }
          ]
        }
      ]
    }
  ];

  const GLOSSARY = [
    { term: 'Goban', def: 'El tablero cuadriculado de madera (tradicionalmente Kaya) donde se juega al Go.' },
    { term: 'Hoshi', def: 'Puntos estrella marcados en el tablero que sirven de referencia en la apertura.' },
    { term: 'Atari', def: 'Aviso de que una piedra o grupo tiene solo una libertad restante y puede ser capturado.' },
    { term: 'Ko', def: 'Situación de captura mutua que impide repetir inmediatamente la posición previa.' },
    { term: 'Komi', def: 'Compensación de puntos (normalmente 6.5) otorgada a Blancas por jugar en segundo lugar.' },
    { term: 'Ojo (Me)', def: 'Cruce vacío rodeado por tus piedras. Dos ojos garantizan que un grupo no pueda morir.' },
    { term: 'Tesuji', def: 'Jugada táctica brillante e ingeniosa que resuelve una pelea local con máxima eficiencia.' },
    { term: 'Joseki', def: 'Secuencia estudiada de movimientos en una esquina que ofrece un resultado equilibrado.' }
  ];

  const activeStateIdx = {};

  function buildMiniBoardSVG(state, ruleId) {
    const size = state.size || 5;
    const pad = 20;
    const viewW = 180;
    const step = (viewW - pad * 2) / (size - 1);
    const gradId = `wood_${ruleId}`;

    let lines = '';
    for (let i = 0; i < size; i++) {
      const p = pad + i * step;
      lines += `<line x1="${pad}" y1="${p}" x2="${viewW - pad}" y2="${p}" stroke="#2A2116" stroke-width="1" stroke-opacity="0.7" />`;
      lines += `<line x1="${p}" y1="${pad}" x2="${p}" y2="${viewW - pad}" stroke="#2A2116" stroke-width="1" stroke-opacity="0.7" />`;
    }

    let stones = '';
    for (const [r, c, color] of (state.stones || [])) {
      const cx = pad + c * step;
      const cy = pad + r * step;
      const rad = step * 0.42;
      const fill = color === 1 ? '#1E2022' : '#FAF8F3';
      const stroke = color === 1 ? '#000' : '#B8B0A0';
      stones += `<circle cx="${cx + 1}" cy="${cy + 1.5}" r="${rad}" fill="rgba(0,0,0,0.22)" />`;
      stones += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="0.9" />`;
    }

    let markers = '';
    for (const m of (state.markers || [])) {
      const cx = pad + m.c * step;
      const cy = pad + m.r * step;
      if (m.type === 'dot') {
        markers += `<circle cx="${cx}" cy="${cy}" r="${step * 0.18}" fill="${m.color}" stroke="#F5F2EB" stroke-width="1.2" />`;
      } else if (m.type === 'sq') {
        const s = step * 0.28;
        markers += `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="2" fill="${m.color}" stroke="#B8833B" stroke-width="0.8" />`;
      } else if (m.type === 'x') {
        const d = step * 0.2;
        markers += `<line x1="${cx - d}" y1="${cy - d}" x2="${cx + d}" y2="${cy + d}" stroke="${m.color}" stroke-width="2.6" stroke-linecap="round" />`;
        markers += `<line x1="${cx + d}" y1="${cy - d}" x2="${cx - d}" y2="${cy + d}" stroke="${m.color}" stroke-width="2.6" stroke-linecap="round" />`;
      }
    }

    return `
      <svg viewBox="0 0 ${viewW} ${viewW}" class="w-full h-full rounded-xl cursor-pointer select-none" onclick="RulesModule.cycleState('${ruleId}')">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#E5B971" />
            <stop offset="100%" stop-color="#CC9348" />
          </linearGradient>
        </defs>
        <rect width="${viewW}" height="${viewW}" rx="10" fill="url(#${gradId})" />
        ${lines}
        ${stones}
        ${markers}
      </svg>
    `;
  }

  function setState(ruleId, idx) {
    activeStateIdx[ruleId] = idx;
    renderAll();
  }

  function cycleState(ruleId) {
    const rule = RULES.find(r => r.id === ruleId);
    if (!rule || rule.states.length <= 1) return;
    const curr = activeStateIdx[ruleId] || 0;
    activeStateIdx[ruleId] = (curr + 1) % rule.states.length;
    SoundEngine.playStone();
    renderAll();
  }

  function toggleRead(ruleId) {
    const added = ProgressModule.toggleRuleRead(ruleId, RULES.length);
    if (added) showToast('¡Regla comprendida! +15 XP', 'success');
    renderAll();
  }

  function practiceChallenge(challengeId) {
    LessonsModule.switchSubTab('challenges');
    LessonsModule.selectById(challengeId);
  }

  function renderAll() {
    const readRules = ProgressModule.getData().readRules || [];
    const pct = Math.round((readRules.length / RULES.length) * 100);
    setText('rules-progress-text', `${readRules.length} / ${RULES.length} comprendidas`);
    const bar = document.getElementById('rules-progress-bar');
    if (bar) bar.style.width = `${pct}%`;

    const grid = document.getElementById('rules-grid');
    if (grid) {
      grid.innerHTML = RULES.map(rule => {
        const stIdx = activeStateIdx[rule.id] || 0;
        const st = rule.states[stIdx] || rule.states[0];
        const isRead = readRules.includes(rule.id);

        const stateTabs = rule.states.length > 1
          ? `<div class="flex flex-wrap gap-1.5 mt-2">
              ${rule.states.map((s, i) => `
                <button onclick="RulesModule.setState('${rule.id}', ${i})"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${i === stIdx ? 'bg-ink text-washi' : 'bg-washiDark text-inkSoft hover:text-ink'}">
                  ${s.label}
                </button>
              `).join('')}
            </div>`
          : '';

        return `
          <article class="bg-white/90 border ${isRead ? 'border-bamboo/40' : 'border-ink/10'} rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
            <div class="flex flex-col sm:flex-row gap-4 items-start">
              <div class="w-36 h-36 sm:w-40 sm:h-40 flex-shrink-0 goban-frame rounded-xl p-1.5 mx-auto sm:mx-0">
                ${buildMiniBoardSVG(st, rule.id)}
              </div>
              <div class="flex-1 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-kaya/20 text-kayaDark">REGLA ${rule.num}</span>
                  ${isRead ? '<span class="text-[11px] font-semibold text-bamboo">✓ Comprendida</span>' : ''}
                </div>
                <h4 class="font-serif font-bold text-lg text-ink leading-snug">${rule.title}</h4>
                <p class="text-xs text-inkSoft leading-relaxed">${rule.summary}</p>
                ${stateTabs}
                <p class="text-[11px] text-ink bg-washi/80 border border-ink/10 rounded-lg px-2.5 py-1.5">
                  ${st.caption}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-ink/10">
              <button onclick="RulesModule.toggleRead('${rule.id}')"
                class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${isRead ? 'bg-bamboo text-washi' : 'bg-washiDark hover:bg-ink/10 text-ink'}">
                ${isRead ? '✓ Regla Dominada' : 'Marcar como Comprendida (+15 XP)'}
              </button>
              ${rule.challengeId ? `
                <button onclick="RulesModule.practiceChallenge('${rule.challengeId}')"
                  class="px-3 py-1.5 rounded-xl bg-hanko/10 hover:bg-hanko/20 text-hanko text-xs font-semibold transition">
                  Practicar en Reto →
                </button>
              ` : ''}
            </div>
          </article>
        `;
      }).join('');
    }

    const glossEl = document.getElementById('glossary-grid');
    if (glossEl) {
      glossEl.innerHTML = GLOSSARY.map(g => `
        <div class="p-3.5 rounded-xl bg-washi/75 border border-ink/10">
          <div class="font-serif font-bold text-sm text-ink">${g.term}</div>
          <p class="text-xs text-inkSoft mt-1 leading-relaxed">${g.def}</p>
        </div>
      `).join('');
    }
  }

  return { renderAll, setState, cycleState, toggleRead, practiceChallenge };
})();
