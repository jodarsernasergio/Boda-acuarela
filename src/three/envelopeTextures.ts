import * as THREE from 'three';
import { WEDDING_CONFIG } from '../config/weddingConfig';

export interface PaperTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

/**
 * Cold-pressed watercolor cotton paper with organic wet-on-wet sage & misty-blue
 * edge washes and subtle paper-tooth bump relief. Zero cream/yellow tones.
 */
export function createCottonPaperTextures(maxAnisotropy: number): PaperTextureSet {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Pure cold-pressed white cotton paper base
  ctx.fillStyle = '#FAFCFB';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Soft wet-on-wet botanical watercolor blooms across envelope surface
  const blooms = [
    { x: size * 0.14, y: size * 0.16, r: size * 0.44, color: 'rgba(182, 214, 196, 0.24)' },
    { x: size * 0.86, y: size * 0.22, r: size * 0.4, color: 'rgba(189, 213, 222, 0.22)' },
    { x: size * 0.78, y: size * 0.86, r: size * 0.46, color: 'rgba(166, 204, 184, 0.22)' },
    { x: size * 0.22, y: size * 0.84, r: size * 0.38, color: 'rgba(196, 218, 210, 0.2)' },
  ];
  blooms.forEach((b) => {
    const grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.08, b.x, b.y, b.r);
    grad.addColorStop(0, b.color);
    grad.addColorStop(0.65, b.color.replace(/0\.\d+\)/, '0.09)'));
    grad.addColorStop(1, 'rgba(250, 252, 251, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  });

  // Cold-pressed paper tooth & watercolor pigment granulation
  for (let i = 0; i < 4600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const radius = 0.6 + Math.random() * 1.8;
    const light = Math.random() > 0.48;

    ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.45)' : 'rgba(155, 182, 166, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = light ? 'rgba(220, 220, 220, 0.34)' : 'rgba(60, 60, 60, 0.28)';
    bCtx.beginPath();
    bCtx.arc(x, y, radius * 1.1, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Soft watercolor edge darkening where folds catch pigment
  const edgeGrad = ctx.createRadialGradient(size / 2, size / 2, size * 0.24, size / 2, size / 2, size * 0.72);
  edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  edgeGrad.addColorStop(1, 'rgba(130, 168, 148, 0.2)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Envelope inner watercolor botanical liner.
 * Draws an immediate procedural watercolor foliage pattern synchronously so frame 0
 * is crisp, then upgrades smoothly with our hand-painted watercolor artwork asset.
 */
export function createBotanicalLinerTexture(
  maxAnisotropy: number,
  onAsyncUpdate?: () => void,
): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Cool pale-mint watercolor wash background
  ctx.fillStyle = '#ECF5F0';
  ctx.fillRect(0, 0, width, height);

  const drawWatercolorSprig = (cx: number, cy: number, scale: number, rot: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Translucent wash halo
    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
    halo.addColorStop(0, 'rgba(136, 184, 158, 0.24)');
    halo.addColorStop(1, 'rgba(236, 245, 240, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(31, 78, 61, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.quadraticCurveTo(6, 0, -4, -50);
    ctx.stroke();

    const leaves = [
      { y: 30, side: 1, len: 18 },
      { y: 16, side: -1, len: 21 },
      { y: 0, side: 1, len: 22 },
      { y: -16, side: -1, len: 20 },
      { y: -32, side: 1, len: 16 },
    ];
    leaves.forEach((leaf, idx) => {
      ctx.save();
      ctx.translate(0, leaf.y);
      ctx.rotate(leaf.side * 0.62);
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(64, 128, 100, 0.42)' : 'rgba(92, 146, 126, 0.36)';
      ctx.beginPath();
      ctx.ellipse(leaf.side * (leaf.len * 0.54), 0, leaf.len * 0.54, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  };

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const offsetX = row % 2 === 0 ? 52 : 108;
      drawWatercolorSprig(col * 130 + offsetX, row * 126 + 58, 0.92, (row + col) * 0.48);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  // Upgrade with high-resolution hand-painted watercolor liner asset
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.drawImage(img, 0, 0, width, height);
    texture.needsUpdate = true;
    onAsyncUpdate?.();
  };
  img.src = WEDDING_CONFIG.images.botanicalLiner;

  return texture;
}

/**
 * 3D Invitation Card with soft wet-on-wet botanical washes, hand-painted watercolor
 * botanical wreath crest, and editorial typography.
 */
export function createInvitationCardTexture(
  maxAnisotropy: number,
  onAsyncUpdate?: () => void,
): THREE.CanvasTexture {
  const width = 1024;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const wreathImg = new Image();
  wreathImg.crossOrigin = 'anonymous';

  const drawCard = (loadedWreath?: HTMLImageElement) => {
    ctx.clearRect(0, 0, width, height);

    // Pure cold-pressed white cardstock
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Corner wet-on-wet watercolor blooms (sage + misty cerulean)
    const cornerWashes = [
      { x: 110, y: 110, r: 280, c1: 'rgba(182, 214, 196, 0.36)', c2: 'rgba(182, 214, 196, 0.08)' },
      { x: width - 90, y: 120, r: 250, c1: 'rgba(190, 215, 224, 0.34)', c2: 'rgba(190, 215, 224, 0.06)' },
      { x: width - 120, y: height - 90, r: 290, c1: 'rgba(170, 206, 186, 0.34)', c2: 'rgba(170, 206, 186, 0.08)' },
      { x: 130, y: height - 100, r: 240, c1: 'rgba(196, 219, 216, 0.3)', c2: 'rgba(196, 219, 216, 0.05)' },
    ];
    cornerWashes.forEach((w) => {
      const g = ctx.createRadialGradient(w.x, w.y, 12, w.x, w.y, w.r);
      g.addColorStop(0, w.c1);
      g.addColorStop(0.55, w.c2);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });

    // Subtle cold-pressed cotton paper tooth
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(176, 198, 186, 0.14)' : 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(Math.random() * width, Math.random() * height, 2, 1.5);
    }

    // Soft hand-drawn watercolor frame lines
    ctx.strokeStyle = 'rgba(31, 78, 61, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 38, width - 76, height - 76);
    ctx.strokeStyle = 'rgba(79, 123, 106, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 50, width - 100, height - 100);

    // Botanical watercolor wreath artwork blended cleanly via multiply
    if (loadedWreath) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const wSize = 230;
      ctx.drawImage(loadedWreath, width / 2 - wSize / 2, 22, wSize, wSize);
      ctx.restore();
    } else {
      // Immediate watercolor botanical sprig fallback
      ctx.save();
      ctx.translate(width / 2, 114);
      ctx.strokeStyle = 'rgba(31, 78, 61, 0.72)';
      ctx.fillStyle = 'rgba(64, 145, 108, 0.45)';
      ctx.lineWidth = 1.8;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.beginPath();
        ctx.moveTo(8, 10);
        ctx.quadraticCurveTo(44, 4, 76, -16);
        ctx.stroke();
        [24, 44, 62].forEach((lx, i) => {
          ctx.beginPath();
          ctx.ellipse(lx, 6 - i * 7, 10, 4.2, -0.45, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });
      ctx.restore();
    }

    // Kicker
    ctx.fillStyle = '#1F4E3D';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ACUARELA BOTÁNICA · INVITACIÓN DE BODA', width / 2, 260);

    // Couple names in editorial serif
    ctx.fillStyle = '#142119';
    ctx.font = '500 100px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(WEDDING_CONFIG.coupleNames, width / 2, 356);

    // Invitation verse
    ctx.fillStyle = '#465B4E';
    ctx.font = 'italic 400 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Con inmensa ilusión te invitamos a celebrar nuestro sí', width / 2, 424);

    // Date & Time
    ctx.fillStyle = '#142119';
    ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${WEDDING_CONFIG.weekdayDisplay} · ${WEDDING_CONFIG.timeDisplay}`, width / 2, 502);

    // Venue
    ctx.fillStyle = '#1F4E3D';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${WEDDING_CONFIG.venue.name} · ${WEDDING_CONFIG.city}`, width / 2, 554);

    // Footer line
    ctx.fillStyle = '#5D7466';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Desplegando la invitación ilustrada...', width / 2, 626);
  };

  drawCard();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  wreathImg.onload = () => {
    drawCard(wreathImg);
    texture.needsUpdate = true;
    onAsyncUpdate?.();
  };
  wreathImg.src = WEDDING_CONFIG.images.botanicalWreath;

  return texture;
}

/**
 * Watercolor-painted backdrop sheet beneath the 3D envelope so the desk
 * itself looks like soft wet-on-wet cold-pressed paper.
 */
export function createWatercolorDeskTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EAF2ED';
  ctx.fillRect(0, 0, size, size);

  const washes = [
    { x: size * 0.25, y: size * 0.28, r: size * 0.42, c: 'rgba(176, 212, 192, 0.42)' },
    { x: size * 0.74, y: size * 0.34, r: size * 0.4, c: 'rgba(182, 208, 218, 0.38)' },
    { x: size * 0.48, y: size * 0.72, r: size * 0.46, c: 'rgba(164, 202, 182, 0.36)' },
  ];
  washes.forEach((w) => {
    const grad = ctx.createRadialGradient(w.x, w.y, 20, w.x, w.y, w.r);
    grad.addColorStop(0, w.c);
    grad.addColorStop(1, 'rgba(234, 242, 237, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  });

  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.28)' : 'rgba(148, 178, 162, 0.1)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createWaxSealBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#585858';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 88, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#C8C8C8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#D8D8D8';
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.translate(size / 2 + Math.cos(angle) * 76, size / 2 + Math.sin(angle) * 76);
    ctx.rotate(angle + Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#EAEAEA';
  ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S·M', size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(20, 38, 28, 0.26)');
  grad.addColorStop(0.55, 'rgba(20, 38, 28, 0.1)');
  grad.addColorStop(1, 'rgba(20, 38, 28, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
