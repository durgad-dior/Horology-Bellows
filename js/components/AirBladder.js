(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class AirBladder {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Bladder';
      this.hotkey = config.hotkey || '';
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 42;
      this.maxPressure = config.maxPressure || 100;
      this.pressure = config.initialPressure !== undefined ? config.initialPressure : this.maxPressure * 0.75;
      this.activationCost = config.activationCost || 20;
      this.recoveryRate = config.recoveryRate || 12;
      this.targets = config.targets || []; // [{ bellowsId, pipeId, valveId?, branch? }]
      this.compressionAnim = 0;
      this.lowPressureFlash = 0;
      this.selected = false;
      this.hovered = false;
    }

    canCompress() {
      return this.pressure >= this.activationCost;
    }

    compress() {
      if (!this.canCompress()) {
        this.lowPressureFlash = 0.8;
        return { ok: false, reason: 'INSUFFICIENT_PRESSURE' };
      }
      this.pressure = HB.Physics.clamp(this.pressure - this.activationCost, 0, this.maxPressure);
      this.compressionAnim = 1;
      return { ok: true, impulse: this.activationCost };
    }

    update(dt) {
      this.pressure = Math.min(this.maxPressure, this.pressure + this.recoveryRate * dt);
      this.compressionAnim = Math.max(0, this.compressionAnim - dt * 4.2);
      this.lowPressureFlash = Math.max(0, this.lowPressureFlash - dt * 2.4);
    }

    containsPoint(px, py) {
      return HB.Physics.pointInCircle(px, py, this.x, this.y, this.radius + 10);
    }

    draw(ctx) {
      const { x, y, radius, pressure, maxPressure, compressionAnim, lowPressureFlash, selected, hovered } = this;
      const ratio = HB.Physics.clamp(pressure / maxPressure, 0, 1);
      const squashX = 1 + compressionAnim * 0.14;
      const squashY = 1 - compressionAnim * 0.24;

      ctx.save();
      ctx.translate(x, y);

      // Selection / hover ring
      if (selected || hovered) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 14, 0, Math.PI * 2);
        ctx.strokeStyle = selected ? '#e5b84c' : 'rgba(85, 200, 237, 0.7)';
        ctx.lineWidth = selected ? 2.8 : 2;
        ctx.setLineDash(selected ? [] : [5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Pressure circular arc gauge around bladder
      ctx.beginPath();
      ctx.arc(0, 0, radius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2);
      ctx.strokeStyle = 'rgba(48, 52, 58, 0.9)';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.strokeStyle = lowPressureFlash > 0 || !this.canCompress() ? '#e94b4b' : '#55c8ed';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Elastic bladder bulb body
      ctx.save();
      ctx.scale(squashX, squashY);

      // Outer brass collar
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      const bulbGrad = ctx.createRadialGradient(-radius * 0.28, -radius * 0.3, 4, 0, 0, radius);
      if (lowPressureFlash > 0) {
        bulbGrad.addColorStop(0, '#ff8f8f');
        bulbGrad.addColorStop(0.7, '#993232');
        bulbGrad.addColorStop(1, '#4c1b1b');
      } else {
        bulbGrad.addColorStop(0, '#85e2ff');
        bulbGrad.addColorStop(0.35, '#3b8da8');
        bulbGrad.addColorStop(0.85, '#2b4353');
        bulbGrad.addColorStop(1, '#1d2730');
      }
      ctx.fillStyle = bulbGrad;
      ctx.fill();

      ctx.lineWidth = 3;
      ctx.strokeStyle = '#b87345';
      ctx.stroke();

      // Ribbed leather-brass straps
      ctx.strokeStyle = 'rgba(229, 184, 76, 0.55)';
      ctx.lineWidth = 2;
      for (const offset of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(-radius * 0.72, offset);
        ctx.quadraticCurveTo(0, offset + 6, radius * 0.72, offset);
        ctx.stroke();
      }

      // Center brass valve cap
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#e5b84c';
      ctx.fill();
      ctx.strokeStyle = '#4a3110';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();

      // Numeric pressure readout
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = lowPressureFlash > 0 ? '#e94b4b' : '#f3efe6';
      const labelText = this.hotkey ? `[${this.hotkey}] ${this.label}` : this.label;
      ctx.fillText(labelText, 0, radius + 24);

      ctx.font = '600 11px "Segoe UI", sans-serif';
      ctx.fillStyle = this.canCompress() ? '#55c8ed' : '#e94b4b';
      ctx.fillText(`${Math.round(pressure)}/${maxPressure} PSI`, 0, radius + 39);

      if (lowPressureFlash > 0) {
        ctx.font = '800 11px "Segoe UI", sans-serif';
        ctx.fillStyle = '#e94b4b';
        ctx.fillText('LOW AIR!', 0, -radius - 16);
      }

      ctx.restore();
    }
  }

  HB.AirBladder = AirBladder;
})(window);
