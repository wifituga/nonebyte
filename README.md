# NoneByte

Página de **NoneByte**, para https://nonebyte.com/

HTML, CSS y JavaScript sin dependencias ni compilación. GitHub Pages publica la rama `main` tal como está.

| Archivo | Para qué sirve |
|---|---|
| `index.html`, `styles.css`, `app.js` | La portada: el byte, las franjas de píxeles y los dibujos |
| `watuy/`, `tachuy/` | La página de cada programa, con su propio `index.html`, `styles.css` y `app.js` |
| `programas.css`, `pixeles.js` | Lo que comparten las páginas de los programas |
| `assets/` | Logotipo, imagen para compartir y tipografías |
| `CNAME` | El dominio `nonebyte.com`. No lo borres |

Para cambiar algo:

- Al tocar un `.css` o un `.js`, sube el número de `?v=` donde se enlaza, para que nadie vea la versión anterior.
- Las páginas solo cargan archivos propios (`Content-Security-Policy`). Si algún día se usa otro servicio, hay que agregarlo ahí.
- La portada respeta a quien tiene apagadas las animaciones y le ofrece un botón para activarlas.

Las páginas de los programas están en `watuy/` y `tachuy/`. No hay que editarlas al publicar una versión:

- Los instaladores siguen en los repositorios `watuy-downloads` y `tachuy-downloads`.
- La de Watuy lee `latest.json` y `publicada.json` desde `https://wifituga.github.io/watuy-downloads/watuy/`. El programa instalado busca ahí sus actualizaciones: no los muevas.

Tipografías: Funnel Display y NoneByte Pixel, una versión en píxeles derivada de ella. Las dos con licencia SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
