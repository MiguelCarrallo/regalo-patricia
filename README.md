# Calendario de adviento de Patricia

Juego web en HTML/CSS/JS puro (sin frameworks ni build). Un edificio de 6 plantas con 24 puertas: el día 1 está abajo a la izquierda y el 24 arriba a la derecha.

## Controles
- **← / →**: andar.
- **↑ / ↓** junto a la escalera (lateral derecho): subir y bajar de planta.
- **Espacio / Enter** delante de una puerta: abrirla.
- En móvil aparecen botones táctiles.

Una puerta solo se abre si su número ≤ el día actual de diciembre (en noviembre, ninguna). Desde el 25 de diciembre y hasta octubre quedan todas accesibles. El progreso se guarda en `localStorage`.

## Probarlo en local
`dias.json` se carga con `fetch`, y los navegadores lo bloquean con `file://`. Sirve la carpeta con cualquier servidor estático:

```
py -m http.server 8000
```
y abre <http://localhost:8000/>.

### Reiniciar el progreso
Abre la página con `?reiniciar=1` (por ejemplo `https://miguelcarrallo.github.io/regalo-patricia/?reiniciar=1`): borra lo guardado en ese navegador (puertas jugadas, intro del muñeco, extras y récords) y vuelve a empezar. Hay que hacerlo en cada dispositivo (y en la app de la pantalla de inicio, que guarda aparte).

### Simular la fecha
Añade `?debug=1&dia=N` a la URL, por ejemplo `http://localhost:8000/?debug=1&dia=12` (con `dia=0` simulas antes de diciembre). En modo debug el progreso se guarda aparte. Con `&abrir=N` se abre esa puerta nada más cargar, para probar su contenido.

## Juegos extra (fuera de las 24 puertas)
Se pueden jugar siempre, también antes de diciembre. Su contenido está en `dias.json` (claves `canelones`, `bocadillo`, `parque`, `agility`) y se abren con `Dias.abrirExtra(nombre)`.

| extra | dónde está |
|-------|-----------|
| Canelones | en la calle |
| Bocadillo kilométrico | en la ventanilla de la planta baja |
| El parque de Lambin | easter egg: en la planta baja, andar a la izquierda más allá del muñeco de nieve |
| Circuito de agility | easter egg dentro del parque: seguir andando contra el borde derecho (cartel «AGILITY») |

Cómo funciona cada uno está en `MINIJUEGOS.md`.

## Contenido (`dias.json`)
Cada día tiene `dia`, `tipo`, `titulo` y según el tipo:

| tipo | campos |
|------|--------|
| `mensaje` | `texto` |
| `dialogo` | `personaje` (nombre), `retrato` (clave en `RETRATOS` de `js/sprites.js`), `lineas` (lista de frases que se pasan con Espacio) |
| `foto` | `imagen` (ruta en `fotos/`), `texto`, `alt` opcional |
| `minijuego` | `juego` (nombre del archivo en `juegos/`), `texto`, `recompensa` opcional |

## Añadir un minijuego
Crea `juegos/<nombre>.js` y regístralo (ver `juegos/ejemplo.js`):

```js
window.JUEGOS = window.JUEGOS || {};
window.JUEGOS.<nombre> = {
  iniciarJuego(contenedor, alTerminar) {
    // dibuja en `contenedor`; llama a alTerminar() al ganar
    return () => { /* limpieza opcional */ };
  }
};
```
Se carga solo al entrar en esa puerta.

## Publicar en GitHub Pages
1. Sube el proyecto a un repositorio de GitHub (`index.html` en la raíz del repo).
2. En el repo: **Settings → Pages**.
3. En *Build and deployment* elige **Deploy from a branch**, rama `main` (o la que uses), carpeta `/ (root)`, y guarda.
4. Tras un minuto estará en `https://<usuario>.github.io/<repositorio>/`.

El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll.

## Página de regalo
`regalo.html` es una página aparte (el enlace que se manda a Patricia): una caja de regalo que se abre al tocarla (o con Espacio/Enter), con confeti, y un botón que lleva al calendario. Todo el dibujo depende solo de dos tiempos, así que `regalo.html?fotograma=T&abierto=A` dibuja un instante fijo (así se generó el GIF del correo).

## Detalles escondidos
- El cartel «CASA DE LOS CA-CAS» del tejado (apellido familiar de Patricia) se dibuja en `crearFondo` de `js/edificio.js`; el día 23 los CA-CAS también salen en un saludo y en la recompensa (`dias.json`).

- La coneja rosa del balcón de la planta 3 (personaje original) saluda y enseña un corazón cuando Patricia pasa cerca; está en `dibujarConeja` de `js/edificio.js`.

## Créditos
Este calendario está adaptado del proyecto original **calendario-adviento** de Diego Porras Arce: <https://github.com/diegoporrasarce/calendario-adviento>. De él salen la idea, el estilo de píxel gordo y la estructura del edificio con sus 24 puertas; los textos, las fotos, los personajes y los minijuegos de esta versión se han hecho para Patricia.
