// La página funciona sin este archivo: los botones llevan a la publicación más
// reciente. Aquí se ponen la versión, los enlaces directos, las huellas, las
// notas y el comprobador de instaladores.
(() => {
  const REPO = "wifituga/watuy-downloads";
  // Solo se aceptan instaladores de este repositorio, con esta forma exacta de dirección.
  // Las de Mac y Linux van en publicaciones aparte, con «mac-» o «linux-» delante de la versión.
  const INSTALADOR = /^https:\/\/github\.com\/wifituga\/watuy-downloads\/releases\/download\/(v\d+\.\d+\.\d+\/Watuy_[\w.-]+\.(exe|msi)|mac-v\d+\.\d+\.\d+\/Watuy_[\w.-]+\.dmg|linux-v\d+\.\d+\.\d+\/Watuy_[\w.-]+\.deb)$/;
  const DATOS = "https://wifituga.github.io/watuy-downloads/";
  const CACHE = "watuy-publicaciones-3";
  const $ = (s) => document.querySelector(s);
  const todos = (s) => document.querySelectorAll(s);

  const megas = (bytes) =>
    `${(bytes / 1048576).toLocaleString("es", { maximumFractionDigits: 1 })} MB`;
  const fecha = (valor) => {
    const d = new Date(valor);
    return Number.isNaN(d.getTime())
      ? ""
      : new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(d);
  };
  const crear = (etiqueta, texto, clase) => {
    const el = document.createElement(etiqueta);
    if (texto) el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  };

  // --- Cotejo de la portada ---
  const explica = $("#explica");
  $("#filas").addEventListener("click", (e) => {
    const fila = e.target.closest(".fila");
    if (!fila) return;
    for (const f of todos(".fila")) f.setAttribute("aria-pressed", String(f === fila));
    explica.textContent = fila.dataset.nota;
  });

  // --- El botón naranja es el del sistema de quien visita; por defecto, Windows ---
  const agente = navigator.userAgent;
  const movil = /Android|iPhone|iPad/.test(agente) || (/Mac/.test(agente) && navigator.maxTouchPoints > 1);
  const propio = movil ? "windows" : /Mac/.test(agente) ? "mac" : /Linux|X11/.test(agente) ? "linux" : "windows";
  const resaltar = () => {
    const visible = $(`.sistemas [data-sistema="${propio}"]`).hidden ? "windows" : propio;
    for (const a of todos("a[data-sistema]")) a.classList.toggle("boton-claro", a.dataset.sistema !== visible);
  };
  resaltar();

  // --- Publicaciones ---
  const enlazar = (tipo, url) => {
    if (!INSTALADOR.test(url)) return;
    for (const a of todos(`[data-enlace="${tipo}"]`)) a.href = url;
  };
  const mostrarVersion = (version, publicada) => {
    if (!/^\d+\.\d+\.\d+$/.test(version)) return;
    for (const el of todos("[data-version]")) el.textContent = version;
    $("#orden").textContent = `Get-FileHash .\\Watuy_${version}_by-wifituga_x64-setup.exe`;
    const dia = fecha(publicada);
    if (dia) $("#fecha").textContent = `Publicada el ${dia}`;
  };
  const paquete = (release, extension) =>
    (release?.assets ?? []).find((a) => a.name.toLowerCase().endsWith(extension));
  const sha = (asset) =>
    asset?.digest?.startsWith("sha256:") ? asset.digest.slice(7).toLowerCase() : "";

  // Los dos archivos siguen en la dirección anterior: ahí los busca Watuy para actualizarse.
  // latest.json es también el que lee la aplicación, y exige una versión firmada.
  // publicada.json tiene la última que se subió a mano, sin esa firma.
  const leer = (archivo) =>
    fetch(DATOS + archivo, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  const orden = (m) =>
    String(m?.version ?? "0")
      .split(".")
      .reduce((total, parte) => total * 1000 + Number(parte), 0);
  const manifiesto = Promise.all([leer("watuy/latest.json"), leer("watuy/publicada.json")])
    .then(([firmada, manual]) => (orden(manual) > orden(firmada) ? manual : firmada))
    .then((m) => {
      const exe = m.platforms?.["windows-x86_64"]?.url;
      mostrarVersion(String(m.version), m.pub_date);
      enlazar("exe", exe);
      enlazar("msi", exe?.replace(/_x64-setup\.exe$/, "_x64_es-ES.msi"));
      mostrarNotas(String(m.notes ?? ""));
      return m;
    })
    .catch(() => null);

  const leerPublicaciones = async () => {
    try {
      const g = JSON.parse(sessionStorage.getItem(CACHE));
      if (Date.now() - g.hora < 600000) return g.lista;
    } catch {}
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=60`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
    const lista = (await r.json())
      .filter((x) => !x.draft && !x.prerelease)
      .map((x) => ({
        version: String(x.tag_name).replace(/^(mac-|linux-)?v/, ""),
        sistema: /^(mac|linux)-v/.exec(x.tag_name)?.[1] ?? "windows",
        fecha: x.published_at,
        assets: x.assets.map(({ name, size, digest, browser_download_url }) => ({
          name, size, digest, url: browser_download_url,
        })),
      }));
    try {
      sessionStorage.setItem(CACHE, JSON.stringify({ hora: Date.now(), lista }));
    } catch {}
    return lista;
  };

  const publicaciones = Promise.all([manifiesto, leerPublicaciones().catch(() => [])]).then(
    ([m, lista]) => {
      const de = (sistema) => lista.filter((x) => x.sistema === sistema);
      const ultima = (sistema) => de(sistema).sort((a, b) => orden(b) - orden(a))[0];
      const windows = de("windows").find((x) => x.version === m?.version) ?? de("windows")[0];
      const actual = { windows, mac: ultima("mac"), linux: ultima("linux") };
      if (windows) mostrarVersion(windows.version, windows.fecha);
      for (const sistema of ["mac", "linux"]) {
        if (!actual[sistema]) continue;
        for (const el of todos(`[data-version-${sistema}]`)) el.textContent = actual[sistema].version;
        $(`#fecha-${sistema}`).textContent = `Publicada el ${fecha(actual[sistema].fecha)}`;
      }
      // Linux solo se ofrece cuando hay una publicación «linux-v…».
      if (paquete(actual.linux, ".deb")) {
        for (const el of todos('[data-solo="linux"], a[data-sistema="linux"]')) el.hidden = false;
        resaltar();
      }
      for (const [tipo, origen, formato] of [
        ["exe", windows, "Instalador EXE de "],
        ["msi", windows, " de "],
        ["dmg", actual.mac, "Imagen de disco DMG, "],
        ["deb", actual.linux, "Paquete DEB, "],
      ]) {
        const asset = paquete(origen, `.${tipo}`);
        if (!asset) continue;
        enlazar(tipo, asset.url);
        $(`[data-peso="${tipo}"]`).textContent = formato + megas(asset.size);
        if (!sha(asset)) continue;
        const caja = $(`[data-huella="${tipo}"]`);
        caja.querySelector("code").textContent = sha(asset);
        caja.hidden = false;
        caja.closest("details").hidden = false;
      }
      return { lista, actual };
    },
  );

  for (const boton of todos(".copiar"))
    boton.addEventListener("click", async () => {
      const codigo = boton.parentElement.querySelector("code");
      try {
        await navigator.clipboard.writeText(codigo.textContent);
        boton.textContent = "Copiada";
      } catch {
        getSelection().selectAllChildren(codigo);
        boton.textContent = /Mac/.test(navigator.userAgent) ? "Usa ⌘C" : "Usa Ctrl + C";
      }
      setTimeout(() => (boton.textContent = "Copiar"), 2000);
    });

  // --- Comprobador ---
  const zona = $("#zona");
  const entrada = $("#archivo");
  const resultado = $("#resultado");
  const decir = (clase, titulo, detalle) => {
    resultado.className = clase;
    resultado.replaceChildren(crear("b", titulo), detalle ? ` ${detalle}` : "");
  };
  const comprobar = async (archivo) => {
    if (!archivo) return;
    if (!/\.(exe|msi|dmg|deb)$/i.test(archivo.name) || archivo.size > 3e8)
      return decir("ojo", "Ese archivo no parece un instalador de Watuy", "Elige el instalador que descargaste de esta página.");
    decir("", "Calculando la huella…");
    try {
      const suma = await crypto.subtle.digest("SHA-256", await archivo.arrayBuffer());
      const huella = [...new Uint8Array(suma)].map((b) => b.toString(16).padStart(2, "0")).join("");
      const { lista, actual } = await publicaciones;
      if (!lista.length)
        return decir("ojo", "No se pudo consultar GitHub para comparar", `La huella de tu archivo es ${huella}. Compárala con el archivo .sha256 de la publicación.`);
      const origen = lista.find((x) => x.assets.some((a) => sha(a) === huella));
      if (!origen)
        return decir("mal", "No coincide con ningún instalador publicado", `No lo ejecutes. Bórralo y descárgalo otra vez desde esta página. Su huella es ${huella}.`);
      const formato = archivo.name.split(".").pop().toUpperCase();
      const reciente = actual[origen.sistema];
      if (origen.version === reciente.version)
        return decir("bien", `Es el ${formato} original de Watuy ${origen.version}`, "La huella SHA-256 coincide con la publicada.");
      decir("ojo", `Es el ${formato} original de Watuy ${origen.version}, una versión anterior`, `La más reciente es la ${reciente.version}.`);
    } catch {
      decir("ojo", "No se pudo leer el archivo", "Vuelve a elegirlo o usa PowerShell o Terminal.");
    }
  };
  entrada.addEventListener("change", () => {
    comprobar(entrada.files[0]);
    entrada.value = "";
  });
  for (const tipo of ["dragenter", "dragover"])
    zona.addEventListener(tipo, (e) => {
      e.preventDefault();
      zona.classList.add("encima");
    });
  for (const tipo of ["dragleave", "drop"])
    zona.addEventListener(tipo, () => zona.classList.remove("encima"));
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    comprobar(e.dataTransfer.files[0]);
  });

  // --- Novedades: títulos, listas y negritas de las notas publicadas ---
  const conNegritas = (el, texto) => {
    texto.split(/\*\*(.+?)\*\*/).forEach((parte, i) => {
      const limpio = parte.replaceAll("`", "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
      if (limpio) el.append(i % 2 ? crear("strong", limpio) : limpio);
    });
    return el;
  };
  function mostrarNotas(texto) {
    const destino = document.createDocumentFragment();
    let bloque = destino;
    let lista = null;
    let anterior = false;
    // Las notas pueden traer también las de versiones anteriores: cada una va plegada.
    for (const linea of texto.split(/\r?\n/).map((l) => l.trim())) {
      if (!linea) {
        lista = null;
      } else if (linea.startsWith("# ")) {
        lista = null;
        if (!destino.childNodes.length) continue;
        anterior = true;
        bloque = crear("details");
        bloque.append(crear("summary", linea.slice(2)));
        destino.append(bloque);
      } else if (anterior && linea.startsWith("## ")) {
        bloque.append(crear("h3", linea.slice(3)));
        lista = null;
      } else if (linea.startsWith("## ")) {
        bloque = crear("details");
        bloque.append(crear("summary", linea.slice(3)));
        destino.append(bloque);
        lista = null;
      } else if (/^[-*] /.test(linea)) {
        if (!lista) bloque.append((lista = crear("ul")));
        lista.append(conNegritas(crear("li"), linea.slice(2)));
      } else {
        lista = null;
        bloque.append(conNegritas(crear("p", "", bloque === destino ? "resumen" : ""), linea));
      }
    }
    if (!destino.childNodes.length) return;
    destino.querySelector("details")?.setAttribute("open", "");
    $("#notas").replaceChildren(destino);
  }
})();
