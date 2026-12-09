/*************************************************************************
 * 5. RENDERIZADOR DEL GOBAN EN CANVAS (Madera Kaya, piedras, marcas IA)
 *************************************************************************/
class GobanRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.size = 9;
    this.padding = 28;
    this.cellSize = 40;
    this.hoverPos = null;
    this.hintPos = null;
    this.showAtari = false;
    this.overlay = null; // Para revisión IA: { bestMove, qualityColor, moveNumbers }
    this.lastEngine = null;

    if (this.canvas && typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => {
        this.resize();
        if (this.lastEngine) this.draw(this.lastEngine);
      });
      this.observer.observe(this.canvas.parentElement || this.canvas);
    }
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(180, Math.floor(rect.width));
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(width * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.displaySize = width;
  }

  getBoardCoordsFromEvent(evt) {
    if (!this.canvas) return null;
    const rect = this.canvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const c = Math.round((x - this.padding) / this.cellSize);
    const r = Math.round((y - this.padding) / this.cellSize);
    if (r >= 0 && r < this.size && c >= 0 && c < this.size) {
      return { r, c };
    }
    return null;
  }

  draw(engine) {
    if (!this.canvas || !this.ctx || !engine) return;
    this.lastEngine = engine;
    this.size = engine.size;

    if (!this.displaySize || this.displaySize < 50) {
      this.resize();
    }
    const W = this.displaySize || 400;
    const ctx = this.ctx;

    this.padding = Math.max(22, Math.round(W * (this.size >= 19 ? 0.065 : 0.085)));
    this.cellSize = (W - this.padding * 2) / Math.max(1, this.size - 1);

    // 1. Fondo madera Kaya con veta sutil
    const woodGrad = ctx.createLinearGradient(0, 0, W, W);
    woodGrad.addColorStop(0, '#E6BA73');
    woodGrad.addColorStop(0.5, '#DDA95F');
    woodGrad.addColorStop(1, '#CE954A');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 0, W, W);

    // Vetas finas horizontales
    ctx.strokeStyle = 'rgba(130, 82, 24, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i < W; i += 9) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.bezierCurveTo(W * 0.35, i + 2, W * 0.7, i - 2, W, i + 1);
      ctx.stroke();
    }

    // 2. Cuadrícula
    ctx.strokeStyle = 'rgba(30, 26, 20, 0.78)';
    ctx.lineWidth = this.size >= 19 ? 0.85 : 1.1;
    for (let i = 0; i < this.size; i++) {
      const p = this.padding + i * this.cellSize;
      ctx.beginPath();
      ctx.moveTo(this.padding, p);
      ctx.lineTo(W - this.padding, p);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p, this.padding);
      ctx.lineTo(p, W - this.padding);
      ctx.stroke();
    }

    // 3. Coordenadas alfanuméricas
    const fontSize = Math.max(8, Math.min(11, Math.floor(this.padding * 0.36)));
    ctx.fillStyle = 'rgba(38, 28, 16, 0.65)';
    ctx.font = `600 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.size; i++) {
      const pos = this.padding + i * this.cellSize;
      const colLabel = GO_COLS[i] || '';
      const rowLabel = String(this.size - i);
      ctx.fillText(colLabel, pos, this.padding * 0.42);
      ctx.fillText(colLabel, pos, W - this.padding * 0.42);
      ctx.fillText(rowLabel, this.padding * 0.42, pos);
      ctx.fillText(rowLabel, W - this.padding * 0.42, pos);
    }

    // 4. Puntos Hoshi (estrellas)
    let hoshis = [];
    if (this.size === 9) hoshis = [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]];
    else if (this.size === 13) hoshis = [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]];
    else if (this.size === 19) {
      hoshis = [[3, 3], [3, 9], [3, 15], [9, 3], [9, 9], [9, 15], [15, 3], [15, 9], [15, 15]];
    } else if (this.size === 5 || this.size === 7) {
      const m = Math.floor(this.size / 2);
      hoshis = [[m, m]];
    }
    ctx.fillStyle = '#1E1A14';
    const hoshiRadius = Math.max(2.5, this.cellSize * 0.085);
    for (const [hr, hc] of hoshis) {
      ctx.beginPath();
      ctx.arc(this.padding + hc * this.cellSize, this.padding + hr * this.cellSize, hoshiRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Territorio al finalizar la partida
    if (engine.territoryMap && engine.territoryMap.map) {
      const tSize = this.cellSize * 0.34;
      for (let r = 0; r < this.size; r++) {
        for (let c = 0; c < this.size; c++) {
          const owner = engine.territoryMap.map[r][c];
          if (owner !== 0 && engine.board[r][c] === 0) {
            const x = this.padding + c * this.cellSize;
            const y = this.padding + r * this.cellSize;
            ctx.fillStyle = owner === 1 ? 'rgba(20, 20, 20, 0.72)' : 'rgba(255, 255, 255, 0.85)';
            ctx.fillRect(x - tSize / 2, y - tSize / 2, tSize, tSize);
          }
        }
      }
    }

    // 6. Piedras
    const radius = this.cellSize * 0.45;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const color = engine.board[r][c];
        if (color !== 0) {
          const x = this.padding + c * this.cellSize;
          const y = this.padding + r * this.cellSize;
          this.drawStone(x, y, radius, color);
        }
      }
    }

    // 7. Números de jugada en modo Revisión IA (si está activo)
    if (this.overlay && this.overlay.moveNumbers) {
      const numFont = Math.max(8, Math.floor(radius * 0.78));
      ctx.font = `700 ${numFont}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const [key, num] of Object.entries(this.overlay.moveNumbers)) {
        const [rStr, cStr] = key.split(',');
        const r = Number(rStr);
        const c = Number(cStr);
        if (engine.inBounds(r, c) && engine.board[r][c] !== 0) {
          const x = this.padding + c * this.cellSize;
          const y = this.padding + r * this.cellSize;
          ctx.fillStyle = engine.board[r][c] === 1 ? '#F5F2EB' : '#1E2022';
          ctx.fillText(String(num), x, y + 0.5);
        }
      }
    }

    // 8. Resaltado de Atari
    if (this.showAtari) {
      const atariStones = engine.getAtariStones();
      for (const [ar, ac] of atariStones) {
        const x = this.padding + ac * this.cellSize;
        const y = this.padding + ar * this.cellSize;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.92, 0, Math.PI * 2);
        ctx.strokeStyle = '#C83E37';
        ctx.lineWidth = Math.max(2, radius * 0.14);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 9. Marcador de última jugada
    if (engine.lastMove && !engine.lastMove.pass && engine.inBounds(engine.lastMove.r, engine.lastMove.c)) {
      const x = this.padding + engine.lastMove.c * this.cellSize;
      const y = this.padding + engine.lastMove.r * this.cellSize;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = (this.overlay && this.overlay.qualityColor)
        ? this.overlay.qualityColor
        : (engine.lastMove.color === 1 ? '#F5F2EB' : '#1E2022');
      ctx.lineWidth = (this.overlay && this.overlay.qualityColor) ? 2.8 : 2;
      ctx.stroke();
      ctx.restore();
    }

    // 10. Previsualización al pasar el ratón
    if (this.hoverPos && !engine.gameOver && engine.inBounds(this.hoverPos.r, this.hoverPos.c)) {
      if (engine.board[this.hoverPos.r][this.hoverPos.c] === 0) {
        const x = this.padding + this.hoverPos.c * this.cellSize;
        const y = this.padding + this.hoverPos.r * this.cellSize;
        ctx.save();
        ctx.globalAlpha = 0.42;
        this.drawStone(x, y, radius, engine.turn);
        ctx.restore();
      }
    }

    // 11. Pista IA (en partida o reto)
    if (this.hintPos && engine.inBounds(this.hintPos.r, this.hintPos.c)) {
      const x = this.padding + this.hintPos.c * this.cellSize;
      const y = this.padding + this.hintPos.r * this.cellSize;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59, 110, 82, 0.25)';
      ctx.fill();
      ctx.strokeStyle = '#3B6E52';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }

    // 12. Mejor jugada recomendada por la IA (en Revisión IA)
    if (this.overlay && this.overlay.bestMove) {
      const bm = this.overlay.bestMove;
      if (engine.inBounds(bm.r, bm.c)) {
        const x = this.padding + bm.c * this.cellSize;
        const y = this.padding + bm.r * this.cellSize;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.66, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(59, 110, 82, 0.88)';
        ctx.fill();
        ctx.strokeStyle = '#F5F2EB';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${Math.max(8, Math.floor(radius * 0.62))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('IA', x, y + 0.5);
        ctx.restore();
      }
    }
  }

  drawStone(x, y, radius, color) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + radius * 0.08, y + radius * 0.1, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(
      x - radius * 0.32, y - radius * 0.32, radius * 0.08,
      x, y, radius
    );
    if (color === 1) {
      grad.addColorStop(0, '#52565C');
      grad.addColorStop(0.4, '#1F2124');
      grad.addColorStop(1, '#08080A');
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.7, '#F0ECE4');
      grad.addColorStop(1, '#C7C1B5');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    if (color === 2) {
      ctx.strokeStyle = 'rgba(30, 32, 34, 0.14)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }
}
