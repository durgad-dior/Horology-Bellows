(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  const Physics = {
    clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    },

    lerp(a, b, t) {
      return a + (b - a) * t;
    },

    distance(x1, y1, x2, y2) {
      return Math.hypot(x2 - x1, y2 - y1);
    },

    pointInCircle(px, py, cx, cy, radius) {
      return Math.hypot(px - cx, py - cy) <= radius;
    },

    pointToSegmentDistance(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const projX = x1 + t * dx;
      const projY = y1 + t * dy;
      return Math.hypot(px - projX, py - projY);
    },

    segmentIntersectsCircle(x1, y1, x2, y2, cx, cy, r) {
      return this.pointToSegmentDistance(cx, cy, x1, y1, x2, y2) <= r;
    },

    pointAlongPolyline(points, progress) {
      if (!points || points.length === 0) return { x: 0, y: 0 };
      if (points.length === 1) return { x: points[0].x, y: points[0].y };

      const segLengths = [];
      let total = 0;
      for (let i = 0; i < points.length - 1; i++) {
        const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
        segLengths.push(len);
        total += len;
      }

      if (total <= 0.0001) return { x: points[0].x, y: points[0].y };
      const target = this.clamp(progress, 0, 1) * total;
      let accum = 0;
      for (let i = 0; i < segLengths.length; i++) {
        const len = segLengths[i];
        if (accum + len >= target || i === segLengths.length - 1) {
          const localT = len > 0 ? (target - accum) / len : 0;
          return {
            x: this.lerp(points[i].x, points[i + 1].x, localT),
            y: this.lerp(points[i].y, points[i + 1].y, localT),
          };
        }
        accum += len;
      }
      return { x: points[points.length - 1].x, y: points[points.length - 1].y };
    },
  };

  HB.Physics = Physics;
})(window);
