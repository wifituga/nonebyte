"use strict";
// Lo que comparten todas las páginas. Va antes que los demás archivos.
(() => {
  const raiz = document.documentElement;

  // Siempre por https, también si el servidor no lo exige.
  if (location.protocol === "http:" && location.hostname === "nonebyte.com") location.protocol = "https:";

  // Si otro sitio mete la página dentro de la suya, solo se ve el enlace a la verdadera.
  if (window.top !== window.self) {
    raiz.classList.add("en-marco");
    const a = document.createElement("a");
    a.href = "https://nonebyte.com/";
    a.target = "_top";
    a.textContent = "Abrir nonebyte.com";
    document.body.prepend(a);
  }

  // El movimiento está activo para todos. Quien prefiera quitarlo tiene el botón del pie,
  // y la elección vale para todas las páginas.
  let quieto = false;
  try { quieto = localStorage.getItem("movimiento") === "no"; } catch {}
  raiz.classList.toggle("quieto", quieto);
  const boton = document.querySelector("#mover");
  if (!boton) return;
  boton.hidden = false;
  boton.textContent = quieto ? "Activar movimiento" : "Quitar movimiento";
  boton.addEventListener("click", () => {
    try { localStorage.setItem("movimiento", quieto ? "si" : "no"); } catch {}
    location.reload();
  });
})();
