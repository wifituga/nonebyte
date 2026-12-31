# NoneByte

Página de **NoneByte**, para https://nonebyte.com/

HTML, CSS y JavaScript sin dependencias ni compilación. GitHub Pages publica la rama `main` tal como está.

- `app.js` hace funcionar el byte de la portada, las franjas de píxeles y los dibujos.
- Al cambiar `styles.css` o `app.js`, sube el número de `?v=` en `index.html` y `404.html` para que nadie vea la versión anterior.
- `assets/portada.png` es la imagen que aparece al compartir el enlace.
- La página respeta a quien tiene apagadas las animaciones y le ofrece un botón para activarlas.

Las páginas de los programas están en `watuy/` y `tachuy/`. No hay que editarlas al publicar una versión:

- Los instaladores siguen en los repositorios `watuy-downloads` y `tachuy-downloads`.
- La de Watuy lee `latest.json` y `publicada.json` desde `https://wifituga.github.io/watuy-downloads/watuy/`. El programa instalado busca ahí sus actualizaciones: no los muevas.

Tipografías: Funnel Display y NoneByte Pixel, una versión en píxeles derivada de ella. Las dos con licencia SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
