(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class Bellows {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Bellows';
      this.x = config.x;
      this.y = config.y;
      this.angle = config.angle || 0;
      this.hearthId = config.hearthId;
      this.gearId = config.gearId;
      this.heatPerPulse = config.heatPerPulse || 20;
      this.torquePerPulse = config.torquePerPulse || 1.6;
      this.requiresSyncGearId = config.requiresSyncGearId || null;
      this.syncThreshold = config.syncThreshold || 0.95;
      this.pumpAnim = 0;
      this.blockedFlash = 0;
      this.syncBlockedFlash = 0;
      this.palletAngle = 0;
    }

    canActivate(gearsById) {
      if (!this.requiresSyncGearId) return true;
      const reqGear = gearsById[this.requiresSyncGearId];
      return Boolean(reqGear && reqGear.angularVelocity >= this.syncThreshold);
    }

    activate(gearsById) {
      if (!this.canActivate(gearsById)) {
        this.syncBlockedFlash = 0.9;
        return { ok: false, reason: 'GEAR_SYNC_REQUIRED' };
      }
      this.pumpAnim = 1;
      return {
        ok: true,
        heat: this.heatPerPulse,
        torque: this.torquePerPulse,
      };
    }

    triggerBlockedFeedback() {
      this.blockedFlash = 0.8;
    }

    update(dt) {
      this.pumpAnim = Math.max(0, this.pumpAnim - dt * 3.4);
      this.blockedFlash = Math.max(0, this.blockedFlash - dt * 2.2);
      this.syncBlockedFlash = Math.max(0, this.syncBlockedFlash - dt * 2.2);
      this.palletAngle = Math.sin(this.pumpAnim * Math.PI * 2) * 0.35;
    }

    draw(ctx, gearsById) {
      const { x, y, angle, pumpAnim, blockedFlash, syncBlockedFlash } = this;
      const synced = this.canActivate(gearsById);
      const foldScale = 1 - pumpAnim * 0.28;

      ctx.save();
      ctx.translate(x, y);

      // Sync status aura
      if (!synced) {
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.strokeStyle = syncBlockedFlash > 0 ? '#e94b4b' : 'rgba(233, 75, 75, 0.55)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (pumpAnim > 0.05) {
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 116, 23, ${pumpAnim * 0.7})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.rotate(angle);

      // Escapement-pallet anchor fork at top
      ctx.save();
      ctx.translate(0, -18);
      ctx.rotate(this.palletAngle);
      ctx.strokeStyle = '#e5b84c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.lineTo(0, 4);
      ctx.lineTo(16, -8);
      ctx.stroke();
      ctx.fillStyle = '#ff7417';
      ctx.beginPath();
      ctx.arc(-16, -8, 3.5, 0, Math.PI * 2);
      ctx.arc(16, -8, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pleated bellows trapezoid
      ctx.save();
      ctx.scale(foldScale, 1);
      ctx.beginPath();
      ctx.moveTo(-22, -14);
      ctx.lineTo(18, -8);
      ctx.lineTo(18, 8);
      ctx.lineTo(-22, 14);
      ctx.closePath();
      ctx.fillStyle = blockedFlash > 0 || syncBlockedFlash > 0 ? '#6e2b2b' : '#5e3c24';
      ctx.fill();
      ctx.strokeStyle = '#b87345';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Pleats
      ctx.strokeStyle = '#d39b66';
      ctx.lineWidth = 1.4;
      for (const px of [-12, -3, 6]) {
        ctx.beginPath();
        ctx.moveTo(px, -11);
        ctx.lineTo(px, 11);
        ctx.stroke();
      }
      ctx.restore();

      // Brass nozzle pointing right along local +X
      ctx.fillStyle = '#e5b84c';
      ctx.fillRect(16, -5, 14, 10);
      ctx.strokeStyle = '#30200b';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(16, -5, 14, 10);

      // Air-flame jet when pumping
      if (pumpAnim > 0.15) {
        ctx.beginPath();
        ctx.moveTo(30, -4);
        ctx.lineTo(44 + pumpAnim * 12, 0);
        ctx.lineTo(30, 4);
        ctx.closePath();
        ctx.fillStyle = `rgba(255, 130, 40, ${pumpAnim * 0.9})`;
        ctx.fill();
      }

      ctx.restore();

      // Status caption
      ctx.save();
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      if (syncBlockedFlash > 0 || !synced) {
        ctx.fillStyle = '#e94b4b';
        ctx.fillText('NEEDS GEAR SYNC', x, y + 38);
      } else if (blockedFlash > 0) {
        ctx.fillStyle = '#e94b4b';
        ctx.fillText('PIPE JAMMED!', x, y + 38);
      } else {
        ctx.fillStyle = '#b5afa2';
        ctx.fillText(this.label, x, y + 38);
      }
      ctx.restore();
    }
  }

  HB.Bellows = Bellows;
})(window);
