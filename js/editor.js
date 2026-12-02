/**
 * Editor en vivo de los apuntes de librerías JavaScript.
 *
 * Convierte cada <div class="playground"> en un editor con pestañas
 * (HTML, CSS y JS), una vista previa (iframe) y una consola.
 *
 * Uso en una página:
 *   <div class="playground" data-libs="confeti" data-alto="320">
 *     <textarea data-lang="html">...</textarea>
 *     <textarea data-lang="css">...</textarea>
 *     <textarea data-lang="js">...</textarea>
 *   </div>
 */

const LIBRERIAS = {
  confeti: ['https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js'],
  notiflix: ['https://cdn.jsdelivr.net/npm/notiflix@3.2.8/dist/notiflix-aio-3.2.8.min.js'],
  chartjs: ['https://cdn.jsdelivr.net/npm/chart.js@4'],
  dayjs: [
    'https://cdn.jsdelivr.net/npm/dayjs@1.11.13/dayjs.min.js',
    'https://cdn.jsdelivr.net/npm/dayjs@1.11.13/locale/es.js',
    'https://cdn.jsdelivr.net/npm/dayjs@1.11.13/plugin/relativeTime.js',
  ],
};

const NOMBRES_PESTANAS = { html: 'HTML', css: 'CSS', js: 'JS' };
const ALTO_POR_DEFECTO = 300;
const ESPERA_AUTOEJECUCION_MS = 900;
const SANGRIA = '  ';

// Estilos mínimos para que los ejemplos se vean bien sin escribir CSS.
const ESTILOS_BASE = `
  * { box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; margin: 1rem; color: #241a33; line-height: 1.5; }
  button { font: inherit; padding: .5rem 1rem; margin: .25rem; border: 0; border-radius: .5rem;
           background: #a21caf; color: #fff; cursor: pointer; }
  button:hover { background: #86198f; }
  button:focus-visible, input:focus-visible, select:focus-visible { outline: 3px solid #f97316; outline-offset: 2px; }
  input, select { font: inherit; padding: .4rem .6rem; border: 1px solid #9ca3af; border-radius: .4rem; }
  label { display: block; margin: .5rem 0 .25rem; font-weight: 600; }
  .grafica { max-width: 420px; margin-inline: auto; }
`;

/**
 * Quita la sangría común de todas las líneas para que el código
 * se vea alineado a la izquierda aunque en el HTML esté indentado.
 */
function quitarSangria(texto) {
  const lineas = texto.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const sangrias = lineas
    .filter((linea) => linea.trim() !== '')
    .map((linea) => linea.match(/^ */)[0].length);
  const sangriaMinima = sangrias.length ? Math.min(...sangrias) : 0;

  return lineas.map((linea) => linea.slice(sangriaMinima)).join('\n');
}

/** Script que se inyecta en el iframe para enviar console.log y errores a la página. */
function crearScriptConsola(idPlayground) {
  return `<script>
    (() => {
      const formatear = (valor) => {
        if (typeof valor !== 'object' || valor === null) return String(valor);
        try { return JSON.stringify(valor); } catch { return String(valor); }
      };
      const enviar = (tipo, valores) => parent.postMessage({
        playground: '${idPlayground}',
        tipo,
        texto: valores.map(formatear).join(' '),
      }, '*');
      const logOriginal = console.log;
      console.log = (...valores) => { enviar('log', valores); logOriginal(...valores); };
      window.addEventListener('error', (evento) => enviar('error', [evento.message]));
      window.addEventListener('unhandledrejection', (evento) => enviar('error', [String(evento.reason)]));
    })();
  <\/script>`;
}

function crearDocumentoVistaPrevia({ id, libs, html, css, js }) {
  const scriptsLibrerias = libs
    .flatMap((nombre) => LIBRERIAS[nombre] || [])
    .map((url) => `<script src="${url}"><\/script>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <style>${ESTILOS_BASE}</style>
  ${crearScriptConsola(id)}
  ${scriptsLibrerias}
  <style>${css}</style>
</head>
<body>
  ${html}
  <script>${js}<\/script>
</body>
</html>`;
}

/** Permite usar la tecla Tab dentro del editor para sangrar. */
function activarTabulador(area) {
  area.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Tab' || evento.shiftKey) return;
    evento.preventDefault();
    const { selectionStart, selectionEnd, value } = area;
    area.value = value.slice(0, selectionStart) + SANGRIA + value.slice(selectionEnd);
    area.selectionStart = area.selectionEnd = selectionStart + SANGRIA.length;
    area.dispatchEvent(new Event('input'));
  });
}

function crearBoton(texto, clase, titulo) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = clase;
  boton.textContent = texto;
  boton.title = titulo;
  return boton;
}

function crearPlayground(contenedor, indice) {
  const id = `playground-${indice}`;
  const libs = (contenedor.dataset.libs || '').split(' ').filter(Boolean);
  const alto = Number(contenedor.dataset.alto) || ALTO_POR_DEFECTO;
  const areas = [...contenedor.querySelectorAll('textarea[data-lang]')];
  const codigoOriginal = new Map();

  // --- Barra de pestañas y botones ---
  const barra = document.createElement('div');
  barra.className = 'playground__barra';

  const pestanas = document.createElement('div');
  pestanas.className = 'playground__pestanas';
  pestanas.setAttribute('role', 'tablist');
  pestanas.setAttribute('aria-label', 'Lenguajes del ejemplo');

  const editor = document.createElement('div');
  editor.className = 'playground__editor';

  areas.forEach((area, posicion) => {
    const lenguaje = area.dataset.lang;
    area.value = quitarSangria(area.value);
    codigoOriginal.set(area, area.value);
    area.id = `${id}-${lenguaje}`;
    area.spellcheck = false;
    area.setAttribute('aria-label', `Código ${NOMBRES_PESTANAS[lenguaje]}`);
    area.setAttribute('role', 'tabpanel');
    area.hidden = posicion !== areas.length - 1; // Abrimos en la pestaña JS
    activarTabulador(area);

    const pestana = crearBoton(NOMBRES_PESTANAS[lenguaje], 'playground__pestana', `Ver el código ${NOMBRES_PESTANAS[lenguaje]}`);
    pestana.setAttribute('role', 'tab');
    pestana.setAttribute('aria-controls', area.id);
    pestana.setAttribute('aria-selected', String(!area.hidden));
    pestana.addEventListener('click', () => mostrarPestana(area));
    pestanas.append(pestana);
    editor.append(area);
  });

  function mostrarPestana(areaVisible) {
    areas.forEach((area) => { area.hidden = area !== areaVisible; });
    pestanas.querySelectorAll('[role="tab"]').forEach((pestana) => {
      pestana.setAttribute('aria-selected', String(pestana.getAttribute('aria-controls') === areaVisible.id));
    });
    areaVisible.focus();
  }

  const acciones = document.createElement('div');
  acciones.className = 'playground__acciones';
  const botonEjecutar = crearBoton('Ejecutar', 'playground__ejecutar', 'Ejecutar (Ctrl + Enter)');
  const botonRestaurar = crearBoton('Restaurar', 'playground__restaurar', 'Volver al código original');
  acciones.append(botonRestaurar, botonEjecutar);
  barra.append(pestanas, acciones);

  // --- Vista previa y consola ---
  const resultado = document.createElement('div');
  resultado.className = 'playground__resultado';

  const etiquetaResultado = document.createElement('p');
  etiquetaResultado.className = 'playground__etiqueta';
  etiquetaResultado.textContent = 'Resultado';

  const marco = document.createElement('iframe');
  marco.title = 'Resultado del ejemplo';
  marco.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms');
  marco.style.height = `${alto}px`;

  const consola = document.createElement('pre');
  consola.className = 'playground__consola';
  consola.setAttribute('aria-live', 'polite');
  consola.setAttribute('aria-label', 'Consola');

  resultado.append(etiquetaResultado, marco, consola);

  const cuerpo = document.createElement('div');
  cuerpo.className = 'playground__cuerpo';
  cuerpo.append(editor, resultado);
  contenedor.append(barra, cuerpo);

  // --- Comportamiento ---
  function obtenerCodigo(lenguaje) {
    const area = areas.find((elemento) => elemento.dataset.lang === lenguaje);
    return area ? area.value : '';
  }

  function ejecutar() {
    consola.textContent = '';
    consola.hidden = true;
    marco.srcdoc = crearDocumentoVistaPrevia({
      id,
      libs,
      html: obtenerCodigo('html'),
      css: obtenerCodigo('css'),
      js: obtenerCodigo('js'),
    });
  }

  let temporizador = null;
  function programarEjecucion() {
    clearTimeout(temporizador);
    temporizador = setTimeout(ejecutar, ESPERA_AUTOEJECUCION_MS);
  }

  areas.forEach((area) => {
    area.addEventListener('input', programarEjecucion);
    area.addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) {
        evento.preventDefault();
        ejecutar();
      }
    });
  });

  botonEjecutar.addEventListener('click', ejecutar);
  botonRestaurar.addEventListener('click', () => {
    areas.forEach((area) => { area.value = codigoOriginal.get(area); });
    ejecutar();
  });

  window.addEventListener('message', ({ data }) => {
    if (!data || data.playground !== id) return;
    const linea = document.createElement('span');
    linea.className = `playground__linea playground__linea--${data.tipo}`;
    linea.textContent = data.tipo === 'error' ? `Error: ${data.texto}` : data.texto;
    consola.append(linea);
    consola.hidden = false;
    consola.scrollTop = consola.scrollHeight;
  });

  ejecutar();
}

document.querySelectorAll('.playground').forEach(crearPlayground);
