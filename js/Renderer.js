(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  const VIRTUAL_W = 1000;
  const VIRTUAL_H = 620;

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.viewTransform = { scale: 1, offsetX: 0, offsetY: 0 };
      this.bgGears = this.createBackgroundGears();
      this.resize();
    }

    createBackgroundGears() {
      return [
        { x: 180, y: 140, r: 95, teeth: 18, speed: 0.16, dir: 1 },
        { x: 820, y: 150, r: 105, teeth: 20, speed: 0.14, dir: -1 },
        { x: 500, y: 310, r: 165, teeth: 28, speed: 0.08, dir: 1 },
        { x: 210, y: 490, r: 85, teeth: 16, speed: 0.2, dir: -1 },
        { x: 790, y: 485, r: 90, teeth: 16, speed: 0.18, dir: 1 },
      ];
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = Math.max(1, Math.floor(rect.width));
      this.height = Math.max(1, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);

      // Leave gentle vertical margin for top/bottom HUD strips
      const padTop = this.width < 720 ? 84 : 68;
      const padBottom = this.width < 720 ? 56 : 52;
      const availW = Math.max(200, this.width - 20);
      const availH = Math.max(200, this.height - padTop - padBottom);
      const scale = Math.min(availW / VIRTUAL_W, availH / VIRTUAL_H);

      this.viewTransform = {
        scale,
        offsetX: (this.width - VIRTUAL_W * scale) * 0.5,
        offsetY: padTop + (availH - VIRTUAL_H * scale) * 0.5,
      };
    }

    screenToVirtual(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const { scale, offsetX, offsetY } = this.viewTransform;
      return {
        x: (sx - offsetX) / scale,
        y: (sy - offsetY) / scale,
      };
    }

    drawAmbientWatchwork(ctx, time, isMenu) {
      ctx.save();
      // Abandoned industrial chamber vignette
      const bgGrad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      bgGrad.addColorStop(0, '#26313a');
      bgGrad.addColorStop(0.48, '#171d22');
      bgGrad.addColorStop(0.82, '#10151a');
      bgGrad.addColorStop(1, '#080a0d');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Transform into virtual space for consistent chamber framing
      const { scale, offsetX, offsetY } = this.viewTransform;
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      this.drawRuinedChamber(ctx, time, isMenu);

      // Pocket watch bezel frame remains as the gameplay field boundary
      this.drawPocketWatchCase(ctx, time);
      ctx.restore();

      this.drawCinematicBackgroundGrade(ctx);
    }

    drawCinematicBackgroundGrade(ctx) {
      ctx.save();

      const coolGrade = ctx.createLinearGradient(0, 0, 0, this.height);
      coolGrade.addColorStop(0, 'rgba(24, 34, 43, 0.075)');
      coolGrade.addColorStop(0.52, 'rgba(19, 27, 34, 0.095)');
      coolGrade.addColorStop(1, 'rgba(10, 14, 18, 0.12)');
      ctx.fillStyle = coolGrade;
      ctx.fillRect(0, 0, this.width, this.height);

      const warmEdge = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.82,
        0,
        this.width * 0.5,
        this.height * 0.82,
        this.width * 0.56
      );
      warmEdge.addColorStop(0, 'rgba(119, 82, 52, 0.022)');
      warmEdge.addColorStop(0.55, 'rgba(93, 65, 45, 0.012)');
      warmEdge.addColorStop(1, 'rgba(66, 48, 37, 0)');
      ctx.fillStyle = warmEdge;
      ctx.fillRect(0, 0, this.width, this.height);

      const vignette = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        Math.min(this.width, this.height) * 0.18,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      vignette.addColorStop(0, 'rgba(4, 6, 8, 0)');
      vignette.addColorStop(0.55, 'rgba(4, 6, 8, 0.008)');
      vignette.addColorStop(0.8, 'rgba(4, 6, 8, 0.045)');
      vignette.addColorStop(1, 'rgba(4, 6, 8, 0.12)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.restore();
    }

    drawAnimatedFog(ctx, time) {
      ctx.save();

      // Keep atmospheric drift mostly outside the central play chamber.
      ctx.beginPath();
      ctx.rect(24, 18, VIRTUAL_W - 48, VIRTUAL_H - 36);
      ctx.clip();

      const fogLayers = [
        { y: 116, amp: 18, speed: 0.035, alpha: 0.018, scale: 1.04 },
        { y: 168, amp: 26, speed: 0.026, alpha: 0.022, scale: 0.92 },
        { y: 216, amp: 20, speed: 0.041, alpha: 0.016, scale: 1.12 },
        { y: 288, amp: 30, speed: 0.021, alpha: 0.020, scale: 1.18 },
        { y: 374, amp: 24, speed: 0.032, alpha: 0.032, scale: 1.08 },
        { y: 452, amp: 34, speed: 0.018, alpha: 0.040, scale: 1.25 },
      ];

      for (let i = 0; i < fogLayers.length; i++) {
        const layer = fogLayers[i];
        const drift = Math.sin(time * layer.speed + i * 1.27) * layer.amp;
        const reverseDrift = Math.cos(time * layer.speed * 0.67 + i * 0.83) * layer.amp * 0.55;
        const centerX = 500 + drift;
        const radiusX = 300 * layer.scale;
        const radiusY = 34 + i * 3;

        const fog = ctx.createRadialGradient(
          centerX + reverseDrift,
          layer.y,
          12,
          centerX + reverseDrift,
          layer.y,
          radiusX
        );
        fog.addColorStop(0, `rgba(137, 151, 158, ${layer.alpha * 1.45})`);
        fog.addColorStop(0.38, `rgba(121, 137, 145, ${layer.alpha})`);
        fog.addColorStop(0.72, `rgba(96, 112, 120, ${layer.alpha * 0.48})`);
        fog.addColorStop(1, 'rgba(96, 112, 120, 0)');

        ctx.save();
        ctx.translate(centerX + reverseDrift, layer.y);
        ctx.scale(radiusX / radiusY, 1);
        ctx.translate(-(centerX + reverseDrift), -layer.y);
        ctx.fillStyle = fog;
        ctx.beginPath();
        ctx.ellipse(
          centerX + reverseDrift,
          layer.y,
          radiusY,
          radiusY * 0.72,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    drawRuinedChamber(ctx, time, isMenu) {
      ctx.save();

      // Desaturated masonry blocks and ageing plaster
      ctx.fillStyle = 'rgba(16, 19, 22, 0.82)';
      ctx.fillRect(24, 18, VIRTUAL_W - 48, VIRTUAL_H - 36);

      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = '#73808a';
      ctx.lineWidth = 1;
      for (let y = 40; y < VIRTUAL_H; y += 54) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(VIRTUAL_W - 24, y);
        ctx.stroke();
        for (let x = ((y / 54) % 2) * 62 + 42; x < VIRTUAL_W; x += 124) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 54);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      this.drawDistantRuins(ctx);
      this.drawAbandonedHouse(ctx);
      this.drawEerieForest(ctx);
      this.drawDistantMoonlight(ctx, time);

      // Tall boarded-over windows at each side
      this.drawHauntedWindow(ctx, 82, 105, 116, 210, time);
      this.drawHauntedWindow(ctx, VIRTUAL_W - 198, 105, 116, 210, time);

      // Crumbling arch and fractured wall edges
      ctx.save();
      ctx.beginPath();
      ctx.arc(500, 318, 280, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(105, 116, 124, 0.16)';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(25, 28, 31, 0.88)';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.restore();

      // Exposed dormant machinery silhouettes
      ctx.globalAlpha = isMenu ? 0.22 : 0.12;
      for (const g of this.bgGears) {
        this.drawSimpleGearSilhouette(ctx, g.x, g.y, g.r, g.teeth, time * g.speed * g.dir, '#6b7180');
      }
      ctx.globalAlpha = 1;

      // Hanging chains, rust marks, and abandoned pipework
      this.drawDecayMarks(ctx);

      this.drawAnimatedFog(ctx, time);

      // Thin ground fog and drifting dust
      const fogDrift = Math.sin(time * 0.18) * 28;
      const fog = ctx.createLinearGradient(0, 470, 0, 590);
      fog.addColorStop(0, 'rgba(112, 128, 137, 0)');
      fog.addColorStop(0.55, 'rgba(112, 128, 137, 0.055)');
      fog.addColorStop(1, 'rgba(112, 128, 137, 0.12)');
      ctx.fillStyle = fog;
      ctx.beginPath();
      ctx.moveTo(70 + fogDrift, 520);
      ctx.bezierCurveTo(260, 480, 410, 560, 580, 510);
      ctx.bezierCurveTo(730, 470, 860, 548, 930 - fogDrift, 520);
      ctx.lineTo(930, 590);
      ctx.lineTo(70, 590);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(151, 160, 164, 0.20)';
      for (let i = 0; i < 14; i++) {
        const seed = i * 91.73;
        const drift = time * (0.8 + (i % 4) * 0.4) + Math.sin(time * 0.12 + i) * 5;
        const x = (seed + drift + VIRTUAL_W) % VIRTUAL_W;
        const y = 70 + ((seed * 1.7 + time * (1.4 + (i % 3) * 0.5)) % 440);
        ctx.beginPath();
        ctx.arc(x, y, i % 4 === 0 ? 0.95 : 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    drawDistantRuins(ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(7, 10, 13, 0.38)';

      // Left ruined structure
      ctx.beginPath();
      ctx.moveTo(24, 350);
      ctx.lineTo(24, 175);
      ctx.lineTo(48, 175);
      ctx.lineTo(48, 142);
      ctx.lineTo(82, 142);
      ctx.lineTo(82, 188);
      ctx.lineTo(112, 188);
      ctx.lineTo(112, 158);
      ctx.lineTo(138, 158);
      ctx.lineTo(138, 205);
      ctx.lineTo(178, 205);
      ctx.lineTo(178, 126);
      ctx.lineTo(188, 126);
      ctx.lineTo(188, 112);
      ctx.lineTo(198, 112);
      ctx.lineTo(198, 126);
      ctx.lineTo(224, 126);
      ctx.lineTo(224, 190);
      ctx.lineTo(260, 190);
      ctx.lineTo(260, 350);
      ctx.closePath();
      ctx.fill();

      // Right ruined structure
      ctx.beginPath();
      ctx.moveTo(740, 350);
      ctx.lineTo(740, 198);
      ctx.lineTo(770, 198);
      ctx.lineTo(770, 148);
      ctx.lineTo(796, 148);
      ctx.lineTo(796, 124);
      ctx.lineTo(806, 124);
      ctx.lineTo(806, 148);
      ctx.lineTo(842, 148);
      ctx.lineTo(842, 188);
      ctx.lineTo(872, 188);
      ctx.lineTo(872, 154);
      ctx.lineTo(912, 154);
      ctx.lineTo(912, 188);
      ctx.lineTo(952, 188);
      ctx.lineTo(952, 350);
      ctx.closePath();
      ctx.fill();

      // Low distant blocks and broken roofline across the horizon
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = '#090c0f';
      ctx.fillRect(210, 224, 92, 126);
      ctx.fillRect(298, 248, 116, 102);
      ctx.fillRect(412, 220, 176, 130);
      ctx.fillRect(586, 244, 154, 106);

      ctx.beginPath();
      ctx.moveTo(210, 224);
      ctx.lineTo(226, 224);
      ctx.lineTo(226, 206);
      ctx.lineTo(238, 206);
      ctx.lineTo(238, 224);
      ctx.lineTo(258, 224);
      ctx.lineTo(258, 198);
      ctx.lineTo(272, 198);
      ctx.lineTo(272, 224);
      ctx.lineTo(302, 224);
      ctx.lineTo(302, 248);
      ctx.lineTo(210, 248);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(412, 220);
      ctx.lineTo(436, 220);
      ctx.lineTo(436, 198);
      ctx.lineTo(450, 198);
      ctx.lineTo(450, 220);
      ctx.lineTo(482, 220);
      ctx.lineTo(482, 188);
      ctx.lineTo(496, 188);
      ctx.lineTo(496, 220);
      ctx.lineTo(588, 220);
      ctx.lineTo(588, 244);
      ctx.lineTo(412, 244);
      ctx.closePath();
      ctx.fill();

      // Sparse abandoned window voids
      ctx.fillStyle = 'rgba(113, 129, 137, 0.10)';
      for (const [x, y] of [
        [62, 202], [62, 244], [94, 202], [150, 218],
        [760, 216], [760, 258], [824, 214], [902, 218],
        [238, 272], [330, 278], [438, 260], [478, 260],
        [622, 274], [674, 274],
      ]) {
        ctx.fillRect(x, y, 10, 18);
      }

      // A few steady, dim windows add life without pulling focus.
      this.drawDistantWindowLight(ctx, 63, 203, 8, 15, 'amber');
      this.drawDistantWindowLight(ctx, 761, 259, 8, 15, 'blue');
      this.drawDistantWindowLight(ctx, 439, 261, 8, 15, 'amber');

      // Broken roof fragments and thin chimney shapes
      ctx.strokeStyle = 'rgba(5, 8, 10, 0.72)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(68, 142);
      ctx.lineTo(68, 96);
      ctx.moveTo(188, 112);
      ctx.lineTo(188, 82);
      ctx.moveTo(796, 124);
      ctx.lineTo(796, 78);
      ctx.moveTo(912, 154);
      ctx.lineTo(912, 118);
      ctx.moveTo(482, 188);
      ctx.lineTo(482, 158);
      ctx.stroke();

      ctx.restore();
    }

    drawAbandonedHouse(ctx) {
      ctx.save();

      // Distant two-storey house, rendered only as a low-contrast silhouette.
      ctx.fillStyle = 'rgba(8, 11, 14, 0.48)';
      ctx.beginPath();
      ctx.moveTo(590, 330);
      ctx.lineTo(590, 230);
      ctx.lineTo(626, 230);
      ctx.lineTo(626, 198);
      ctx.lineTo(682, 198);
      ctx.lineTo(682, 230);
      ctx.lineTo(718, 230);
      ctx.lineTo(718, 330);
      ctx.closePath();
      ctx.fill();

      // Collapsed gabled roof with one missing roof section.
      ctx.beginPath();
      ctx.moveTo(576, 232);
      ctx.lineTo(654, 158);
      ctx.lineTo(732, 232);
      ctx.lineTo(716, 232);
      ctx.lineTo(654, 178);
      ctx.lineTo(604, 232);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(8, 11, 14, 0.62)';
      ctx.beginPath();
      ctx.moveTo(604, 232);
      ctx.lineTo(654, 178);
      ctx.lineTo(670, 192);
      ctx.lineTo(644, 232);
      ctx.closePath();
      ctx.fill();

      // Weathered chimney and leaning extension.
      ctx.fillRect(688, 146, 18, 78);
      ctx.beginPath();
      ctx.moveTo(686, 146);
      ctx.lineTo(708, 146);
      ctx.lineTo(708, 140);
      ctx.lineTo(686, 140);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(718, 258);
      ctx.lineTo(764, 258);
      ctx.lineTo(764, 330);
      ctx.lineTo(718, 330);
      ctx.closePath();
      ctx.fill();

      // Dark windows with broken mullions and board-like voids.
      ctx.fillStyle = 'rgba(2, 5, 7, 0.82)';
      ctx.fillRect(606, 248, 34, 42);
      ctx.fillRect(668, 248, 34, 42);
      ctx.fillRect(730, 274, 22, 34);

      this.drawDistantWindowLight(ctx, 607, 249, 15, 17, 'amber');
      this.drawDistantWindowLight(ctx, 686, 249, 12, 17, 'blue');

      ctx.strokeStyle = 'rgba(93, 108, 115, 0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(623, 248);
      ctx.lineTo(623, 290);
      ctx.moveTo(606, 268);
      ctx.lineTo(640, 268);
      ctx.moveTo(685, 248);
      ctx.lineTo(685, 290);
      ctx.moveTo(668, 268);
      ctx.lineTo(702, 268);
      ctx.moveTo(741, 274);
      ctx.lineTo(741, 308);
      ctx.stroke();

      // A heavily boarded lower door and a few damaged shutters.
      ctx.fillStyle = 'rgba(3, 6, 8, 0.88)';
      ctx.fillRect(647, 300, 34, 30);
      ctx.strokeStyle = 'rgba(77, 68, 58, 0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(647, 309);
      ctx.lineTo(681, 300);
      ctx.moveTo(647, 321);
      ctx.lineTo(681, 312);
      ctx.moveTo(606, 248);
      ctx.lineTo(640, 290);
      ctx.moveTo(668, 290);
      ctx.lineTo(702, 248);
      ctx.stroke();

      // Cracks, missing plaster and sparse moss-like weathering.
      ctx.strokeStyle = 'rgba(92, 103, 107, 0.10)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(632, 218);
      ctx.lineTo(628, 232);
      ctx.lineTo(634, 244);
      ctx.moveTo(706, 218);
      ctx.lineTo(710, 238);
      ctx.lineTo(704, 258);
      ctx.moveTo(594, 268);
      ctx.lineTo(601, 284);
      ctx.lineTo(596, 304);
      ctx.stroke();

      ctx.restore();
    }

    drawDistantWindowLight(ctx, x, y, w, h, tone) {
      const color = tone === 'amber'
        ? { glow: 'rgba(160, 119, 68, 0.10)', core: 'rgba(181, 139, 82, 0.19)' }
        : { glow: 'rgba(104, 132, 150, 0.08)', core: 'rgba(124, 151, 167, 0.15)' };
      const halo = ctx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.5,
        1,
        x + w * 0.5,
        y + h * 0.5,
        Math.max(w, h) * 1.6
      );
      halo.addColorStop(0, color.glow);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - w * 0.8, y - h * 0.55, w * 2.6, h * 2.1);

      const pane = ctx.createLinearGradient(x, y, x + w, y + h);
      pane.addColorStop(0, color.core);
      pane.addColorStop(1, color.glow);
      ctx.fillStyle = pane;
      ctx.fillRect(x, y, w, h);
    }

    drawEerieForest(ctx) {
      ctx.save();

      // Farthest woodland: soft vertical forms vanish into the horizon.
      ctx.fillStyle = 'rgba(8, 13, 16, 0.30)';
      ctx.beginPath();
      ctx.moveTo(24, 410);
      ctx.lineTo(24, 238);
      for (let x = 24; x <= 976; x += 18) {
        const n = ((x * 17) % 37) / 37;
        ctx.lineTo(x, 214 + n * 92);
      }
      ctx.lineTo(976, 410);
      ctx.closePath();
      ctx.fill();

      const drawBareTree = (x, baseY, height, trunkWidth, alpha, lean, branches) => {
        ctx.save();
        ctx.strokeStyle = `rgba(5, 9, 11, ${alpha})`;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.lineWidth = trunkWidth;
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.bezierCurveTo(
          x + lean * 0.12,
          baseY - height * 0.35,
          x + lean * 0.72,
          baseY - height * 0.72,
          x + lean,
          baseY - height
        );
        ctx.stroke();

        ctx.lineWidth = Math.max(1.5, trunkWidth * 0.38);
        for (const branch of branches) {
          const startY = baseY - height * branch.y;
          const startX = x + lean * branch.y * 0.72;
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.bezierCurveTo(
            startX + branch.side * branch.length * 0.32,
            startY - branch.length * 0.12,
            startX + branch.side * branch.length * 0.72,
            startY - branch.length * 0.48,
            startX + branch.side * branch.length,
            startY - branch.length * 0.58
          );
          ctx.stroke();

          ctx.lineWidth = Math.max(1, trunkWidth * 0.16);
          ctx.beginPath();
          ctx.moveTo(
            startX + branch.side * branch.length * 0.56,
            startY - branch.length * 0.34
          );
          ctx.quadraticCurveTo(
            startX + branch.side * branch.length * 0.72,
            startY - branch.length * 0.62,
            startX + branch.side * branch.length * 0.94,
            startY - branch.length * 0.76
          );
          ctx.stroke();
          ctx.lineWidth = Math.max(1.5, trunkWidth * 0.38);
        }
        ctx.restore();
      };

      // Pale, distant trunks create a misty middle layer.
      for (let i = 0; i < 18; i++) {
        const x = 34 + i * 55 + ((i * 23) % 31);
        const height = 145 + ((i * 47) % 76);
        const lean = (i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 4);
        drawBareTree(
          x,
          390,
          height,
          2.2,
          0.16,
          lean,
          [
            { y: 0.58, side: i % 2 === 0 ? -1 : 1, length: 35 },
            { y: 0.72, side: i % 3 === 0 ? -1 : 1, length: 29 },
          ]
        );
      }

      // Darker foreground forest at the extreme sides, kept away from the play frame.
      const leftBranches = [
        { y: 0.46, side: -1, length: 72 },
        { y: 0.60, side: 1, length: 62 },
        { y: 0.72, side: -1, length: 54 },
        { y: 0.84, side: 1, length: 38 },
      ];
      const rightBranches = [
        { y: 0.44, side: 1, length: 74 },
        { y: 0.58, side: -1, length: 64 },
        { y: 0.71, side: 1, length: 52 },
        { y: 0.82, side: -1, length: 40 },
      ];
      drawBareTree(72, 430, 326, 8, 0.34, 34, leftBranches);
      drawBareTree(132, 432, 278, 6, 0.24, -24, leftBranches);
      drawBareTree(928, 430, 318, 8, 0.34, -36, rightBranches);
      drawBareTree(870, 432, 268, 6, 0.24, 26, rightBranches);

      // Very subtle ground mist softens the tree roots.
      const forestMist = ctx.createLinearGradient(0, 350, 0, 430);
      forestMist.addColorStop(0, 'rgba(104, 121, 128, 0)');
      forestMist.addColorStop(0.65, 'rgba(104, 121, 128, 0.035)');
      forestMist.addColorStop(1, 'rgba(104, 121, 128, 0.08)');
      ctx.fillStyle = forestMist;
      ctx.fillRect(24, 350, 952, 80);

      ctx.restore();
    }

    drawDistantMoonlight(ctx, time) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // The glow is strongest around the distant skyline and fades before the play chamber.
      const shimmer = Math.sin(time * 0.08) * 0.012;
      const distantGlow = ctx.createRadialGradient(500, 185, 20, 500, 185, 390);
      distantGlow.addColorStop(0, `rgba(159, 184, 196, ${0.075 + shimmer})`);
      distantGlow.addColorStop(0.32, 'rgba(128, 154, 168, 0.045)');
      distantGlow.addColorStop(0.68, 'rgba(91, 112, 124, 0.018)');
      distantGlow.addColorStop(1, 'rgba(70, 86, 96, 0)');
      ctx.fillStyle = distantGlow;
      ctx.fillRect(100, 18, 800, 390);

      // Cool rim light on the outer ruins and tall trees only.
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(153, 174, 184, 0.055)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48, 175);
      ctx.lineTo(48, 142);
      ctx.lineTo(82, 142);
      ctx.moveTo(178, 205);
      ctx.lineTo(178, 126);
      ctx.lineTo(188, 112);
      ctx.lineTo(198, 126);
      ctx.moveTo(740, 198);
      ctx.lineTo(770, 148);
      ctx.lineTo(796, 124);
      ctx.moveTo(912, 188);
      ctx.lineTo(912, 154);
      ctx.lineTo(952, 188);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(145, 166, 178, 0.065)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(72, 430);
      ctx.bezierCurveTo(88, 330, 106, 202, 106, 104);
      ctx.moveTo(928, 430);
      ctx.bezierCurveTo(912, 330, 894, 198, 892, 112);
      ctx.stroke();

      ctx.restore();

      // Soft shadow projection beneath the distant skyline.
      ctx.save();
      ctx.fillStyle = 'rgba(4, 7, 9, 0.08)';
      ctx.beginPath();
      ctx.moveTo(24, 350);
      ctx.bezierCurveTo(220, 332, 330, 378, 500, 348);
      ctx.bezierCurveTo(680, 318, 820, 378, 976, 350);
      ctx.lineTo(976, 430);
      ctx.lineTo(24, 430);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawHauntedWindow(ctx, x, y, w, h, time) {
      ctx.save();

      // Deep midnight sky, naturally graded from blue-grey zenith to near-black horizon.
      const sky = ctx.createLinearGradient(x, y, x, y + h);
      sky.addColorStop(0, '#101923');
      sky.addColorStop(0.45, '#1b2730');
      sky.addColorStop(0.78, '#26333b');
      sky.addColorStop(1, '#11171c');
      ctx.fillStyle = sky;
      ctx.fillRect(x, y, w, h);

      // A restrained moon glow with no saturated or bright highlight.
      const moonX = x + w * (x < 500 ? 0.68 : 0.32);
      const moonY = y + h * 0.24;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 2, moonX, moonY, w * 0.38);
      moonGlow.addColorStop(0, 'rgba(178, 188, 188, 0.26)');
      moonGlow.addColorStop(0.18, 'rgba(155, 170, 174, 0.12)');
      moonGlow.addColorStop(1, 'rgba(126, 145, 154, 0)');
      ctx.fillStyle = moonGlow;
      ctx.fillRect(x, y, w, h);

      ctx.beginPath();
      ctx.arc(moonX, moonY, w * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(183, 191, 190, 0.16)';
      ctx.fill();

      // Broad, overlapping storm-cloud bands move very slowly behind the panes.
      const cloudShift = Math.sin(time * 0.035) * w * 0.08;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();

      ctx.fillStyle = 'rgba(47, 58, 66, 0.58)';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.2 + cloudShift, y + h * 0.42);
      ctx.bezierCurveTo(x + w * 0.05 + cloudShift, y + h * 0.31, x + w * 0.16 + cloudShift, y + h * 0.38, x + w * 0.31 + cloudShift, y + h * 0.32);
      ctx.bezierCurveTo(x + w * 0.46 + cloudShift, y + h * 0.24, x + w * 0.62 + cloudShift, y + h * 0.35, x + w * 0.72 + cloudShift, y + h * 0.32);
      ctx.bezierCurveTo(x + w * 0.92 + cloudShift, y + h * 0.27, x + w * 1.12 + cloudShift, y + h * 0.38, x + w * 1.2 + cloudShift, y + h * 0.43);
      ctx.lineTo(x + w * 1.2 + cloudShift, y + h * 0.58);
      ctx.bezierCurveTo(x + w * 0.85 + cloudShift, y + h * 0.52, x + w * 0.55 + cloudShift, y + h * 0.61, x + w * 0.22 + cloudShift, y + h * 0.55);
      ctx.bezierCurveTo(x + w * 0.02 + cloudShift, y + h * 0.52, x - w * 0.12 + cloudShift, y + h * 0.57, x - w * 0.2 + cloudShift, y + h * 0.42);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(67, 78, 85, 0.30)';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.15 - cloudShift * 0.5, y + h * 0.70);
      ctx.bezierCurveTo(x + w * 0.12 - cloudShift * 0.5, y + h * 0.61, x + w * 0.27 - cloudShift * 0.5, y + h * 0.69, x + w * 0.42 - cloudShift * 0.5, y + h * 0.63);
      ctx.bezierCurveTo(x + w * 0.58 - cloudShift * 0.5, y + h * 0.58, x + w * 0.79 - cloudShift * 0.5, y + h * 0.68, x + w * 1.12 - cloudShift * 0.5, y + h * 0.62);
      ctx.lineTo(x + w * 1.12 - cloudShift * 0.5, y + h * 0.82);
      ctx.bezierCurveTo(x + w * 0.72 - cloudShift * 0.5, y + h * 0.78, x + w * 0.35 - cloudShift * 0.5, y + h * 0.86, x - w * 0.15 - cloudShift * 0.5, y + h * 0.78);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      ctx.strokeStyle = 'rgba(96, 107, 114, 0.38)';
      ctx.lineWidth = 7;
      ctx.strokeRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(111, 122, 128, 0.34)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.5, y + h);
      ctx.moveTo(x, y + h * 0.52);
      ctx.lineTo(x + w, y + h * 0.52);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(43, 38, 32, 0.9)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(x - 4, y + h * 0.22);
      ctx.lineTo(x + w + 4, y + h * 0.15);
      ctx.moveTo(x - 4, y + h * 0.76);
      ctx.lineTo(x + w + 4, y + h * 0.68);
      ctx.stroke();
      ctx.restore();
    }

    drawDecayMarks(ctx) {
      ctx.save();
      ctx.strokeStyle = 'rgba(88, 76, 62, 0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(42, 38);
      ctx.lineTo(42, 238);
      ctx.moveTo(VIRTUAL_W - 42, 38);
      ctx.lineTo(VIRTUAL_W - 42, 238);
      ctx.stroke();

      ctx.lineWidth = 1.5;
      for (const cx of [42, VIRTUAL_W - 42]) {
        for (let cy = 70; cy < 220; cy += 38) {
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = 'rgba(94, 104, 110, 0.22)';
      ctx.beginPath();
      ctx.moveTo(24, 354);
      ctx.bezierCurveTo(130, 330, 150, 380, 270, 350);
      ctx.moveTo(VIRTUAL_W - 24, 354);
      ctx.bezierCurveTo(870, 330, 850, 380, 730, 350);
      ctx.stroke();

      // Subtle cracks
      ctx.strokeStyle = 'rgba(5, 7, 9, 0.58)';
      ctx.lineWidth = 1.2;
      const cracks = [
        [118, 340, [[118, 340], [126, 360], [119, 379], [132, 397]]],
        [882, 340, [[882, 340], [874, 360], [881, 379], [868, 397]]],
      ];
      for (const [, , points] of cracks) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawPocketWatchCase(ctx, time) {
      ctx.save();
      // Outer dark metal frame plate
      ctx.beginPath();
      ctx.roundRect(24, 18, VIRTUAL_W - 48, VIRTUAL_H - 36, 48);
      ctx.fillStyle = 'rgba(18, 21, 25, 0.82)';
      ctx.fill();

      this.drawWeatheredGround(ctx);
      this.drawForegroundSilhouettes(ctx);
      this.drawAbandonedSetDressing(ctx);
      this.drawDistantRain(ctx, time);

      ctx.lineWidth = 5;
      ctx.strokeStyle = '#53616b';
      ctx.stroke();

      // Inner desaturated steel trim
      ctx.beginPath();
      ctx.roundRect(34, 28, VIRTUAL_W - 68, VIRTUAL_H - 56, 40);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(139, 151, 158, 0.28)';
      ctx.stroke();

      // Corner brass rivets
      const corners = [
        [52, 46],
        [VIRTUAL_W - 52, 46],
        [52, VIRTUAL_H - 46],
        [VIRTUAL_W - 52, VIRTUAL_H - 46],
      ];
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#e5b84c';
        ctx.fill();
        ctx.strokeStyle = '#4e3514';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Subtle engraved dial ring in center
      ctx.beginPath();
      ctx.arc(500, 310, 235, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(229, 184, 76, 0.08)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    drawWeatheredGround(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(24, 18, VIRTUAL_W - 48, VIRTUAL_H - 36, 48);
      ctx.clip();

      const soil = ctx.createLinearGradient(0, 448, 0, 584);
      soil.addColorStop(0, 'rgba(21, 24, 26, 0.36)');
      soil.addColorStop(0.28, 'rgba(30, 29, 27, 0.54)');
      soil.addColorStop(0.72, 'rgba(24, 23, 22, 0.68)');
      soil.addColorStop(1, 'rgba(13, 15, 17, 0.82)');
      ctx.fillStyle = soil;
      ctx.fillRect(24, 448, VIRTUAL_W - 48, 136);

      // Uneven, embedded stones rather than a hard platform edge.
      ctx.fillStyle = 'rgba(94, 91, 83, 0.10)';
      const stones = [
        [52, 481, 48, 14], [125, 526, 61, 17], [220, 494, 36, 12],
        [305, 548, 72, 16], [414, 510, 54, 13], [512, 557, 68, 17],
        [625, 492, 46, 13], [722, 535, 58, 15], [828, 500, 70, 18],
        [914, 552, 44, 13],
      ];
      for (const [x, y, w, h] of stones) {
        ctx.beginPath();
        ctx.moveTo(x, y + h * 0.35);
        ctx.lineTo(x + w * 0.18, y);
        ctx.lineTo(x + w * 0.76, y + h * 0.12);
        ctx.lineTo(x + w, y + h * 0.58);
        ctx.lineTo(x + w * 0.82, y + h);
        ctx.lineTo(x + w * 0.22, y + h * 0.86);
        ctx.closePath();
        ctx.fill();
      }

      // Fine soil striations and old, irregular fissures.
      ctx.strokeStyle = 'rgba(5, 7, 8, 0.28)';
      ctx.lineWidth = 1.4;
      const cracks = [
        [[74, 463], [82, 478], [77, 489], [91, 500]],
        [[182, 519], [194, 510], [203, 517], [219, 506]],
        [[350, 471], [344, 485], [356, 498], [348, 511]],
        [[475, 540], [488, 531], [496, 540], [511, 529]],
        [[684, 462], [674, 477], [682, 488], [671, 501]],
        [[789, 514], [800, 503], [811, 510], [824, 500]],
        [[891, 548], [880, 538], [870, 544], [858, 532]],
      ];
      for (const crack of cracks) {
        ctx.beginPath();
        ctx.moveTo(crack[0][0], crack[0][1]);
        for (let i = 1; i < crack.length; i++) {
          ctx.lineTo(crack[i][0], crack[i][1]);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(120, 116, 105, 0.065)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, 523);
      ctx.lineTo(114, 517);
      ctx.moveTo(248, 570);
      ctx.lineTo(300, 565);
      ctx.moveTo(568, 484);
      ctx.lineTo(610, 479);
      ctx.moveTo(744, 570);
      ctx.lineTo(808, 563);
      ctx.moveTo(863, 476);
      ctx.lineTo(930, 470);
      ctx.stroke();

      // Sparse grit catches only a trace of the cool ambient light.
      ctx.fillStyle = 'rgba(141, 148, 146, 0.10)';
      const grit = [
        [105, 550], [154, 475], [277, 523], [392, 570],
        [454, 484], [602, 534], [700, 566], [770, 480],
        [847, 536], [938, 514],
      ];
      for (const [x, y] of grit) {
        ctx.fillRect(x, y, 2, 1.5);
      }

      ctx.restore();
    }

    drawForegroundSilhouettes(ctx) {
      ctx.save();

      const drawGrassTuft = (x, y, height, spread, alpha) => {
        ctx.strokeStyle = `rgba(5, 8, 9, ${alpha})`;
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 7; i++) {
          const t = (i - 3) / 3;
          const tipX = x + t * spread;
          const tipY = y - height * (0.62 + (1 - Math.abs(t)) * 0.38);
          ctx.moveTo(x + t * 2, y);
          ctx.quadraticCurveTo(
            x + t * spread * 0.28,
            y - height * 0.42,
            tipX,
            tipY
          );
        }
        ctx.stroke();
      };

      // Distant low brush along the side margins.
      ctx.fillStyle = 'rgba(5, 8, 10, 0.22)';
      ctx.beginPath();
      ctx.moveTo(24, 470);
      ctx.lineTo(24, 440);
      ctx.lineTo(40, 454);
      ctx.lineTo(52, 432);
      ctx.lineTo(67, 457);
      ctx.lineTo(84, 442);
      ctx.lineTo(101, 466);
      ctx.lineTo(116, 450);
      ctx.lineTo(132, 478);
      ctx.lineTo(132, 584);
      ctx.lineTo(24, 584);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(976, 470);
      ctx.lineTo(976, 440);
      ctx.lineTo(960, 454);
      ctx.lineTo(948, 432);
      ctx.lineTo(933, 457);
      ctx.lineTo(916, 442);
      ctx.lineTo(899, 466);
      ctx.lineTo(884, 450);
      ctx.lineTo(868, 478);
      ctx.lineTo(868, 584);
      ctx.lineTo(976, 584);
      ctx.closePath();
      ctx.fill();

      // Dry grass is restricted to the outer 120 pixels, clear of level objects.
      drawGrassTuft(52, 570, 62, 24, 0.36);
      drawGrassTuft(102, 580, 48, 21, 0.28);
      drawGrassTuft(948, 570, 66, 26, 0.36);
      drawGrassTuft(898, 580, 48, 21, 0.28);

      // Thin, broken branches reach inward from the extreme edges only.
      ctx.strokeStyle = 'rgba(7, 9, 10, 0.30)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(24, 492);
      ctx.quadraticCurveTo(49, 474, 76, 482);
      ctx.lineTo(95, 469);
      ctx.moveTo(58, 480);
      ctx.lineTo(51, 462);
      ctx.moveTo(76, 482);
      ctx.lineTo(88, 496);
      ctx.moveTo(976, 492);
      ctx.quadraticCurveTo(951, 474, 924, 482);
      ctx.lineTo(905, 469);
      ctx.moveTo(942, 480);
      ctx.lineTo(949, 462);
      ctx.moveTo(924, 482);
      ctx.lineTo(912, 496);
      ctx.stroke();

      // Small, nearly black debris merges into the uneven ground.
      ctx.fillStyle = 'rgba(4, 6, 7, 0.30)';
      for (const [x, y, w, h] of [
        [29, 558, 18, 7], [74, 540, 12, 5], [108, 552, 16, 6],
        [953, 557, 19, 7], [914, 540, 12, 5], [878, 552, 16, 6],
      ]) {
        ctx.beginPath();
        ctx.ellipse(x, y, w * 0.5, h * 0.5, -0.12, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    drawAbandonedSetDressing(ctx) {
      ctx.save();

      // Fragments of old masonry remain at the outer edges of the chamber.
      ctx.fillStyle = 'rgba(7, 10, 12, 0.30)';
      ctx.beginPath();
      ctx.moveTo(30, 252);
      ctx.lineTo(58, 244);
      ctx.lineTo(63, 326);
      ctx.lineTo(54, 343);
      ctx.lineTo(66, 371);
      ctx.lineTo(58, 454);
      ctx.lineTo(31, 448);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(970, 252);
      ctx.lineTo(942, 244);
      ctx.lineTo(937, 326);
      ctx.lineTo(946, 343);
      ctx.lineTo(934, 371);
      ctx.lineTo(942, 454);
      ctx.lineTo(969, 448);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(104, 111, 111, 0.10)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(34, 294);
      ctx.lineTo(54, 288);
      ctx.lineTo(49, 312);
      ctx.moveTo(43, 382);
      ctx.lineTo(60, 390);
      ctx.lineTo(51, 409);
      ctx.moveTo(966, 294);
      ctx.lineTo(946, 288);
      ctx.lineTo(951, 312);
      ctx.moveTo(957, 382);
      ctx.lineTo(940, 390);
      ctx.lineTo(949, 409);
      ctx.stroke();

      // Collapsed fence fragments sit only in the far side margins.
      ctx.save();
      ctx.strokeStyle = 'rgba(27, 24, 21, 0.62)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(42, 460);
      ctx.lineTo(46, 514);
      ctx.moveTo(82, 451);
      ctx.lineTo(76, 514);
      ctx.moveTo(124, 463);
      ctx.lineTo(128, 516);
      ctx.moveTo(874, 464);
      ctx.lineTo(870, 516);
      ctx.moveTo(916, 451);
      ctx.lineTo(922, 514);
      ctx.moveTo(958, 461);
      ctx.lineTo(954, 516);
      ctx.stroke();

      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(36, 477);
      ctx.lineTo(62, 468);
      ctx.lineTo(90, 472);
      ctx.lineTo(111, 466);
      ctx.moveTo(72, 496);
      ctx.lineTo(103, 489);
      ctx.lineTo(135, 494);
      ctx.moveTo(866, 477);
      ctx.lineTo(892, 468);
      ctx.lineTo(920, 472);
      ctx.lineTo(941, 466);
      ctx.moveTo(865, 494);
      ctx.lineTo(897, 489);
      ctx.lineTo(928, 496);
      ctx.stroke();

      // Snapped timber ends and subtle grain marks.
      ctx.strokeStyle = 'rgba(111, 88, 65, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(45, 468);
      ctx.lineTo(51, 470);
      ctx.moveTo(79, 477);
      ctx.lineTo(72, 480);
      ctx.moveTo(123, 487);
      ctx.lineTo(130, 490);
      ctx.moveTo(875, 486);
      ctx.lineTo(868, 489);
      ctx.moveTo(918, 477);
      ctx.lineTo(925, 480);
      ctx.moveTo(957, 468);
      ctx.lineTo(950, 471);
      ctx.stroke();
      ctx.restore();

      // A broken crate and a tipped, unlit lantern-like piece of debris.
      ctx.fillStyle = 'rgba(11, 12, 12, 0.46)';
      ctx.beginPath();
      ctx.moveTo(101, 538);
      ctx.lineTo(128, 533);
      ctx.lineTo(136, 552);
      ctx.lineTo(111, 560);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(869, 548);
      ctx.lineTo(882, 534);
      ctx.lineTo(895, 548);
      ctx.lineTo(885, 558);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(94, 78, 62, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(105, 538);
      ctx.lineTo(117, 550);
      ctx.moveTo(128, 533);
      ctx.lineTo(111, 560);
      ctx.moveTo(873, 544);
      ctx.lineTo(889, 550);
      ctx.stroke();

      ctx.restore();
    }

    drawDistantRain(ctx, time) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(30, 24, VIRTUAL_W - 60, VIRTUAL_H - 48, 42);
      ctx.clip();

      ctx.lineWidth = 0.85;
      ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const speed = 34 + (i % 4) * 7;
        const seed = i * 173.7;
        const y = 28 + ((seed * 1.31 + time * speed) % 556);
        const x = 34 + ((seed + time * speed * 0.035) % 932);
        const length = 7 + (i % 3) * 2;
        ctx.strokeStyle = `rgba(132, 151, 164, ${0.045 + (i % 3) * 0.012})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2.2, y + length);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawSimpleGearSilhouette(ctx, x, y, r, teeth, angle, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const step = (Math.PI * 2) / teeth;
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        ctx.lineTo(Math.cos(a0) * (r - 6), Math.sin(a0) * (r - 6));
        ctx.lineTo(Math.cos(a0 + step * 0.25) * (r + 6), Math.sin(a0 + step * 0.25) * (r + 6));
        ctx.lineTo(Math.cos(a0 + step * 0.65) * (r + 6), Math.sin(a0 + step * 0.65) * (r + 6));
        ctx.lineTo(Math.cos(a0 + step * 0.85) * (r - 6), Math.sin(a0 + step * 0.85) * (r - 6));
      }
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    render(engineState) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const { isMenu, time, level, pulses, particles, pipeStatusMap, victoryCelebration } = engineState;
      this.drawAmbientWatchwork(ctx, time, isMenu);

      if (!level || isMenu) {
        ctx.restore();
        return;
      }

      const { scale, offsetX, offsetY } = this.viewTransform;
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      // 1. Mainspring tracks (underneath pipes)
      for (const coil of level.mainsprings) {
        coil.drawTrack(ctx);
      }

      // 2. Mechanical heat conduits (bellows -> hearths) & gear sync links
      this.drawHearthConduits(ctx, level);
      this.drawGearSyncLinks(ctx, level, time);

      // 3. Air pressure pipes (bladders -> bellows)
      this.drawAirPipes(ctx, level, pipeStatusMap, pulses);

      // 4. Diverter valves (Levels 3 & 4)
      for (const valve of level.valves) {
        this.drawValve(ctx, valve);
      }

      // 5. Gears
      for (const gear of level.gears) {
        gear.draw(ctx, time);
      }

      // 6. Hearths
      for (const hearth of level.hearths) {
        hearth.draw(ctx);
      }

      // 7. Bellows
      for (const bel of level.bellows) {
        bel.draw(ctx, level.gearsById);
      }

      // 8. Air Bladders
      for (const bladder of level.bladders) {
        bladder.draw(ctx);
      }

      // 9. Moving Slipping Mainspring Coils
      for (const coil of level.mainsprings) {
        coil.draw(ctx, time);
      }

      // 10. Sparks & steam particles
      this.drawParticles(ctx, particles);

      // 11. Level 1 interactive tutorial prompt
      if (level.config.id === 1 && engineState.levelElapsed < 14) {
        this.drawLevel1Guide(ctx, time);
      }

      // 12. Victory harmonic golden wave overlay
      if (victoryCelebration > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(500, 310, (1 - victoryCelebration) * 520 + 60, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(229, 184, 76, ${victoryCelebration * 0.85})`;
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    drawHearthConduits(ctx, level) {
      ctx.save();
      for (const bel of level.bellows) {
        const targets = [bel.hearthId, ...(bel.extraHearthIds || [])];
        for (const hid of targets) {
          const h = level.hearthsById[hid];
          if (!h) continue;
          ctx.beginPath();
          ctx.moveTo(bel.x, bel.y);
          ctx.lineTo(h.x, h.y);
          ctx.strokeStyle = bel.pumpAnim > 0.1 ? 'rgba(255, 116, 23, 0.78)' : 'rgba(166, 106, 54, 0.45)';
          ctx.lineWidth = bel.pumpAnim > 0.1 ? 7 : 5;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawGearSyncLinks(ctx, level, time) {
      ctx.save();
      for (const bel of level.bellows) {
        if (!bel.requiresSyncGearId) continue;
        const reqGear = level.gearsById[bel.requiresSyncGearId];
        if (!reqGear) continue;
        const ok = bel.canActivate(level.gearsById);
        ctx.beginPath();
        ctx.moveTo(reqGear.x, reqGear.y);
        ctx.lineTo(bel.x, bel.y);
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -time * 24;
        ctx.strokeStyle = ok ? 'rgba(229, 184, 76, 0.65)' : 'rgba(233, 75, 75, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    drawAirPipes(ctx, level, pipeStatusMap, pulses) {
      ctx.save();
      for (const pipe of level.pipes) {
        if (!pipe.points || pipe.points.length < 2) continue;
        const isActiveBranch =
          !pipe.valveId || level.valvesById[pipe.valveId].activeBranch === pipe.branch;
        const status = pipeStatusMap[pipe.id] || { blocking: false, warning: false };

        ctx.beginPath();
        ctx.moveTo(pipe.points[0].x, pipe.points[0].y);
        for (let i = 1; i < pipe.points.length; i++) {
          ctx.lineTo(pipe.points[i].x, pipe.points[i].y);
        }

        // Outer copper pipe casing
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = isActiveBranch ? 12 : 8;
        ctx.strokeStyle = status.blocking
          ? '#6f2323'
          : status.warning
          ? '#8c5319'
          : isActiveBranch
          ? '#5e3c24'
          : '#2b2f36';
        ctx.stroke();

        // Inner pressurized core
        ctx.lineWidth = isActiveBranch ? 5 : 2.5;
        ctx.strokeStyle = status.blocking
          ? '#e94b4b'
          : status.warning
          ? '#f59e0b'
          : isActiveBranch
          ? '#55c8ed'
          : 'rgba(85, 200, 237, 0.2)';
        ctx.stroke();
      }

      // Flowing cyan pressure pulses
      for (const pulse of pulses) {
        const pipe = level.pipesById[pulse.pipeId];
        if (!pipe) continue;
        const pt = HB.Physics.pointAlongPolyline(pipe.points, pulse.progress);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = pulse.blocked ? '#e94b4b' : '#8ce6ff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = pulse.blocked ? 'rgba(233, 75, 75, 0.35)' : 'rgba(85, 200, 237, 0.35)';
        ctx.fill();
      }

      ctx.restore();
    }

    drawValve(ctx, valve) {
      ctx.save();
      ctx.translate(valve.x, valve.y);

      // Diamond brass switch housing
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(22, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(-22, 0);
      ctx.closePath();
      ctx.fillStyle = valve.hovered ? '#474d58' : '#2c313a';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#e5b84c';
      ctx.stroke();

      // Switch indicator needle
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = valve.activeBranch === 0 ? '#55c8ed' : '#ff7417';
      ctx.fill();

      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e5b84c';
      ctx.fillText(valve.label, 0, -28);
      ctx.fillStyle = '#f3efe6';
      ctx.fillText(`→ ${valve.branches[valve.activeBranch]}`, 0, 36);

      ctx.restore();
    }

    drawParticles(ctx, particles) {
      ctx.save();
      for (const p of particles) {
        ctx.globalAlpha = HB.Physics.clamp(p.life / p.maxLife, 0, 1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.restore();
    }

    drawLevel1Guide(ctx, time) {
      const bob = Math.sin(time * 4) * 4;
      ctx.save();
      ctx.fillStyle = 'rgba(23, 25, 29, 0.84)';
      ctx.strokeStyle = 'rgba(229, 184, 76, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(305, 58, 390, 44, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e5b84c';
      ctx.fillText('Click West [1] & East [2] Air Bladders to heat both Hearths!', 500, 85 + bob * 0.25);
      ctx.restore();
    }
  }

  HB.Renderer = Renderer;
})(window);
