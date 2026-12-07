(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  function bootstrap() {
    if (global.__horologyGameInstance) return;
    global.__horologyGameInstance = new HB.Game();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
