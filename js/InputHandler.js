(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class InputHandler {
    constructor(canvas, renderer, callbacks) {
      this.canvas = canvas;
      this.renderer = renderer;
      this.callbacks = callbacks;
      this.boundHandlers = {};
      this.attach();
    }

    attach() {
      const onPointerDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        const pt = this.renderer.screenToVirtual(e.clientX, e.clientY);
        this.callbacks.onCanvasClick(pt.x, pt.y);
      };

      const onPointerMove = (e) => {
        const pt = this.renderer.screenToVirtual(e.clientX, e.clientY);
        this.callbacks.onCanvasHover(pt.x, pt.y);
      };

      const onKeyDown = (e) => {
        if (e.repeat) return;
        this.callbacks.onKeyDown(e);
      };

      this.canvas.addEventListener('pointerdown', onPointerDown);
      this.canvas.addEventListener('pointermove', onPointerMove);
      global.addEventListener('keydown', onKeyDown);

      this.boundHandlers = { onPointerDown, onPointerMove, onKeyDown };
    }
  }

  HB.InputHandler = InputHandler;
})(window);
