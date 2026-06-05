const form = document.querySelector("#simulation-form");
const canvas = document.querySelector("#simulation-canvas");
const ctx = canvas.getContext("2d");
const message = document.querySelector("#message");
const playButton = document.querySelector("#play-button");
const frameLabel = document.querySelector("#frame-label");

const angleValue = document.querySelector("#angle-value");
const timeValue = document.querySelector("#time-value");
const bulletValue = document.querySelector("#bullet-value");
const monkeyValue = document.querySelector("#monkey-value");

let currentData = null;
let animationId = null;
let startTime = 0;

function formatNumber(value, decimals = 2) {
  return Number(value).toFixed(decimals);
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * ratio));
  canvas.height = Math.max(1, Math.round(rect.height * ratio));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawScene(currentData, currentData ? currentData.muestras.length - 1 : 0);
}

function getBounds(data) {
  const xs = [];
  const ys = [0];

  data.muestras.forEach((sample) => {
    xs.push(sample.bala.x, sample.mono.x);
    ys.push(sample.bala.y, sample.mono.y);
  });

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);

  return {
    minX: minX - spanX * 0.14,
    maxX: maxX + spanX * 0.14,
    minY: minY - spanY * 0.14,
    maxY: maxY + spanY * 0.2,
  };
}

function createProjector(data, width, height) {
  const padding = 46;
  const bounds = getBounds(data);
  const scaleX = (width - padding * 2) / (bounds.maxX - bounds.minX);
  const scaleY = (height - padding * 2) / (bounds.maxY - bounds.minY);
  const scale = Math.min(scaleX, scaleY);

  return (point) => ({
    x: padding + (point.x - bounds.minX) * scale,
    y: height - padding - (point.y - bounds.minY) * scale,
  });
}

function drawEmpty() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#dff1ff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#cad9b7";
  ctx.fillRect(0, height - 72, width, 72);
  ctx.fillStyle = "#607067";
  ctx.font = "700 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Ingresa los datos y presiona Simular", width / 2, height / 2);
}

function drawScene(data, frameIndex = 0) {
  if (!data) {
    drawEmpty();
    return;
  }

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const project = createProjector(data, width, height);
  const samples = data.muestras;
  const frame = samples[Math.min(frameIndex, samples.length - 1)];
  const shot = project({
    x: data.inputs.x_disparo,
    y: data.inputs.y_disparo,
  });
  const monkeyStart = project({
    x: data.inputs.x_mono,
    y: data.inputs.y_mono,
  });
  const bullet = project(frame.bala);
  const monkey = project(frame.mono);
  const impact = project(data.resultado.bala);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#dff1ff";
  ctx.fillRect(0, 0, width, height);

  const groundY = project({ x: 0, y: 0 }).y;
  ctx.fillStyle = "#cad9b7";
  ctx.fillRect(0, groundY, width, height - groundY);

  ctx.strokeStyle = "rgba(21, 32, 27, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();

  ctx.strokeStyle = "#d08a2d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  samples.forEach((sample, index) => {
    const p = project(sample.bala);
    if (index === 0) {
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.lineTo(p.x, p.y);
    }
  });
  ctx.stroke();

  ctx.strokeStyle = "#6b7c71";
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(monkeyStart.x, monkeyStart.y);
  ctx.lineTo(monkey.x, monkey.y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#15201b";
  ctx.fillRect(shot.x - 20, shot.y - 7, 38, 14);
  ctx.beginPath();
  ctx.arc(shot.x, shot.y, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d08a2d";
  ctx.beginPath();
  ctx.arc(bullet.x, bullet.y, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6f4d2f";
  ctx.beginPath();
  ctx.arc(monkey.x, monkey.y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4d29c";
  ctx.beginPath();
  ctx.arc(monkey.x - 5, monkey.y - 3, 5, 0, Math.PI * 2);
  ctx.arc(monkey.x + 5, monkey.y - 3, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#276749";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(impact.x, impact.y, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#15201b";
  ctx.font = "700 13px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Disparo", shot.x + 16, shot.y - 12);
  ctx.fillText("Impacto", impact.x + 14, impact.y - 14);

  frameLabel.textContent = `t = ${formatNumber(frame.t)} s`;
}

function setResults(data) {
  angleValue.textContent = `${formatNumber(data.resultado.angulo)} grados`;
  timeValue.textContent = `${formatNumber(data.resultado.tiempo)} s`;
  bulletValue.textContent = `(${formatNumber(data.resultado.bala.x)}, ${formatNumber(data.resultado.bala.y)})`;
  monkeyValue.textContent = `(${formatNumber(data.resultado.mono.x)}, ${formatNumber(data.resultado.mono.y)})`;
}

function stopAnimation() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

function playAnimation() {
  if (!currentData) return;

  stopAnimation();
  startTime = performance.now();
  const duration = 1800;
  const lastIndex = currentData.muestras.length - 1;

  function tick(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const frameIndex = Math.round(progress * lastIndex);
    drawScene(currentData, frameIndex);

    if (progress < 1) {
      animationId = requestAnimationFrame(tick);
    }
  }

  animationId = requestAnimationFrame(tick);
}

async function submitSimulation(event) {
  event.preventDefault();
  stopAnimation();
  message.textContent = "";

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/simular", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "No se pudo simular el disparo.");
    }

    currentData = data;
    setResults(data);
    drawScene(currentData, currentData.muestras.length - 1);
    playAnimation();
  } catch (error) {
    currentData = null;
    message.textContent = error.message;
    drawEmpty();
  }
}

form.addEventListener("submit", submitSimulation);
playButton.addEventListener("click", playAnimation);
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
form.requestSubmit();
