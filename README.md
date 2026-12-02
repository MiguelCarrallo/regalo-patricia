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

## Fotos de las recompensas
Las fotos van en `fotos/` (JPG de unos 720 px) y se enlazan con el campo `foto` de cada día en `dias.json`; salen bajo el mensaje de la recompensa, con marco dorado y sin salirse de la caja si son verticales.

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

- Ventanas con guiño del edificio (`ESPECIALES` en `js/edificio.js`, repartidas por columnas y plantas): tele con partido de hockey (planta 1, izquierda), cocinero con gorro (planta 2, derecha), bici de carretera colgada (planta 5, izquierda) y carteles y bandera de los Clubligans con su escudo (la V azul y amarilla, `Sprites.escudoV`) (planta 4, derecha).
- Los Clubligans animan en el parque (`clubligans` en `juegos/extra-parque.js`) y un cocinero pica verdura en la cocina del día 9 (`cocinero` en `juegos/dia09-chocolate.js`).
- Final del día 24: tras el diálogo hay una fiesta con todos saltando, fuegos artificiales, confeti y la estrella brillando (`fiesta` en `juegos/dia24-persecucion.js`).

## Regalos de Papá Noel y vales
Al volver de jugar a una puerta, si ya se ha jugado el día `tras` de algún vale (`dias.json` → `vales`: `id`, `tras`, `titulo`, `texto`), Papá Noel cruza el cielo en trineo y deja un regalo grande en la entrada del edificio (planta baja, entre las puertas 1 y 2). Patricia se acerca, pulsa Espacio (o ABRIR) y lo abre con el minijuego `juegos/extra-regalo.js` (rascar el papel); al terminar se le enseña el vale. Solo hay un regalo en el suelo a la vez. Arriba aparece un botón VALES (cuando ya ha abierto alguno) con la lista de los que lleva, sin decir cuántos faltan. El estado (`llegados` y `abiertos`) se guarda en `localStorage` (`adviento.vales`). Para cambiar qué vale llega tras qué día, basta con editar `tras` en `dias.json`.

## Créditos
Este calendario está adaptado del proyecto original **calendario-adviento** de Diego Porras Arce: <https://github.com/diegoporrasarce/calendario-adviento>. De él salen la idea, el estilo de píxel gordo y la estructura del edificio con sus 24 puertas; los textos, las fotos, los personajes y los minijuegos de esta versión se han hecho para Patricia.
