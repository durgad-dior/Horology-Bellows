(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class Gear {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || config.id;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 52;
      this.teeth = config.teeth || 14;
      this.direction = config.direction || 1;
      this.angle = config.angle || 0;
      this.angularVelocity = config.initialSpeed || 0;
      this.maxSpeed = config.maxSpeed || 4.2;
      this.damping = config.damping || 0.72;
      this.coupledTo = config.coupledTo || []; // [{ gearId, transferRate, linkId }]
      this.requiresGearId = config.requiresGearId || null;
      this.syncThreshold = config.syncThreshold || 0.95;
      this.colorTheme = config.colorTheme || 'gold';
      this.isSynced = !this.requiresGearId;
      this.pulseGlow = 0;
    }

    addMomentum(amount) {
      this.angularVelocity = HB.Physics.clamp(this.angularVelocity + amount, 0, this.maxSpeed);
      this.pulseGlow = 1;
    }

    isSpinningFastEnough(threshold = this.syncThreshold) {
      return this.angularVelocity >= threshold;
    }

    update(dt, gearsById, blockedLinkIds) {
      // Check synchronization prerequisite
      if (this.requiresGearId) {
        const prereq = gearsById[this.requiresGearId];
        this.isSynced = Boolean(prereq && prereq.angularVelocity >= this.syncThreshold);
      } else {
        this.isSynced = true;
      }

      // Advance rotation
      this.angle += this.angularVelocity * this.direction * dt;

      // Transfer momentum to coupled gears
      if (this.angularVelocity > 0.08) {
        for (const link of this.coupledTo) {
          if (link.linkId && blockedLinkIds.has(link.linkId)) continue;
          const neighbor = gearsById[link.gearId];
          if (!neighbor) continue;
          const transfer = this.angularVelocity * (link.transferRate || 0.45) * dt;
          if (neighbor.angularVelocity < this.angularVelocity * 0.85) {
            neighbor.angularVelocity = Math.min(neighbor.maxSpeed, neighbor.angularVelocity + transfer);
          }
        }
      }

      // Natural mechanical friction
      this.angularVelocity *= Math.pow(this.damping, dt);
      if (this.angularVelocity < 0.01) this.angularVelocity = 0;

      this.pulseGlow = Math.max(0, this.pulseGlow - dt * 2.2);
    }

    draw(ctx, time) {
      const { x, y, radius, teeth, angle } = this;
      const palette =
        this.colorTheme === 'copper'
          ? { fill: '#b87345', rim: '#dfa074', dark: '#5b331b' }
          : this.colorTheme === 'bronze'
          ? { fill: '#a66a36', rim: '#d09459', dark: '#4d2e13' }
          : { fill: '#e5b84c', rim: '#ffe089', dark: '#6d4e15' };

      ctx.save();
      ctx.translate(x, y);

      // Sync aura ring when active
      if (this.angularVelocity >= this.syncThreshold) {
        const glowAlpha = 0.22 + 0.14 * Math.sin(time * 5);
        ctx.beginPath();
        ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(229, 184, 76, ${glowAlpha})`;
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (!this.isSynced) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 10, 0, Math.PI * 2);
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(233, 75, 75, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.rotate(angle);

      // Gear teeth + body
      const outerR = radius + 7;
      const rootR = radius - 3;
      const step = (Math.PI * 2) / teeth;

      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.18;
        const a2 = a0 + step * 0.34;
        const a3 = a0 + step * 0.62;
        const a4 = a0 + step * 0.78;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        ctx.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
        ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
      }
      ctx.closePath();

      const grad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 4, 0, 0, outerR);
      grad.addColorStop(0, palette.rim);
      grad.addColorStop(0.65, palette.fill);
      grad.addColorStop(1, palette.dark);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#1b1d22';
      ctx.stroke();

      // Cutout spokes for watch-plate depth
      const innerRim = radius * 0.72;
      const hubR = radius * 0.28;
      ctx.fillStyle = '#1b1e24';
      const spokes = 5;
      for (let s = 0; s < spokes; s++) {
        const sa0 = (s * Math.PI * 2) / spokes + 0.16;
        const sa1 = ((s + 1) * Math.PI * 2) / spokes - 0.16;
        ctx.beginPath();
        ctx.arc(0, 0, innerRim, sa0, sa1);
        ctx.arc(0, 0, hubR + 5, sa1, sa0, true);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = palette.dark;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Center brass jewel hub
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.fillStyle = palette.rim;
      ctx.fill();
      ctx.strokeStyle = '#231b12';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, hubR * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = this.angularVelocity >= this.syncThreshold ? '#ff7417' : '#8e2d2d';
      ctx.fill();

      ctx.restore();

      // Label & RPM state below gear
      ctx.save();
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.isSynced ? '#e5b84c' : '#e94b4b';
      const rpmPct = Math.round((this.angularVelocity / this.maxSpeed) * 100);
      const statusText = this.isSynced ? `${this.label} • ${rpmPct}%` : `${this.label} • LOCKED`;
      ctx.fillText(statusText, x, y + radius + 22);
      ctx.restore();
    }
  }

  HB.Gear = Gear;
})(window);
