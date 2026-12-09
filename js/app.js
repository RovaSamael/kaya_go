/*************************************************************************
 * 11. CONTROLADOR DE NAVEGACIÓN Y ARRANQUE GLOBAL
 *************************************************************************/
const App = (() => {
  function switchView(view) {
    const views = ['play', 'lessons', 'review', 'progress'];
    views.forEach(v => {
      const sec = document.getElementById(`view-${v}`);
      const btn = document.getElementById(`nav-${v}`);
      if (sec) sec.classList.toggle('hidden', v !== view);
      if (btn) {
        if (v === view) {
          btn.className = 'nav-btn whitespace-nowrap px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all bg-ink text-washi shadow-sm';
        } else {
          btn.className = 'nav-btn whitespace-nowrap px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all text-inkSoft hover:text-ink';
        }
      }
    });

    setTimeout(() => {
      if (view === 'play') GameController.resize();
      if (view === 'lessons') {
        RulesModule.renderAll();
        LessonsModule.resize();
      }
      if (view === 'review') {
        ReviewModule.refreshSavedList();
        ReviewModule.resize();
      }
      if (view === 'progress') ProgressModule.render();
    }, 40);
  }

  function bootstrap() {
    ProgressModule.load();
    RulesModule.renderAll();
    LessonsModule.init();
    GameController.init();
    ReviewModule.init();
  }

  return { switchView, bootstrap };
})();

// Exponer módulos globalmente para todos los manejadores inline
window.SoundEngine = SoundEngine;
window.ProgressModule = ProgressModule;
window.RulesModule = RulesModule;
window.LessonsModule = LessonsModule;
window.GameController = GameController;
window.ReviewModule = ReviewModule;
window.App = App;

// Arranque seguro independiente del estado de carga del DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.bootstrap());
} else {
  App.bootstrap();
}

// Reajuste tras carga completa de fuentes y estilos
window.addEventListener('load', () => {
  GameController.resize();
  LessonsModule.resize();
  ReviewModule.resize();
});
