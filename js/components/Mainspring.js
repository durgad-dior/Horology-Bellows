(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class Mainspring {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Mainspring Coil';
      this.waypoints = config.waypoints || [];
      this.period = config.period || 8.0; // seconds per full round-trip
      this.phaseOffset = config.phaseOffset || 0;
      this.jamRadius = config.jamRadius || 34;
      this.warningLeadTime = config.warningLeadTime || 1.5;
      this.elapsed = 0;
      this.x = this.waypoints[0] ? this.waypoints[0].x : 0;
      this.y = this.waypoints[0] ? this.waypoints[0].y : 0;
      this.futureX = this.x;
      this.futureY = this.y;
      this.rotation = 0;
    }

    getProgressAtTime(t) {
      const cycle = ((t + this.phaseOffset) % this.period) / this.period;
      // Smooth deterministic ping-pong wave (0 -> 1 -> 0)
      return 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2);
    }

    update(dt) {
      this.elapsed += dt;
      this.rotation += dt * 3.5;

      const pos = HB.Physics.pointAlongPolyline(this.waypoints, this.getProgressAtTime(this.elapsed));
      this.x = pos.x;
      this.y = pos.y;

      const futurePos = HB.Physics.pointAlongPolyline(
        this.waypoints,
        this.getProgressAtTime(this.elapsed + this.warningLeadTime)
      );
      this.futureX = futurePos.x;
      this.futureY = futurePos.y;
    }

    checkSegmentStatus(x1, y1, x2, y2) {
      const blocking = HB.Physics.segmentIntersectsCircle(x1, y1, x2, y2, this.x, this.y, this.jamRadius);
      const warning =
        !blocking &&
        HB.Physics.segmentIntersectsCircle(x1, y1, x2, y2, this.futureX, this.futureY, this.jamRadius + 10);
      return { blocking, warning };
    }

    drawTrack(ctx) {
      if (this.waypoints.length < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.waypoints[0].x, this.waypoints[0].y);
      for (let i = 1; i < this.waypoints.length; i++) {
        ctx.lineTo(this.waypoints[i].x, this.waypoints[i].y);
      }
      ctx.strokeStyle = 'rgba(233, 75, 75, 0.24)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = 'rgba(229, 184, 76, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    draw(ctx, time) {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Jam zone aura
      const pulse = 0.24 + 0.14 * Math.sin(time * 8);
      ctx.beginPath();
      ctx.arc(0, 0, this.jamRadius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(233, 75, 75, ${pulse})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(233, 75, 75, 0.78)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Spiral watch mainspring ribbon
      ctx.rotate(this.rotation);
      ctx.beginPath();
      const turns = 3.2;
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = t * turns * Math.PI * 2;
        const r = 4 + t * 18;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#ff8a5b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Center pin
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#e5b84c';
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e94b4b';
      ctx.fillText('SLIP COIL', this.x, this.y - this.jamRadius - 6);
      ctx.restore();
    }
  }

  HB.Mainspring = Mainspring;
})(window);
