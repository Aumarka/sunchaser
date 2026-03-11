import { useEffect, useRef } from 'react';
import { hexToRGBA, createRNG } from '../utils/color';
import { azimuthToCompass } from '../utils/solar';
import styles from './SunsetCanvas.module.css';

/**
 * Renders a photorealistic sunset scene on a canvas element.
 * The sun is positioned based on the calculated sunset azimuth.
 */
export default function SunsetCanvas({ gradient, atmo, placeName, azimuth }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !gradient || !atmo) return;
    render(containerRef.current, gradient, atmo, placeName, azimuth);
  }, [gradient, atmo, placeName, azimuth]);

  return <div className={styles.wrap} ref={containerRef} />;
}

function render(container, gradient, atmo, placeName, azimuth) {
  const W = 900, H = 480;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const c = gradient.length >= 6 ? gradient : ['#1a0a2e', '#4a0e4e', '#c62368', '#ff6b35', '#ffa726', '#ffd54f'];
  const cloud = atmo.cloudCover || 0;
  const humid = atmo.humidity || 50;
  const vis = atmo.visibility || 20;
  const dust = atmo.dustLevel || 0;
  const aero = atmo.aerosols || 0.05;

  const az = azimuth || 270;
  const azOffset = az - 270;
  const sunOffsetX = (azOffset / 60) * (W * 0.35);

  const rng = createRNG(Math.abs((atmo.temperature || 20) * 1000 + cloud * 77 + humid * 33));

  const horizonY = H * 0.62;
  const sunCenterX = W * 0.5 + sunOffsetX;
  const sunCenterY = horizonY - 2;
  const sunRadius = 32;

  // ─── Sky gradient ───
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 20);
  skyGrad.addColorStop(0, c[0]);
  skyGrad.addColorStop(0.2, c[1]);
  skyGrad.addColorStop(0.45, c[2]);
  skyGrad.addColorStop(0.7, c[3]);
  skyGrad.addColorStop(0.88, c[4]);
  skyGrad.addColorStop(1, c[5]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY + 20);

  // ─── Humidity haze ───
  if (humid > 40) {
    const hazeOpacity = Math.min(0.35, (humid - 40) / 150);
    const hazeGrad = ctx.createLinearGradient(0, horizonY - 120, 0, horizonY);
    hazeGrad.addColorStop(0, 'rgba(255,220,180,0)');
    hazeGrad.addColorStop(1, `rgba(255,220,180,${hazeOpacity})`);
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, horizonY - 120, W, 120);
  }

  // ─── Dust reddening ───
  if (dust > 0.1 || aero > 0.08) {
    const dustOpacity = Math.min(0.3, dust * 0.4 + aero * 0.5);
    const dustGrad = ctx.createLinearGradient(0, horizonY - 180, 0, horizonY + 10);
    dustGrad.addColorStop(0, 'rgba(180,60,20,0)');
    dustGrad.addColorStop(0.6, `rgba(200,80,30,${dustOpacity * 0.5})`);
    dustGrad.addColorStop(1, `rgba(180,50,20,${dustOpacity})`);
    ctx.fillStyle = dustGrad;
    ctx.fillRect(0, horizonY - 180, W, 190);
  }

  // ─── Sun ───
  // Outer glow
  const outerGlow = ctx.createRadialGradient(sunCenterX, sunCenterY, 0, sunCenterX, sunCenterY, 250);
  outerGlow.addColorStop(0, hexToRGBA(c[5], 0.25));
  outerGlow.addColorStop(0.3, hexToRGBA(c[4], 0.15));
  outerGlow.addColorStop(0.6, hexToRGBA(c[3], 0.06));
  outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, W, H);

  // Inner glow
  const innerGlow = ctx.createRadialGradient(sunCenterX, sunCenterY, 0, sunCenterX, sunCenterY, 100);
  innerGlow.addColorStop(0, hexToRGBA(c[5], 0.6));
  innerGlow.addColorStop(0.3, hexToRGBA(c[4], 0.3));
  innerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = innerGlow;
  ctx.beginPath();
  ctx.arc(sunCenterX, sunCenterY, 100, 0, Math.PI * 2);
  ctx.fill();

  // Sun disc (clipped above horizon)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, horizonY);
  ctx.clip();

  const sunGrad = ctx.createRadialGradient(sunCenterX, sunCenterY, 0, sunCenterX, sunCenterY, sunRadius);
  sunGrad.addColorStop(0, '#fffdf0');
  sunGrad.addColorStop(0.5, '#fff3c4');
  sunGrad.addColorStop(0.85, hexToRGBA(c[4], 0.9));
  sunGrad.addColorStop(1, hexToRGBA(c[4], 0));
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunCenterX, sunCenterY, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffef5';
  ctx.beginPath();
  ctx.arc(sunCenterX, sunCenterY, sunRadius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Horizon band
  const bandGrad = ctx.createLinearGradient(sunCenterX - 200, 0, sunCenterX + 200, 0);
  bandGrad.addColorStop(0, 'rgba(255,200,100,0)');
  bandGrad.addColorStop(0.3, hexToRGBA(c[4], 0.12));
  bandGrad.addColorStop(0.5, hexToRGBA(c[5], 0.2));
  bandGrad.addColorStop(0.7, hexToRGBA(c[4], 0.12));
  bandGrad.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(sunCenterX - 200, horizonY - 6, 400, 12);

  // ─── Clouds ───
  const cloudOpacity = Math.min(0.85, cloud / 100);

  function drawCloud(cx, cy, w, h, lit, opacity, layer) {
    ctx.save();
    ctx.beginPath();
    const bumps = 4 + Math.floor(rng() * 4);
    for (let i = 0; i < bumps; i++) {
      const bx = cx + (rng() - 0.5) * w * 0.8;
      const by = cy + (rng() - 0.5) * h * 0.6;
      const bw = w * (0.25 + rng() * 0.35);
      const bh = h * (0.4 + rng() * 0.4);
      ctx.ellipse(bx, by, bw, bh, 0, 0, Math.PI * 2);
    }
    ctx.closePath();

    if (layer === 'high') {
      ctx.fillStyle = `rgba(255,255,255,${(opacity * 0.2).toFixed(3)})`;
      ctx.fill();
      if (lit) {
        const litGrad = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
        litGrad.addColorStop(0, hexToRGBA(c[3], opacity * 0.15));
        litGrad.addColorStop(0.5, hexToRGBA(c[4], opacity * 0.25));
        litGrad.addColorStop(1, hexToRGBA(c[3], opacity * 0.1));
        ctx.fillStyle = litGrad;
        ctx.fill();
      }
    } else if (layer === 'mid') {
      const cloudGrad = ctx.createLinearGradient(cx, cy - h, cx, cy + h);
      cloudGrad.addColorStop(0, hexToRGBA(c[4], opacity * 0.5));
      cloudGrad.addColorStop(0.4, hexToRGBA(c[3], opacity * 0.6));
      cloudGrad.addColorStop(0.7, hexToRGBA(c[2], opacity * 0.35));
      cloudGrad.addColorStop(1, `rgba(40,30,50,${(opacity * 0.4).toFixed(3)})`);
      ctx.fillStyle = cloudGrad;
      ctx.fill();
    } else {
      const lowGrad = ctx.createLinearGradient(cx, cy - h, cx, cy + h);
      lowGrad.addColorStop(0, hexToRGBA(c[3], opacity * 0.35));
      lowGrad.addColorStop(0.3, `rgba(80,60,70,${(opacity * 0.5).toFixed(3)})`);
      lowGrad.addColorStop(1, `rgba(30,25,40,${(opacity * 0.6).toFixed(3)})`);
      ctx.fillStyle = lowGrad;
      ctx.fill();
    }
    ctx.restore();
  }

  if (cloud > 5) {
    const numHigh = Math.floor(2 + cloud / 20);
    for (let i = 0; i < numHigh; i++) {
      drawCloud(80 + rng() * (W - 160), 20 + rng() * (horizonY * 0.25), 100 + rng() * 160, 12 + rng() * 18, true, cloudOpacity * 0.5, 'high');
    }
  }
  if (cloud > 25) {
    const numMid = Math.floor(1 + cloud / 25);
    for (let i = 0; i < numMid; i++) {
      drawCloud(60 + rng() * (W - 120), horizonY * 0.25 + rng() * (horizonY * 0.35), 120 + rng() * 180, 25 + rng() * 40, true, cloudOpacity * 0.7, 'mid');
    }
  }
  if (cloud > 50) {
    const numLow = Math.floor(1 + (cloud - 50) / 15);
    for (let i = 0; i < numLow; i++) {
      drawCloud(40 + rng() * (W - 80), horizonY * 0.55 + rng() * (horizonY * 0.3), 140 + rng() * 220, 35 + rng() * 50, false, cloudOpacity * 0.8, 'low');
    }
  }
  if (cloud > 80) {
    for (let i = 0; i < 3; i++) {
      drawCloud(W * 0.5 + (rng() - 0.5) * W * 0.6, horizonY * 0.3 + rng() * horizonY * 0.25, W * 0.5 + rng() * W * 0.3, 60 + rng() * 50, false, cloudOpacity * 0.6, 'low');
    }
  }

  // ─── Ground / water ───
  const groundGrad = ctx.createLinearGradient(0, horizonY - 5, 0, H);
  groundGrad.addColorStop(0, hexToRGBA(c[3], 0.45));
  groundGrad.addColorStop(0.15, hexToRGBA(c[2], 0.35));
  groundGrad.addColorStop(0.5, hexToRGBA(c[1], 0.5));
  groundGrad.addColorStop(1, hexToRGBA(c[0], 0.85));
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, horizonY - 2, W, H - horizonY + 2);

  // Water reflections
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 20; i++) {
    const spread = 3 + i * 4;
    const x = sunCenterX - spread / 2 + (rng() - 0.5) * 10;
    const y = horizonY + 3 + i * ((H - horizonY) / 22);
    const rw = spread + rng() * 15;
    ctx.fillStyle = hexToRGBA(c[4], Math.max(0, 0.15 - i * 0.006).toFixed(3));
    ctx.fillRect(x, y, rw, 2 + rng() * 2);
  }
  ctx.restore();

  // ─── Terrain silhouette ───
  ctx.fillStyle = '#080810';
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 30);
  for (let x = 0; x <= W; x += 3) {
    const base = horizonY + 25;
    const y = base + Math.sin(x * 0.008) * 12 + Math.sin(x * 0.025 + 1) * 5 + Math.sin(x * 0.003 + 2) * 18 - Math.sin(x * 0.15) * 2 * Math.max(0, Math.sin(x * 0.01));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Trees
  ctx.fillStyle = '#0a0a14';
  for (let i = 0; i < 40; i++) {
    const tx = rng() * W;
    const base = horizonY + 25 + Math.sin(tx * 0.008) * 12 + Math.sin(tx * 0.025 + 1) * 5 + Math.sin(tx * 0.003 + 2) * 18;
    const th = 6 + rng() * 14;
    const tw = 3 + rng() * 5;
    ctx.beginPath();
    ctx.moveTo(tx, base);
    ctx.lineTo(tx - tw, base);
    ctx.lineTo(tx, base - th);
    ctx.lineTo(tx + tw, base);
    ctx.closePath();
    ctx.fill();
  }

  // ─── Visibility haze ───
  if (vis < 15) {
    ctx.fillStyle = `rgba(180,170,160,${Math.min(0.25, (15 - vis) / 40)})`;
    ctx.fillRect(0, 0, W, H);
  }

  // ─── Stars ───
  if (c[0] === '#1a1a22' || c[0] === '#0d0d1a') {
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = `rgba(255,255,255,${(0.2 + rng() * 0.3).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(rng() * W, rng() * horizonY * 0.4, 0.5 + rng(), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ─── Film grain ───
  const imageData = ctx.getImageData(0, 0, W, H);
  const pixels = imageData.data;
  for (let i = 0; i < pixels.length; i += 16) {
    const noise = (rng() - 0.5) * 12;
    pixels[i] = Math.max(0, Math.min(255, pixels[i] + noise));
    pixels[i + 1] = Math.max(0, Math.min(255, pixels[i + 1] + noise));
    pixels[i + 2] = Math.max(0, Math.min(255, pixels[i + 2] + noise));
  }
  ctx.putImageData(imageData, 0, 0);

  // ─── Mount into DOM ───
  container.innerHTML = '';
  canvas.style.cssText = 'display:block;width:100%;height:auto;';
  container.appendChild(canvas);

  // Compass overlay
  renderCompass(container, az);

  // Info label
  const bearingStr = azimuthToCompass(az);
  const label = document.createElement('div');
  label.className = styles.label;
  label.textContent = placeName
    ? `Facing ${bearingStr} (${Math.round(az)}°) from ${placeName} · ${cloud}% cloud`
    : `Facing ${bearingStr} (${Math.round(az)}°) · ${cloud}% cloud cover`;
  container.appendChild(label);
}

function renderCompass(container, az) {
  const size = 52;
  const cv = document.createElement('canvas');
  cv.width = size * 2;
  cv.height = size * 2;
  cv.style.cssText = `position:absolute;top:14px;right:14px;width:${size}px;height:${size}px;`;

  const cc = cv.getContext('2d');
  const cx = size, cy = size, cr = size * 0.8;

  cc.fillStyle = 'rgba(6,8,15,0.7)';
  cc.beginPath();
  cc.arc(cx, cy, cr, 0, Math.PI * 2);
  cc.fill();
  cc.strokeStyle = 'rgba(255,255,255,0.1)';
  cc.lineWidth = 1;
  cc.stroke();

  cc.font = `bold ${size * 0.28}px 'JetBrains Mono', monospace`;
  cc.textAlign = 'center';
  cc.textBaseline = 'middle';
  cc.fillStyle = 'rgba(255,210,170,0.3)';
  cc.fillText('N', cx, cy - cr * 0.6);
  cc.fillText('S', cx, cy + cr * 0.65);
  cc.fillStyle = 'rgba(255,210,170,0.2)';
  cc.fillText('W', cx - cr * 0.62, cy + 1);
  cc.fillText('E', cx + cr * 0.62, cy + 1);

  const angle = (az - 90) * Math.PI / 180;
  const len = cr * 0.55;
  const ax = cx + Math.cos(angle) * len;
  const ay = cy + Math.sin(angle) * len;

  cc.strokeStyle = '#ffa726';
  cc.lineWidth = 2.5;
  cc.beginPath();
  cc.moveTo(cx, cy);
  cc.lineTo(ax, ay);
  cc.stroke();

  cc.fillStyle = '#ffd54f';
  cc.beginPath();
  cc.arc(ax, ay, size * 0.14, 0, Math.PI * 2);
  cc.fill();
  cc.fillStyle = '#fff';
  cc.beginPath();
  cc.arc(ax, ay, size * 0.06, 0, Math.PI * 2);
  cc.fill();

  cc.fillStyle = 'rgba(255,210,170,0.4)';
  cc.beginPath();
  cc.arc(cx, cy, 2.5, 0, Math.PI * 2);
  cc.fill();

  container.appendChild(cv);
}
