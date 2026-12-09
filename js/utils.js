/*************************************************************************
 * 2. UTILIDADES UI Y COORDENADAS GO
 *************************************************************************/
const GO_COLS = 'ABCDEFGHJKLMNOPQRST'; // Sin la letra I según notación estándar

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function formatCoord(r, c, size) {
  if (r < 0 || c < 0 || r >= size || c >= size) return 'Pasar';
  const col = GO_COLS[c] || '?';
  const row = size - r;
  return `${col}${row}`;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  const colors = {
    info: 'bg-ink text-washi',
    error: 'bg-hanko text-washi',
    success: 'bg-bamboo text-washi'
  };
  el.className = `${colors[type] || colors.info} px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg pointer-events-auto animate-fade-in`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s';
    setTimeout(() => el.remove(), 300);
  }, 2800);
}
