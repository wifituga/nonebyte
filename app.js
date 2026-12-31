"use strict";
const COLOR = { naranja: "#ff5226", ciruela: "#260b3a", lila: "#c8b4ff", papel: "#f3f0fa" };
const $ = (s) => document.querySelector(s);

// Se respeta a quien pide menos movimiento, pero puede activarlo aquí.
const menos = matchMedia("(prefers-reduced-motion: reduce)").matches;
let elegido = null;
try { elegido = localStorage.getItem("mueve"); } catch {}
const quieto = { matches: menos && elegido !== "1" };
document.documentElement.classList.toggle("mueve", !quieto.matches);
if (menos) {
  const b = $("#mover");
  b.hidden = false;
  b.textContent = quieto.matches ? "Activar movimiento" : "Quitar movimiento";
  b.addEventListener("click", () => {
    try { localStorage.setItem("mueve", quieto.matches ? "1" : "0"); } catch {}
    location.reload();
  });
}

/* ---- El byte de la portada ---- */
const bits = [...document.querySelectorAll(".byte button")];
const CONTROL = { 7: "Una campana", 8: "Retroceso", 9: "Una tabulación", 10: "Un salto de línea", 13: "Un retorno", 27: "La tecla Escape", 32: "Un espacio", 127: "Borrar" };
const SIGNOS = { 42: "Un asterisco", 64: "Una arroba", 46: "Un punto", 44: "Una coma", 63: "Un signo ?" };

function significado(n) {
  if (n === 0) return "Nada, y eso también es un dato";
  if (n === 255) return "Todo encendido";
  if (n > 127) return "Depende del idioma";
  const c = String.fromCharCode(n);
  if (/[a-z]/i.test(c)) return "La letra " + c;
  if (/\d/.test(c)) return "La cifra " + c;
  return CONTROL[n] || SIGNOS[n] || (n < 32 ? "Una orden, no una letra" : "El signo " + c);
}
function pintar(n) {
  bits.forEach((b, i) => {
    const on = (n >> (7 - i)) & 1;
    b.setAttribute("aria-pressed", String(!!on));
    b.firstElementChild.textContent = on;
  });
  $("#numero").textContent = n;
  $("#hexa").textContent = n.toString(16).toUpperCase().padStart(2, "0");
  $("#texto").textContent = significado(n);
}
let turno = 0;
bits.forEach((b, i) =>
  b.addEventListener("click", () => {
    clearTimeout(turno);
    const n = bits.reduce((t, x) => t * 2 + (x.getAttribute("aria-pressed") === "true"), 0) ^ (128 >> i);
    pintar(n);
    $("#aviso").textContent = `${n}. ${significado(n)}`;
  }),
);
// Deletrea el nombre una vez y termina en cero.
if (quieto.matches) pintar(0);
else {
  const nombre = [..."NoneByte"].map((c) => c.charCodeAt(0)).concat(0);
  const paso = () => {
    pintar(nombre.shift());
    if (nombre.length) turno = setTimeout(paso, 460);
  };
  turno = setTimeout(paso, 800);
  // Si alguien llega con el teclado, el byte deja de moverse solo.
  $(".byte").addEventListener("focusin", () => clearTimeout(turno), { once: true });
}

/* ---- Franjas que se deshacen en píxeles ---- */
const azar = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// Lleva una medida al píxel físico más cercano, para que no queden rayas entre casillas.
const junta = (v) => {
  const d = Math.min(devicePixelRatio || 1, 2);
  return Math.round(v * d) / d;
};
function lienzo(c) {
  const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
    c.width = Math.round(w * d);
    c.height = Math.round(h * d);
  }
  const g = c.getContext("2d");
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, w, h);
  return [g, w, h];
}
function franja(c) {
  const [g, w, h] = lienzo(c), filas = 6, t = h / filas;
  g.fillStyle = COLOR[c.dataset.color];
  g.fillRect(0, 0, w, junta(t));
  // Al bajar por la página, la franja se va vaciando.
  const y = c.getBoundingClientRect().top / innerHeight;
  const lleno = quieto.matches ? 0.75 : Math.max(0.35, Math.min(1.15, 0.25 + y));
  for (let f = 1; f < filas; f++)
    for (let x = 0; x * t < w; x++)
      if (azar(x * 31 + f * 977) < lleno * (1 - f / filas) ** 0.8) g.fillRect(junta(x * t), junta(f * t), junta((x + 1) * t) - junta(x * t), junta((f + 1) * t) - junta(f * t));
}

/* ---- Dibujos hechos de píxeles ---- */
function rejilla(ancho, alto, dibuja) {
  const m = new Map();
  const r = (x, y, w, h, color) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) color ? m.set(i + "," + j, [i, j, color]) : m.delete(i + "," + j);
  };
  dibuja(r);
  return { ancho, alto, pixeles: [...m.values()] };
}
const TORTUGA =
  "M11 3h8v2h-8zM8 5h4v2H8zM18 5h4v2h-4zM6 7h3v2H6zM21 7h3v2h-3zM4 9h3v4H4zM23 9h3v4h-3zM12 7h6v2h-6zM10 9h3v2h-3zM17 9h3v2h-3zM8 11h3v4H8zM19 11h3v4h-3zM13 11h4v2h-4zM11 13h3v3h-3zM16 13h3v3h-3zM4 16h23v2H4zM1 13h2v1h2v3H3v-1H1zM25 13h3v1h1v3h-1v1h-4v-4h1zM7 18h5v2h-1v2H8v-2H6v-1h1zM19 18h5v4h-3v-2h-2zM27 14h1v1h-1z";
const DIBUJOS = {
  chat: () =>
    rejilla(50, 30, (r) => {
      const globo = (x, y, w, h, c, lado) => {
        r(x + 1, y, w - 2, h, c); r(x, y + 1, w, h - 2, c);
        lado ? r(x + w - 2, y + h, 2, 1, c) : r(x, y + h, 2, 1, c);
      };
      globo(0, 0, 29, 7, COLOR.lila); r(3, 2, 21, 1, COLOR.ciruela); r(3, 4, 14, 1, COLOR.ciruela);
      // El mensaje que falta: solo queda su contorno.
      for (let x = 19; x < 50; x += 2) { r(x, 10, 1, 1, COLOR.naranja); r(x, 17, 1, 1, COLOR.naranja); }
      for (let y = 10; y < 18; y += 2) { r(18, y + 1, 1, 1, COLOR.naranja); r(49, y, 1, 1, COLOR.naranja); }
      globo(0, 21, 36, 8, COLOR.lila); r(3, 23, 28, 1, COLOR.ciruela); r(3, 26, 19, 1, COLOR.ciruela);
    }),
  tacho: () =>
    rejilla(50, 30, (r) => {
      const hoja = (x, y, c) => {
        r(x, y, 10, 11, c); r(x + 8, y, 2, 1); r(x + 9, y + 1, 1, 1);
        r(x + 2, y + 4, 6, 1, COLOR.ciruela); r(x + 2, y + 6, 4, 1, COLOR.ciruela);
      };
      hoja(2, 7, COLOR.naranja); hoja(38, 2, COLOR.papel);
      for (let x = 13; x < 37; x += 2) r(x, 5 + Math.round(((x - 25) / 12) ** 2 * 3 - ((x - 13) / 24) * 2), 1, 1, COLOR.ciruela);
      r(15, 12, 20, 2, COLOR.ciruela); r(22, 10, 6, 1, COLOR.ciruela); r(22, 11, 1, 1, COLOR.ciruela); r(27, 11, 1, 1, COLOR.ciruela);
      for (let y = 15; y < 30; y++) { const m = Math.floor((y - 15) / 6); r(16 + m, y, 18 - 2 * m, 1, COLOR.ciruela); }
      for (const x of [20, 24, 29]) r(x, 17, 1, 10, COLOR.lila);
    }),
  nombre: () => {
    const w = 176, h = 40, c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.font = '600 46px "Funnel Display", sans-serif';
    g.letterSpacing = "-2px";
    const m = g.measureText("NoneByte"), e = (w - 1) / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
    g.scale(e, e);
    g.fillText("NoneByte", m.actualBoundingBoxLeft, m.actualBoundingBoxAscent + 0.5);
    const alto = Math.ceil((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * e) + 1;
    const d = g.getImageData(0, 0, w, h).data, pixeles = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 115) pixeles.push([x, y, COLOR.ciruela]);
    // El logotipo, delante del nombre y apoyado en la misma línea.
    const t = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    t.fill(new Path2D(TORTUGA), "evenodd");
    const v = t.getImageData(0, 0, 30, 24).data, corre = 38, baja = Math.round(m.actualBoundingBoxAscent * e) - 21;
    for (const p of pixeles) p[0] += corre;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 30; x++) if (v[(y * 30 + x) * 4 + 3] > 115) pixeles.push([x, y + baja, COLOR.ciruela]);
    return { ancho: w + corre, alto, pixeles };
  },
};

class Dibujo {
  constructor(c) {
    this.c = c;
    Object.assign(this, DIBUJOS[c.dataset.dibujo]());
    if (c.classList.contains("letrero")) c.style.aspectRatio = this.ancho / this.alto;
    this.p = quieto.matches ? 1 : 0;
    this.raton = null;
    this.fuerza = 0;
    this.pinta();
    if (quieto.matches) return;
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); this.entrando = true; this.corre(); } }, { threshold: 0.25 }).observe(c);
    c.addEventListener("pointermove", (e) => {
      const b = c.getBoundingClientRect();
      this.raton = [((e.clientX - b.left) / b.width) * this.ancho, ((e.clientY - b.top) / b.height) * this.alto];
      this.dentro = true;
      this.corre();
    });
    const sale = () => { this.dentro = false; this.corre(); };
    c.addEventListener("pointerleave", sale);
    c.addEventListener("pointercancel", sale);
  }
  corre() {
    if (this.activo) return;
    this.activo = true;
    let antes = performance.now();
    const cuadro = (t) => {
      const dt = Math.min(50, Math.max(0, t - antes));
      antes = t;
      if (this.entrando) this.p = Math.min(1, this.p + dt / 1300);
      this.fuerza += ((this.dentro ? 1 : 0) - this.fuerza) * Math.min(1, dt / 130);
      if (!this.dentro && this.fuerza < 0.01) this.fuerza = 0;
      this.pinta();
      const sigue = (this.entrando && this.p < 1) || (this.dentro ? this.fuerza < 0.99 : this.fuerza > 0);
      if (sigue) requestAnimationFrame(cuadro);
      else this.activo = false;
    };
    requestAnimationFrame(cuadro);
  }
  pinta() {
    const [g, w] = lienzo(this.c), t = w / this.ancho, radio = this.ancho * 0.13;
    this.pixeles.forEach(([x, y, color], i) => {
      const a = azar(i + 1), b = azar(i * 7 + 3);
      if (this.p < a * 0.75) return; // aún no llega
      const k = Math.min(1, (this.p - a * 0.75) / 0.25), falta = (1 - k) ** 3;
      let dx = 0, dy = -falta * this.alto * 0.3 * b;
      if (this.raton && this.fuerza) {
        const vx = x - this.raton[0], vy = y - this.raton[1], d = Math.hypot(vx, vy) || 1;
        if (d < radio) {
          const f = (1 - d / radio) * radio * 0.8 * this.fuerza * (0.4 + b);
          dx += (vx / d) * f;
          dy += (vy / d) * f;
        }
      }
      g.fillStyle = color;
      // Siempre sobre la rejilla: un píxel no se queda entre dos casillas.
      const px = Math.round(x + dx), py = Math.round(y + dy), x0 = junta(px * t), y0 = junta(py * t);
      g.fillRect(x0, y0, junta((px + 1) * t) - x0, junta((py + 1) * t) - y0);
    });
  }
}

const franjas = [...document.querySelectorAll(".borde")];
let dibujos = [], pedido = false;
const refresca = () => {
  if (pedido) return;
  pedido = true;
  requestAnimationFrame(() => {
    pedido = false;
    for (const c of franjas) {
      const b = c.getBoundingClientRect();
      if (b.bottom > -50 && b.top < innerHeight + 50) franja(c);
    }
  });
};
addEventListener("scroll", refresca, { passive: true });
addEventListener("resize", () => { refresca(); dibujos.forEach((d) => d.pinta()); });
refresca();
document.fonts.load('600 46px "Funnel Display"').finally(() => {
  // Cada dibujo se prepara cuando está por verse, no al cargar la página.
  const o = new IntersectionObserver(
    (v) => v.forEach((e) => { if (e.isIntersecting) { o.unobserve(e.target); dibujos.push(new Dibujo(e.target)); } }),
    { rootMargin: "400px 0px" },
  );
  document.querySelectorAll("[data-dibujo]").forEach((c) => o.observe(c));
});
