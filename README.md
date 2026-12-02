# ⚡ Librerías JavaScript · Apuntes interactivos

Apuntes para el alumnado de DAW con explicaciones breves y editores en vivo (HTML, CSS y JS) para practicar con cuatro librerías:

| Página | Librería | Para qué sirve |
| --- | --- | --- |
| `confeti.html` | [canvas-confetti](https://github.com/catdad/canvas-confetti) | Lanzar confeti para celebrar |
| `alertas.html` | [Notiflix](https://notiflix.github.io/) | Avisos, alertas, confirmaciones y cargas |
| `graficas.html` | [Chart.js](https://www.chartjs.org/) | Gráficas animadas |
| `fechas.html` | [Day.js](https://day.js.org/) | Trabajar con fechas en español |

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo, `librerias-js`).
2. Sube todos los archivos de esta carpeta a la rama `main`.
3. En el repositorio, entra en **Settings → Pages**.
4. En **Source** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
5. En un par de minutos la web estará en `https://TU-USUARIO.github.io/librerias-js/`.

No necesita instalación ni compilación: las librerías se cargan desde el CDN de jsDelivr.

## Estructura

```
├── index.html        Portada
├── confeti.html      canvas-confetti
├── alertas.html      Notiflix
├── graficas.html     Chart.js
├── fechas.html       Day.js
├── css/estilos.css   Estilos de toda la web
└── js/editor.js      Editor en vivo (pestañas, vista previa y consola)
```

## Añadir un ejemplo nuevo

Copia este bloque en cualquier página. En `data-libs` indica qué librerías carga la vista previa
(`confeti`, `notiflix`, `chartjs`, `dayjs`; se pueden combinar separadas por espacios) y en `data-alto` la altura en píxeles.

```html
<div class="playground" data-libs="confeti" data-alto="280">
  <textarea data-lang="html">
    <button id="boton">Hola</button>
  </textarea>
  <textarea data-lang="css">
    button { font-size: 2rem; }
  </textarea>
  <textarea data-lang="js">
    document.querySelector('#boton').addEventListener('click', () => confetti());
  </textarea>
</div>
```

Para añadir otra librería, agrégala al objeto `LIBRERIAS` al principio de `js/editor.js`.
