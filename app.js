/**
 * Lyceum: Traktat o Liczbach Zespolonych
 * Główna logika interaktywna, animacje 60 FPS, Canvas 2D, KaTeX re-render
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Hero Continuous Motion Loop (60 FPS)
  // ==========================================
  const heroCanvas = document.getElementById('hero-motion-canvas');
  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let angle = 0;
    const history = [];
    const maxHistory = 180;

    function renderHero() {
      const w = heroCanvas.width;
      const h = heroCanvas.height;
      ctx.clearRect(0, 0, w, h);

      // Parametry układu
      const centerX = 120;
      const centerY = h / 2;
      const radius = 60;
      const speed = 0.035;

      angle += speed;
      const currentX = centerX + radius * Math.cos(angle);
      const currentY = centerY - radius * Math.sin(angle); // Canvas Y jest w dół

      history.unshift({ x: currentX, y: currentY, cos: Math.cos(angle), sin: Math.sin(angle) });
      if (history.length > maxHistory) history.pop();

      // 1. Osie okręgu zespolonego
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX - radius - 20, centerY);
      ctx.lineTo(centerX + radius + 20, centerY);
      ctx.moveTo(centerX, centerY - radius - 20);
      ctx.lineTo(centerX, centerY + radius + 20);
      ctx.stroke();

      // Etykiety osi
      ctx.fillStyle = '#64748b';
      ctx.font = '10px monospace';
      ctx.fillText('Re', centerX + radius + 25, centerY + 3);
      ctx.fillText('Im', centerX - 8, centerY - radius - 25);

      // Okrąg jednostkowy
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Wektor fazora
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(currentX, currentY);
      ctx.stroke();

      // Punkt na okręgu
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.arc(currentX, currentY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Linia projekcji w prawo (fala sinusoidalna)
      const waveStartX = 240;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(currentX, currentY);
      ctx.lineTo(waveStartX, currentY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Oś pozioma fali
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(waveStartX, centerY);
      ctx.lineTo(w - 20, centerY);
      ctx.stroke();

      // Rysowanie fali sinusa (składowa urojona)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < history.length; i++) {
        const x = waveStartX + i * 2.8;
        const y = centerY - history[i].sin * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Etykieta fali
      ctx.fillStyle = '#f87171';
      ctx.font = '11px monospace';
      ctx.fillText('Im(e^{iωt}) = sin(ωt)', waveStartX + 10, 25);

      // Podpis wektora
      ctx.fillStyle = '#93c5fd';
      ctx.fillText('e^{iωt}', currentX + 8, currentY - 8);

      requestAnimationFrame(renderHero);
    }
    requestAnimationFrame(renderHero);
  }

  // ==========================================
  // 2. Moduł 1: Casus Irreducibilis (Cardano)
  // ==========================================
  const sliderP = document.getElementById('slider-p');
  const sliderQ = document.getElementById('slider-q');
  const valP = document.getElementById('val-p');
  const valQ = document.getElementById('val-q');
  const calcDelta = document.getElementById('calc-delta');
  const calcCase = document.getElementById('calc-case');
  const rootsDisplay = document.getElementById('roots-display');
  const cubicCanvas = document.getElementById('cubic-canvas');

  function updateCubic() {
    if (!cubicCanvas) return;
    const p = parseFloat(sliderP.value);
    const q = parseFloat(sliderQ.value);
    valP.textContent = p.toFixed(1);
    valQ.textContent = q.toFixed(1);

    // Delta = (q/2)^2 - (p/3)^3
    const delta = Math.pow(q / 2, 2) - Math.pow(p / 3, 3);
    calcDelta.textContent = delta.toFixed(2);

    if (delta < -0.001) {
      calcCase.textContent = 'Casus Irreducibilis (3 pierwiastki rzeczywiste)';
      calcCase.className = 'font-bold text-emerald-600';
    } else if (Math.abs(delta) <= 0.001) {
      calcCase.textContent = 'Pierwiastki wielokrotne';
      calcCase.className = 'font-bold text-amber-600';
    } else {
      calcCase.textContent = '1 pierwiastek rzeczywisty + 2 urojone';
      calcCase.className = 'font-bold text-blue-600';
    }

    // Obliczanie pierwiastków rzeczywistych dla f(x) = x^3 - px - q
    let roots = [];
    if (delta < 0 && p > 0) {
      // Wzór trygonometryczny François Viète'a
      const m = 2 * Math.sqrt(p / 3);
      const theta = Math.acos((3 * q) / (2 * p * Math.sqrt(p / 3))) / 3;
      const x1 = m * Math.cos(theta);
      const x2 = m * Math.cos(theta - (2 * Math.PI) / 3);
      const x3 = m * Math.cos(theta - (4 * Math.PI) / 3);
      roots = [x1, x2, x3].sort((a, b) => b - a);
      rootsDisplay.textContent = `Pierwiastki rzeczywiste: x = ${roots.map(r => r.toFixed(2)).join(', ')}`;
    } else {
      // 1 pierwiastek rzeczywisty
      const u = Math.cbrt(q / 2 + Math.sqrt(Math.max(0, delta)));
      const v = Math.cbrt(q / 2 - Math.sqrt(Math.max(0, delta)));
      roots = [u + v];
      rootsDisplay.textContent = `Pierwiastek rzeczywisty: x = ${roots[0].toFixed(2)} (oraz 2 pierwiastki zespolone)`;
    }

    // Rysowanie wykresu f(x)
    const ctx = cubicCanvas.getContext('2d');
    const w = cubicCanvas.width;
    const h = cubicCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const xMin = -6, xMax = 6;
    const yMin = -40, yMax = 40;

    const toCanvasX = (x) => ((x - xMin) / (xMax - xMin)) * w;
    const toCanvasY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

    // Osie
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(toCanvasX(xMin), toCanvasY(0));
    ctx.lineTo(toCanvasX(xMax), toCanvasY(0));
    ctx.moveTo(toCanvasX(0), toCanvasY(yMin));
    ctx.lineTo(toCanvasX(0), toCanvasY(yMax));
    ctx.stroke();

    // Wykres wielomianu
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let px = 0; px <= w; px++) {
      const x = xMin + (px / w) * (xMax - xMin);
      const y = Math.pow(x, 3) - p * x - q;
      const py = toCanvasY(y);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Rysowanie pierwiastków jako punktów na osi OX
    roots.forEach(r => {
      if (r >= xMin && r <= xMax) {
        const cx = toCanvasX(r);
        const cy = toCanvasY(0);
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '10px monospace';
        ctx.fillText(`x=${r.toFixed(1)}`, cx - 14, cy - 8);
      }
    });
  }

  if (sliderP && sliderQ) {
    sliderP.addEventListener('input', updateCubic);
    sliderQ.addEventListener('input', updateCubic);
    updateCubic();
  }

  // ==========================================
  // 3. Moduł 2: Płaszczyzna Gaussa & Argand Sandbox
  // ==========================================
  const argandCanvas = document.getElementById('argand-canvas');
  const sliderRe = document.getElementById('slider-re');
  const sliderIm = document.getElementById('slider-im');
  const labelRe = document.getElementById('label-re');
  const labelIm = document.getElementById('label-im');
  const repAlg = document.getElementById('rep-alg');
  const repTrig = document.getElementById('rep-trig');
  const repExp = document.getElementById('rep-exp');
  const sidebarAlg = document.getElementById('sidebar-alg');
  const sidebarMod = document.getElementById('sidebar-mod');
  const sidebarArg = document.getElementById('sidebar-arg');

  let currentA = 3.0;
  let currentB = 2.0;
  let isDraggingArgand = false;

  function updateArgandUI() {
    labelRe.textContent = currentA.toFixed(2);
    labelIm.textContent = currentB.toFixed(2);
    sliderRe.value = currentA;
    sliderIm.value = currentB;

    const r = Math.sqrt(currentA * currentA + currentB * currentB);
    const phi = Math.atan2(currentB, currentA);
    const phiDeg = (phi * 180 / Math.PI + 360) % 360;

    const sign = currentB >= 0 ? '+' : '-';
    const algStr = `${currentA.toFixed(2)} ${sign} ${Math.abs(currentB).toFixed(2)}i`;
    const trigStr = `${r.toFixed(2)}(cos ${phiDeg.toFixed(1)}° + i sin ${phiDeg.toFixed(1)}°)`;
    const expStr = `${r.toFixed(2)} e^(i ${phi.toFixed(2)})`;

    repAlg.textContent = algStr;
    repTrig.textContent = trigStr;
    repExp.textContent = expStr;

    if (sidebarAlg) sidebarAlg.textContent = algStr;
    if (sidebarMod) sidebarMod.textContent = r.toFixed(2);
    if (sidebarArg) sidebarArg.textContent = `${phiDeg.toFixed(1)}° (${phi.toFixed(2)} rad)`;

    drawArgandPlane();
  }

  function drawArgandPlane() {
    if (!argandCanvas) return;
    const ctx = argandCanvas.getContext('2d');
    const w = argandCanvas.width;
    const h = argandCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const scale = 36; // px na jednostkę
    const cx = w / 2;
    const cy = h / 2;

    // Siatka
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = -6; x <= 6; x++) {
      ctx.beginPath();
      ctx.moveTo(cx + x * scale, 0);
      ctx.lineTo(cx + x * scale, h);
      ctx.stroke();
    }
    for (let y = -6; y <= 6; y++) {
      ctx.beginPath();
      ctx.moveTo(0, cy - y * scale);
      ctx.lineTo(w, cy - y * scale);
      ctx.stroke();
    }

    // Główne Osie
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Podpisy osi
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText('Re', w - 24, cy - 6);
    ctx.fillText('Im', cx + 6, 16);

    const px = cx + currentA * scale;
    const py = cy - currentB * scale;

    // Linie rzutów na osie
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, cy);
    ctx.moveTo(px, py);
    ctx.lineTo(cx, py);
    ctx.stroke();
    ctx.setLineDash([]);

    // Wektor wodzący z
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Łuk kąta phi
    const r = Math.sqrt(currentA * currentA + currentB * currentB);
    const phi = Math.atan2(currentB, currentA);
    if (r > 0.3) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, -phi, currentB < 0);
      ctx.stroke();
    }

    // Punkt z
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Adnotacja tekstowa punktu
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`z (${currentA.toFixed(1)}, ${currentB.toFixed(1)})`, px + 10, py - 10);
  }

  if (argandCanvas) {
    const handleCoordUpdate = (clientX, clientY) => {
      const rect = argandCanvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const scaleX = argandCanvas.width / rect.width;
      const scaleY = argandCanvas.height / rect.height;
      const cx = argandCanvas.width / 2;
      const cy = argandCanvas.height / 2;
      const pxPerUnit = 36;
      currentA = Math.max(-5, Math.min(5, (x * scaleX - cx) / pxPerUnit));
      currentB = Math.max(-5, Math.min(5, (cy - y * scaleY) / pxPerUnit));
      updateArgandUI();
    };

    argandCanvas.addEventListener('mousedown', (e) => {
      isDraggingArgand = true;
      handleCoordUpdate(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', (e) => {
      if (isDraggingArgand) handleCoordUpdate(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => { isDraggingArgand = false; });

    // Touch support
    argandCanvas.addEventListener('touchstart', (e) => {
      isDraggingArgand = true;
      if (e.touches.length > 0) handleCoordUpdate(e.touches[0].clientX, e.touches[0].clientY);
      e.preventDefault();
    }, { passive: false });
    window.addEventListener('touchmove', (e) => {
      if (isDraggingArgand && e.touches.length > 0) {
        handleCoordUpdate(e.touches[0].clientX, e.touches[0].clientY);
      }
    });
    window.addEventListener('touchend', () => { isDraggingArgand = false; });
  }

  if (sliderRe && sliderIm) {
    sliderRe.addEventListener('input', () => { currentA = parseFloat(sliderRe.value); updateArgandUI(); });
    sliderIm.addEventListener('input', () => { currentB = parseFloat(sliderIm.value); updateArgandUI(); });
  }

  // Przyciski operacji geometrycznych
  const btnRot90 = document.getElementById('btn-rot90');
  const btnRot180 = document.getElementById('btn-rot180');
  const btnConj = document.getElementById('btn-conj');
  const btnResetZ = document.getElementById('btn-reset-z');

  if (btnRot90) {
    btnRot90.addEventListener('click', () => {
      // (a + bi) * i = -b + ai
      const nextA = -currentB;
      const nextB = currentA;
      currentA = nextA;
      currentB = nextB;
      updateArgandUI();
    });
  }
  if (btnRot180) {
    btnRot180.addEventListener('click', () => {
      currentA = -currentA;
      currentB = -currentB;
      updateArgandUI();
    });
  }
  if (btnConj) {
    btnConj.addEventListener('click', () => {
      currentB = -currentB;
      updateArgandUI();
    });
  }
  if (btnResetZ) {
    btnResetZ.addEventListener('click', () => {
      currentA = 3.0;
      currentB = 2.0;
      updateArgandUI();
    });
  }

  updateArgandUI();

  // ==========================================
  // 4. Moduł 3: Wzór Eulera Unit Circle
  // ==========================================
  const sliderEuler = document.getElementById('slider-euler-angle');
  const eulerCanvas = document.getElementById('euler-canvas');
  const eulerAngleVal = document.getElementById('euler-angle-val');
  const eulerCosVal = document.getElementById('euler-cos-val');
  const eulerSinVal = document.getElementById('euler-sin-val');
  const eulerStateVal = document.getElementById('euler-state-val');

  function updateEuler() {
    if (!eulerCanvas || !sliderEuler) return;
    const phi = parseFloat(sliderEuler.value);
    const cosVal = Math.cos(phi);
    const sinVal = Math.sin(phi);
    const deg = (phi * 180 / Math.PI).toFixed(1);

    eulerAngleVal.textContent = `${phi.toFixed(2)} rad (${deg}°)`;
    eulerCosVal.textContent = cosVal.toFixed(3);
    eulerSinVal.textContent = sinVal.toFixed(3);

    const sign = sinVal >= 0 ? '+' : '-';
    eulerStateVal.textContent = `${cosVal.toFixed(3)} ${sign} ${Math.abs(sinVal).toFixed(3)}i`;

    const ctx = eulerCanvas.getContext('2d');
    const w = eulerCanvas.width;
    const h = eulerCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const R = 120; // Promień okręgu

    // Osie
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, cy);
    ctx.lineTo(w - 20, cy);
    ctx.moveTo(cx, 20);
    ctx.lineTo(cx, h - 20);
    ctx.stroke();

    // Okrąg jednostkowy
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    const px = cx + R * cosVal;
    const py = cy - R * sinVal;

    // Rzut Cosinus (zielony na osi OX)
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    // Rzut Sinus (czerwony)
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Wektor fazora
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Punkt na okręgu
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();

    // Podpis punktu
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px monospace';
    ctx.fillText('e^{iφ}', px + 8, py - 8);
  }

  if (sliderEuler) {
    sliderEuler.addEventListener('input', updateEuler);
    updateEuler();
  }

  // ==========================================
  // 5. Moduł 4: Mnożenie & Spirala de Moivre'a
  // ==========================================
  const sliderSpiralR = document.getElementById('slider-spiral-r');
  const sliderSpiralPhi = document.getElementById('slider-spiral-phi');
  const sliderSpiralN = document.getElementById('slider-spiral-n');
  const spiralRVal = document.getElementById('spiral-r-val');
  const spiralPhiVal = document.getElementById('spiral-phi-val');
  const spiralNVal = document.getElementById('spiral-n-val');
  const spiralModRes = document.getElementById('spiral-mod-res');
  const spiralArgRes = document.getElementById('spiral-arg-res');
  const spiralCanvas = document.getElementById('spiral-canvas');

  function updateSpiral() {
    if (!spiralCanvas) return;
    const r = parseFloat(sliderSpiralR.value);
    const phiDeg = parseFloat(sliderSpiralPhi.value);
    const n = parseInt(sliderSpiralN.value, 10);
    const phiRad = (phiDeg * Math.PI) / 180;

    spiralRVal.textContent = r.toFixed(2);
    spiralPhiVal.textContent = `${phiDeg}° (${phiRad.toFixed(2)} rad)`;
    spiralNVal.textContent = n;

    const rN = Math.pow(r, n);
    const phiN = (phiDeg * n) % 360;
    spiralModRes.textContent = rN.toFixed(2);
    spiralArgRes.textContent = `${phiN.toFixed(0)}°`;

    const ctx = spiralCanvas.getContext('2d');
    const w = spiralCanvas.width;
    const h = spiralCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const baseScale = 50;

    // Osie
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, cy);
    ctx.lineTo(w - 20, cy);
    ctx.moveTo(cx, 20);
    ctx.lineTo(cx, h - 20);
    ctx.stroke();

    // Rysowanie kolejnych potęg z^0, z^1, ..., z^n
    const points = [];
    for (let k = 0; k <= n; k++) {
      const currentR = Math.pow(r, k);
      const currentPhi = phiRad * k;
      const px = cx + currentR * baseScale * Math.cos(currentPhi);
      const py = cy - currentR * baseScale * Math.sin(currentPhi);
      points.push({ x: px, y: py, k });
    }

    // Linia łącząca potęgi (spirala)
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    // Rysowanie węzłów
    points.forEach((p) => {
      ctx.fillStyle = p.k === n ? '#f59e0b' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.k === n ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(`z^${p.k}`, p.x + 6, p.y - 6);
    });
  }

  if (sliderSpiralR && sliderSpiralPhi && sliderSpiralN) {
    sliderSpiralR.addEventListener('input', updateSpiral);
    sliderSpiralPhi.addEventListener('input', updateSpiral);
    sliderSpiralN.addEventListener('input', updateSpiral);
    updateSpiral();
  }

  // ==========================================
  // 6. Moduł 5: Pierwiastki z Jedności (Wielokąty)
  // ==========================================
  const sliderRootsN = document.getElementById('slider-roots-n');
  const rootsNDisplay = document.getElementById('roots-n-display');
  const rootsTableBody = document.getElementById('roots-table-body');
  const rootsCanvas = document.getElementById('roots-canvas');

  const polygonNames = {
    2: 'Odcinek (n = 2)',
    3: 'Trójkąt Równoboczny (n = 3)',
    4: 'Kwadrat (n = 4)',
    5: 'Pięciokąt Foremny (n = 5)',
    6: 'Sześciokąt Foremny (n = 6)',
    7: 'Siedmiokąt Foremny (n = 7)',
    8: 'Ośmiokąt Foremny (n = 8)',
    9: 'Dziewięciokąt (n = 9)',
    10: 'Dziesięciokąt (n = 10)',
    11: 'Jedenastokąt (n = 11)',
    12: 'Dwunastokąt Foremny (n = 12)'
  };

  function updateRoots() {
    if (!rootsCanvas || !sliderRootsN) return;
    const n = parseInt(sliderRootsN.value, 10);
    rootsNDisplay.textContent = `n = ${n} (${polygonNames[n] || n + '-kąt'})`;

    const ctx = rootsCanvas.getContext('2d');
    const w = rootsCanvas.width;
    const h = rootsCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const R = 130;

    // Osie
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(15, cy);
    ctx.lineTo(w - 15, cy);
    ctx.moveTo(cx, 15);
    ctx.lineTo(cx, h - 15);
    ctx.stroke();

    // Okrąg jednostkowy
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Obliczanie pierwiastków w_k = exp(i * 2pi * k / n)
    const points = [];
    let tableHtml = '';

    for (let k = 0; k < n; k++) {
      const angle = (2 * Math.PI * k) / n;
      const x = cx + R * Math.cos(angle);
      const y = cy - R * Math.sin(angle);
      points.push({ x, y, k, angle });

      const re = Math.cos(angle);
      const im = Math.sin(angle);
      const sign = im >= 0 ? '+' : '-';
      tableHtml += `
        <tr>
          <td class="p-2 font-bold text-blue-600">w_${k}</td>
          <td class="p-2 text-slate-500">e^(i·${k === 0 ? '0' : (2 * k) + 'π/' + n})</td>
          <td class="p-2 font-bold">${re.toFixed(3)} ${sign} ${Math.abs(im).toFixed(3)}i</td>
        </tr>
      `;
    }

    if (rootsTableBody) rootsTableBody.innerHTML = tableHtml;

    // Rysowanie wielokąta foremnego
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.fill();

    // Wierzchołki i adnotacje
    points.forEach(p => {
      ctx.fillStyle = p.k === 0 ? '#10b981' : '#60a5fa';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.fillText(`w_${p.k}`, p.x + 6, p.y - 6);
    });
  }

  if (sliderRootsN) {
    sliderRootsN.addEventListener('input', updateRoots);
    updateRoots();
  }

  // ==========================================
  // 7. Moduł 6: Analiza Holomorficzna & Siatka Konforemna
  // ==========================================
  const conformalCanvas = document.getElementById('conformal-canvas');
  const selectConformal = document.getElementById('select-conformal-func');

  function updateConformal() {
    if (!conformalCanvas || !selectConformal) return;
    const funcType = selectConformal.value;
    const ctx = conformalCanvas.getContext('2d');
    const w = conformalCanvas.width;
    const h = conformalCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const midX = w / 2;
    const leftCX = midX / 2;
    const rightCX = midX + midX / 2;
    const cy = h / 2;
    const scale = 35;

    // Przegroda
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, 10);
    ctx.lineTo(midX, h - 10);
    ctx.stroke();

    // 1. Siatka wejściowa z
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1;
    const gridRange = 2.0;
    const step = 0.5;

    for (let x = -gridRange; x <= gridRange; x += step) {
      ctx.beginPath();
      ctx.moveTo(leftCX + x * scale, cy - gridRange * scale);
      ctx.lineTo(leftCX + x * scale, cy + gridRange * scale);
      ctx.stroke();
    }
    for (let y = -gridRange; y <= gridRange; y += step) {
      ctx.beginPath();
      ctx.moveTo(leftCX - gridRange * scale, cy - y * scale);
      ctx.lineTo(leftCX + gridRange * scale, cy - y * scale);
      ctx.stroke();
    }

    // 2. Siatka przetransformowana w = f(z)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;

    const transform = (x, y) => {
      if (funcType === 'z2') {
        // w = (x + iy)^2 = (x^2 - y^2) + i(2xy)
        return { u: x * x - y * y, v: 2 * x * y };
      } else if (funcType === 'exp') {
        // w = e^(x + iy) = e^x cos y + i e^x sin y
        const expX = Math.exp(x * 0.6);
        return { u: expX * Math.cos(y), v: expX * Math.sin(y) };
      } else {
        // w = 1 / z
        const denom = x * x + y * y + 0.05;
        return { u: (2 * x) / denom, v: (-2 * y) / denom };
      }
    };

    // Rysowanie przekształconych linii pionowych (stały x)
    for (let x = -gridRange; x <= gridRange; x += step) {
      ctx.beginPath();
      let started = false;
      for (let y = -gridRange; y <= gridRange; y += 0.05) {
        const res = transform(x, y);
        const px = rightCX + res.u * scale * 0.8;
        const py = cy - res.v * scale * 0.8;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Rysowanie przekształconych linii poziomych (stały y)
    ctx.strokeStyle = '#a855f7';
    for (let y = -gridRange; y <= gridRange; y += step) {
      ctx.beginPath();
      let started = false;
      for (let x = -gridRange; x <= gridRange; x += 0.05) {
        const res = transform(x, y);
        const px = rightCX + res.u * scale * 0.8;
        const py = cy - res.v * scale * 0.8;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  if (selectConformal) {
    selectConformal.addEventListener('change', updateConformal);
    updateConformal();
  }

  // ==========================================
  // 8. Moduł 7: Inżynieria RLC & Fazory
  // ==========================================
  const sliderOmega = document.getElementById('slider-rlc-omega');
  const sliderR = document.getElementById('slider-rlc-r');
  const omegaVal = document.getElementById('rlc-omega-val');
  const rVal = document.getElementById('rlc-r-val');
  const resFreqDisplay = document.getElementById('rlc-res-freq');
  const zModDisplay = document.getElementById('rlc-z-mod');
  const zArgDisplay = document.getElementById('rlc-z-arg');
  const phaseStatus = document.getElementById('rlc-phase-status');
  const rlcCanvas = document.getElementById('rlc-canvas');

  const L = 0.05; // 50 mH
  const C = 100e-6; // 100 uF
  const omega0 = 1 / Math.sqrt(L * C); // ~447.2 rad/s

  if (resFreqDisplay) resFreqDisplay.textContent = `${omega0.toFixed(1)} rad/s`;

  function updateRLC() {
    if (!rlcCanvas || !sliderOmega || !sliderR) return;
    const omega = parseFloat(sliderOmega.value);
    const R = parseFloat(sliderR.value);

    omegaVal.textContent = `${omega.toFixed(0)} rad/s`;
    rVal.textContent = `${R.toFixed(0)} Ω`;

    const XL = omega * L;
    const XC = 1 / (omega * C);
    const X = XL - XC;
    const Zmod = Math.sqrt(R * R + X * X);
    const thetaRad = Math.atan2(X, R);
    const thetaDeg = (thetaRad * 180 / Math.PI);

    zModDisplay.textContent = `${Zmod.toFixed(1)} Ω`;

    if (Math.abs(omega - omega0) < 10) {
      zArgDisplay.textContent = `0.0° (W Rezonansie!)`;
      zArgDisplay.className = 'font-bold text-emerald-600';
      phaseStatus.textContent = 'Rezonans Szeregowy (Czysta rezystancja)';
      phaseStatus.className = 'text-emerald-400 font-bold';
    } else if (X > 0) {
      zArgDisplay.textContent = `+${thetaDeg.toFixed(1)}° (Indukcyjny)`;
      zArgDisplay.className = 'font-bold text-blue-600';
      phaseStatus.textContent = 'Charakter Indukcyjny (Napięcie wyprzedza prąd)';
      phaseStatus.className = 'text-blue-400 font-bold';
    } else {
      zArgDisplay.textContent = `${thetaDeg.toFixed(1)}° (Pojemnościowy)`;
      zArgDisplay.className = 'font-bold text-rose-600';
      phaseStatus.textContent = 'Charakter Pojemnościowy (Prąd wyprzedza napięcie)';
      phaseStatus.className = 'text-rose-400 font-bold';
    }

    // Wykres fazorowy napięcia i prądu
    const ctx = rlcCanvas.getContext('2d');
    const w = rlcCanvas.width;
    const h = rlcCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    // Osie fazorowe
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, cy);
    ctx.lineTo(w - 20, cy);
    ctx.moveTo(cx, 20);
    ctx.lineTo(cx, h - 20);
    ctx.stroke();

    // Wektor Napięcia U (odniesienie na osi Re)
    const lenU = 110;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + lenU, cy);
    ctx.stroke();

    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('U (Napięcie)', cx + lenU + 8, cy + 4);

    // Wektor Prądu I (odchylony o kąt -theta względem U)
    const lenI = Math.min(130, (lenU / Zmod) * 12);
    const iX = cx + lenI * Math.cos(-thetaRad);
    const iY = cy - lenI * Math.sin(-thetaRad);

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(iX, iY);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.fillText('I (Prąd)', iX + 8, iY - 4);

    // Łuk przesunięcia fazowego
    if (Math.abs(thetaRad) > 0.05) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 35, 0, -thetaRad, thetaRad > 0);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`θ = ${thetaDeg.toFixed(0)}°`, cx + 42, cy - (thetaRad > 0 ? 12 : -16));
    }
  }

  if (sliderOmega && sliderR) {
    sliderOmega.addEventListener('input', updateRLC);
    sliderR.addEventListener('input', updateRLC);
    updateRLC();
  }

  // ==========================================
  // 9. Moduł 8: Quiz Diagnostyczny (KaTeX Invariant 5)
  // ==========================================
  const quizQuestions = [
    {
      q: "Jaka była historyczna przyczyna wprowadzenia liczb urojonych przez Bombellego w 1572 roku?",
      options: [
        "Potrzeba rozwiązania równania kwadratowego $x^2 + 1 = 0$",
        "Casus irreducibilis w równaniach 3. stopnia: otrzymanie 3 rzeczywistych pierwiastków wymagało przejścia przez pierwiastki z liczb ujemnych",
        "Wyprowadzenie tożsamości Eulera $e^{i\\pi} + 1 = 0$",
        "Obliczanie impedancji w obwodach elektrycznych prądu przemiennego"
      ],
      correct: 1,
      explanation: "Równanie $x^2+1=0$ uznawano po prostu za sprzeczne. To w równaniach sześciennych (np. $x^3 = 15x + 4$), gdzie istniały w pełni realne rozwiązania (np. $x=4$), wzory Cardana zmuszały do liczenia pierwiastków kwadratowych z liczb ujemnych."
    },
    {
      q: "Czym geometrycznie jest pomnożenie liczby zespolonej przez jednostkę urojoną $i$?",
      options: [
        "Wydłużeniem wektora o 1 jednostkę",
        "Odbiciem lustrzanym względem osi poziomej $OX$",
        "Obrotem wektora o $90^\\circ$ przeciwnie do ruchu wskazówek zegara bez zmiany jego długości",
        "Obrotem o $180^\\circ$ i jednoczesnym przeskalowaniem modułu"
      ],
      correct: 2,
      explanation: "Jednostka urojona $i$ ma moduł $|i|=1$ oraz kąt $\\text{Arg}(i)=90^\\circ$. Zgodnie ze wzorem wykładniczym mnożenie przez $e^{i\\pi/2}$ zachowuje moduł ($r \\cdot 1$) i dodaje $90^\\circ$ do fazy."
    },
    {
      q: "Gdzie tkwi błąd w pozornym dowodzie $1 = \\sqrt{1} = \\sqrt{(-1)(-1)} = \\sqrt{-1}\\sqrt{-1} = i^2 = -1$?",
      options: [
        "Jednostka urojona $i^2$ nie równa się $-1$",
        "Tożsamość $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$ jest prawdziwa tylko wtedy, gdy co najmniej jedna z liczb $a, b$ jest nieujemna",
        "Liczba 1 nie ma pierwiastka kwadratowego w $\\mathbb{C}$",
        "Kwadrat liczby ujemnej nie jest dodatni"
      ],
      correct: 1,
      explanation: "W ciele liczb rzeczywistych tożsamość $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$ wymaga $a, b \\ge 0$. W $\\mathbb{C}$ funkcja pierwiastkowa jest wielowartościowa, a jej beztroskie stosowanie prowadzi do fałszywych równości."
    },
    {
      q: "Ile wynosi wartość wyrażenia $i^i$ (dla wartości głównej)?",
      options: [
        "$i$",
        "$-1$",
        "$e^{-\\pi/2} \\approx 0.20788$ (liczba całkowicie rzeczywista!)",
        "Wyrażenie to nie ma określonej wartości matematycznej"
      ],
      correct: 2,
      explanation: "Skoro $i = e^{i\\pi/2}$, to $i^i = (e^{i\\pi/2})^i = e^{i^2 \\pi/2} = e^{-\\pi/2} \\approx 0.20788$. Wykładnik $i^2 = -1$ sprawia, że część urojona znika!"
    },
    {
      q: "Co geometrycznie gwarantują Równania Cauchy'ego-Riemanna dla funkcji holomorficznej $f: \\mathbb{C} \\to \\mathbb{C}$?",
      options: [
        "Że funkcja jest liniowa",
        "Że funkcja przekształca okręgi w trójkąty",
        "Konforemność odwzorowania: zachowanie kątów przecięcia krzywych i orientacji na płaszczyźnie",
        "Że całka po dowolnej krzywej otwartej wynosi 0"
      ],
      correct: 2,
      explanation: "Różniczkowalność zespolona (holomorficzność) wymusza, że macierz Jacobiego jest złożeniem jednokładności i obrotu. Oznacza to, że funkcja lokalnie zachowuje kąty (linie prostopadłe pozostają prostopadłe)."
    }
  ];

  const quizContainer = document.getElementById('quiz-container');
  const scoreBadge = document.getElementById('quiz-score-badge');
  let userScore = 0;
  const answered = new Set();

  function renderQuiz() {
    if (!quizContainer) return;
    quizContainer.innerHTML = '';

    quizQuestions.forEach((item, qIdx) => {
      const qCard = document.createElement('div');
      qCard.className = 'p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3';

      const qTitle = document.createElement('div');
      qTitle.className = 'font-bold text-slate-900 text-sm flex items-start gap-2';
      qTitle.innerHTML = `<span class="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-mono">${qIdx + 1}</span> <span>${item.q}</span>`;
      qCard.appendChild(qTitle);

      const optContainer = document.createElement('div');
      optContainer.className = 'space-y-2 pt-1';

      item.options.forEach((optText, optIdx) => {
        const btn = document.createElement('button');
        btn.className = 'w-full text-left p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs text-slate-700 transition-all flex items-center justify-between';
        btn.innerHTML = `<span>${optText}</span><span class="status-icon opacity-0">✓</span>`;

        btn.addEventListener('click', () => {
          if (answered.has(qIdx)) return;
          answered.add(qIdx);

          const allBtns = optContainer.querySelectorAll('button');
          if (optIdx === item.correct) {
            btn.className = 'w-full text-left p-3 rounded-lg border border-emerald-300 bg-emerald-50 text-xs text-emerald-900 font-semibold flex items-center justify-between';
            btn.querySelector('.status-icon').textContent = '✓ Dobrze!';
            btn.querySelector('.status-icon').className = 'status-icon text-emerald-600 font-bold';
            userScore++;
          } else {
            btn.className = 'w-full text-left p-3 rounded-lg border border-rose-300 bg-rose-50 text-xs text-rose-900 font-semibold flex items-center justify-between';
            btn.querySelector('.status-icon').textContent = '✕ Źle';
            btn.querySelector('.status-icon').className = 'status-icon text-rose-600 font-bold';

            // Pokaż poprawną
            allBtns[item.correct].className = 'w-full text-left p-3 rounded-lg border border-emerald-300 bg-emerald-50 text-xs text-emerald-900 font-semibold flex items-center justify-between';
          }

          scoreBadge.textContent = `Twój wynik: ${userScore} / ${quizQuestions.length}`;

          // Wyjaśnienie
          const expDiv = document.createElement('div');
          expDiv.className = 'p-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-600 mt-3';
          expDiv.innerHTML = `<strong>Uzasadnienie:</strong> ${item.explanation}`;
          qCard.appendChild(expDiv);

          // Inwariant 5: Natychmiastowy re-render KaTeX na dynamicznym elemencie
          if (window.renderMathInElement) {
            window.renderMathInElement(qCard, {
              delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
              ],
              throwOnError: false
            });
          }
        });

        optContainer.appendChild(btn);
      });

      qCard.appendChild(optContainer);
      quizContainer.appendChild(qCard);
    });

    // Inwariant 5: Render KaTeX na całym quizie
    if (window.renderMathInElement) {
      window.renderMathInElement(quizContainer, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }

  renderQuiz();

  // ==========================================
  // 10. Copy Code Button
  // ==========================================
  const btnCopy = document.getElementById('btn-copy-code');
  const codeSnippet = document.getElementById('code-snippet');
  if (btnCopy && codeSnippet) {
    btnCopy.addEventListener('click', () => {
      navigator.clipboard.writeText(codeSnippet.textContent).then(() => {
        btnCopy.innerHTML = '<span>✓ Skopiowano!</span>';
        setTimeout(() => {
          btnCopy.innerHTML = '<span>📋 Kopiuj kod</span>';
        }, 2000);
      });
    });
  }

  // ==========================================
  // 11. Scrollspy for Sticky Sidebar
  // ==========================================
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(navLinks).map(link => {
    const id = link.getAttribute('href').substring(1);
    return document.getElementById(id);
  }).filter(Boolean);

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 140;
    let currentSectionId = '';

    sections.forEach(sec => {
      if (sec.offsetTop <= scrollPos) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  });

  // ==========================================
  // 12. Global KaTeX Render Pass
  // ==========================================
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }

});
