(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class Hearth {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Hearth';
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 44;
      this.temperature = config.initialTemp !== undefined ? config.initialTemp : 28;
      this.minTemp = config.minTemp || 0;
      this.maxTemp = config.maxTemp || 125;
      this.targetMin = config.targetMin || 70;
      this.targetMax = config.targetMax || 105;
      this.criticalTemp = config.criticalTemp || 110;
      this.meltdownTemp = config.meltdownTemp || 125;
      this.coolingRate = config.coolingRate || 3.0;
      this.passiveGearHeat = config.passiveGearHeat || 1.1;
      this.linkedGearId = config.linkedGearId || null;
      this.flamePhase = Math.random() * Math.PI * 2;
      this.heatFlash = 0;
      this.criticalHoldTime = 0;
    }

    addHeat(amount) {
      this.temperature = HB.Physics.clamp(this.temperature + amount, this.minTemp, this.maxTemp);
      this.heatFlash = 1;
    }

    getStateInfo() {
      if (this.temperature >= this.criticalTemp) {
        return { code: 'CRITICAL', color: '#e94b4b', label: 'CRITICAL' };
      }
      if (this.temperature >= this.targetMin && this.temperature <= this.targetMax) {
        return { code: 'TARGET', color: '#facc15', label: 'TARGET' };
      }
      if (this.temperature > this.targetMax && this.temperature < this.criticalTemp) {
        return { code: 'CRITICAL', color: '#ff5d38', label: 'HOT!' };
      }
      if (this.temperature >= this.targetMin * 0.48) {
        return { code: 'HEATING', color: '#ff7417', label: 'HEATING' };
      }
      return { code: 'COLD', color: '#55c8ed', label: 'COLD' };
    }

    isInTarget() {
      return this.temperature >= this.targetMin && this.temperature <= this.targetMax;
    }

    isOverheatedFailure() {
      return this.temperature >= this.meltdownTemp || this.criticalHoldTime >= 4.0;
    }

    update(dt, gearsById) {
      this.flamePhase += dt * (4 + (this.temperature / this.maxTemp) * 7);
      this.heatFlash = Math.max(0, this.heatFlash - dt * 2.5);

      // Passive cooling
      let netCooling = this.coolingRate;

      // Coupled spinning gear gently retains forge warmth
      if (this.linkedGearId) {
        const gear = gearsById[this.linkedGearId];
        if (gear && gear.angularVelocity >= gear.syncThreshold) {
          netCooling = Math.max(0.6, netCooling - this.passiveGearHeat);
        }
      }

      this.temperature = Math.max(this.minTemp, this.temperature - netCooling * dt);

      if (this.temperature >= this.criticalTemp) {
        this.criticalHoldTime += dt;
      } else {
        this.criticalHoldTime = Math.max(0, this.criticalHoldTime - dt * 1.5);
      }
    }

    draw(ctx) {
      const { x, y, radius, temperature, maxTemp, targetMin, targetMax, flamePhase, heatFlash } = this;
      const state = this.getStateInfo();
      const fillRatio = HB.Physics.clamp(temperature / maxTemp, 0, 1);

      ctx.save();
      ctx.translate(x, y);

      // Outer forge glow
      const glowRadius = radius + 16 + Math.sin(flamePhase) * 3;
      const glowGrad = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, glowRadius);
      glowGrad.addColorStop(0, `${state.color}66`);
      glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Cast-iron & bronze hearth ring
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#202227';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = state.code === 'TARGET' ? '#facc15' : '#a66a36';
      ctx.stroke();

      // Inner crucible coal bed
      ctx.beginPath();
      ctx.arc(0, 0, radius - 7, 0, Math.PI * 2);
      const coalGrad = ctx.createRadialGradient(0, 4, 2, 0, 0, radius - 7);
      coalGrad.addColorStop(0, state.color);
      coalGrad.addColorStop(0.65, '#3b1f14');
      coalGrad.addColorStop(1, '#181a1f');
      ctx.fillStyle = coalGrad;
      ctx.fill();

      // Animated procedural flames proportional to temperature
      const flameCount = 5;
      const flameHeight = 10 + fillRatio * 24 + heatFlash * 6;
      for (let i = 0; i < flameCount; i++) {
        const offsetAngle = (i - (flameCount - 1) / 2) * 0.36;
        const sway = Math.sin(flamePhase + i * 1.4) * 4;
        const tipX = Math.sin(offsetAngle) * 18 + sway;
        const tipY = -flameHeight + Math.abs(i - 2) * 4;
        ctx.beginPath();
        ctx.moveTo(tipX - 8, 12);
        ctx.quadraticCurveTo(tipX + sway * 0.4, tipY * 0.45, tipX, tipY);
        ctx.quadraticCurveTo(tipX - sway * 0.3, tipY * 0.45, tipX + 8, 12);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? state.color : '#ffe17d';
        ctx.globalAlpha = 0.78;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Vertical temperature bar to the right of the hearth
      const barX = radius + 12;
      const barY = -radius + 6;
      const barW = 10;
      const barH = (radius - 6) * 2;

      ctx.fillStyle = '#181a1f';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.strokeStyle = '#555c68';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(barX, barY, barW, barH);

      // Target zone band on bar
      const tMinY = barY + barH * (1 - targetMax / maxTemp);
      const tMaxY = barY + barH * (1 - targetMin / maxTemp);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.fillRect(barX + 1, tMinY, barW - 2, Math.max(4, tMaxY - tMinY));

      // Current fill
      const filledH = barH * fillRatio;
      ctx.fillStyle = state.color;
      ctx.fillRect(barX + 1.5, barY + barH - filledH, barW - 3, filledH);

      // Labels
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f3efe6';
      ctx.fillText(this.label, 0, radius + 19);

      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillStyle = state.color;
      ctx.fillText(`${Math.round(temperature)}° (${targetMin}°-${targetMax}°)`, 0, radius + 34);

      if (state.code === 'TARGET') {
        ctx.font = '800 10px "Segoe UI", sans-serif';
        ctx.fillStyle = '#facc15';
        ctx.fillText('STABLE', 0, -radius - 10);
      } else if (state.code === 'CRITICAL') {
        ctx.font = '800 10px "Segoe UI", sans-serif';
        ctx.fillStyle = '#e94b4b';
        ctx.fillText('OVERHEAT!', 0, -radius - 10);
      }

      ctx.restore();
    }
  }

  HB.Hearth = Hearth;
})(window);
