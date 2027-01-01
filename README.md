# NoneByte

Página de **NoneByte**, para https://nonebyte.com/

HTML, CSS y JavaScript sin dependencias ni compilación. GitHub Pages publica la rama `main` tal como está.

| Archivo | Para qué sirve |
|---|---|
| `index.html`, `styles.css`, `app.js` | La portada: el byte, las franjas de píxeles y los dibujos |
| `watuy/`, `tachuy/` | La página de cada programa, con su propio `index.html`, `styles.css` y `app.js` |
| `programas.css`, `pixeles.js` | Lo que comparten las páginas de los programas |
| `assets/` | Logotipo, imagen para compartir y tipografías |
| `comun.js` | Lo de todas las páginas: https, protección contra marcos ajenos y movimiento |
| `404.html`, `404.js` | Página no encontrada; corrige `/Watuy` escrito con mayúsculas |
| `_config.yml` | Archivos del repositorio que no se publican |
| `CNAME` | El dominio `nonebyte.com`. No lo borres |

Para cambiar algo:

- Al tocar un `.css` o un `.js`, sube el número de `?v=` donde se enlaza, para que nadie vea la versión anterior.
- Las páginas solo cargan archivos propios (`Content-Security-Policy`). Si algún día se usa otro servicio, hay que agregarlo ahí.
- El movimiento está activo para todos. El botón «Quitar movimiento» del pie lo apaga en todas las páginas.
- Si cambia el texto de una página, actualiza su fecha en `sitemap.xml`. `googlee107085352fef3e0.html` es la verificación de Google Search Console: no lo borres.
- Los enlaces internos empiezan con `/`, para que funcionen igual desde cualquier dirección.

Las páginas de los programas están en `watuy/` y `tachuy/`. No hay que editarlas al publicar una versión:

- Los instaladores siguen en los repositorios `watuy-downloads` y `tachuy-downloads`.
- Las versiones de Mac y Linux van en publicaciones aparte de `watuy-downloads`, con las etiquetas `mac-v` y `linux-v` y la versión, sin marcarlas como la más reciente. La página las encuentra sola.
- La de Watuy lee `latest.json` y `publicada.json` desde `https://wifituga.github.io/watuy-downloads/watuy/`. El programa instalado busca ahí sus actualizaciones: no los muevas.

Tipografías: Funnel Display y NoneByte Pixel, una versión en píxeles derivada de ella. Las dos con licencia SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
