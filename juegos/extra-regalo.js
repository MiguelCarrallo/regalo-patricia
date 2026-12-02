'use strict';
/* Juego extra — El regalo de Papá Noel (el regalo grande que deja en la entrada del edificio).
   Hay que rascar el papel de regalo para abrirlo: con el ratón o el dedo se arrastra; con el teclado se mueve
   la mano con las flechas y se rasca manteniendo Espacio. Debajo está el vale (datos.vale, de dias.json → vales).
   Al rascar el 70 % del papel, se destapa del todo. */
window.JUEGOS = window.JUEGOS || {};
window.JUEGOS['extra-regalo'] = {
  iniciarJuego(contenedor, alTerminar, datos = {}) {
    const { PALETA: C, texto, caja } = Comun;
    const vale = datos.vale || { titulo: 'Vale sorpresa' };
    const X = 88, Y = 70, W = 144, H = 104;          // papel (coordenadas del lienzo de 320x240)
    const CELDA = 8, COLS = W / CELDA, FILAS = H / CELDA;
    const RADIO = 8, META = 0.7, VEL_MANO = 110;

    let papel, pctx, celdas, rascadas, mano, antes, abierto, chispas, tAbierto;

    // papel de regalo a cuadros de píxel, con trama y una cinta dorada en cruz
    function pintarPapel() {
      papel = document.createElement('canvas'); papel.width = W; papel.height = H;
      pctx = papel.getContext('2d');
      pctx.fillStyle = C.rojo; pctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if ((x + y) % 8 === 0) { pctx.fillStyle = C.rojoOsc; pctx.fillRect(x, y, 1, 1); }
        if (x % 16 === 4 && y % 16 === 4) {                       // copitos blancos
          pctx.fillStyle = C.nieve; pctx.fillRect(x - 1, y, 3, 1); pctx.fillRect(x, y - 1, 1, 3);
        }
        if (x % 16 === 12 && y % 16 === 12) { pctx.fillStyle = C.oroClaro; pctx.fillRect(x, y, 2, 2); }
      }
      pctx.fillStyle = C.oro; pctx.fillRect(W / 2 - 7, 0, 14, H); pctx.fillRect(0, H / 2 - 7, W, 14);
      pctx.fillStyle = C.oroClaro; pctx.fillRect(W / 2 - 7, 0, 3, H); pctx.fillRect(0, H / 2 - 7, W, 3);
      pctx.fillStyle = C.naranja;
      for (let i = 0; i < H; i += 2) pctx.fillRect(W / 2 + 4, i, 3, 1);
      for (let i = 0; i < W; i += 2) pctx.fillRect(i, H / 2 + 4, 1, 3);
      pctx.globalCompositeOperation = 'destination-out';
    }

    function reiniciar() {
      pintarPapel();
      celdas = new Array(COLS * FILAS).fill(false); rascadas = 0;
      mano = { x: X + W / 2, y: Y + H / 2 }; antes = null;
      abierto = false; chispas = []; tAbierto = 0;
    }

    function rascarEn(x, y) {
      pctx.beginPath(); pctx.arc(x - X, y - Y, RADIO, 0, Math.PI * 2); pctx.fill();
      for (let cy = 0; cy < FILAS; cy++) for (let cx = 0; cx < COLS; cx++) {
        const i = cy * COLS + cx;
        if (celdas[i]) continue;
        const mx = X + cx * CELDA + CELDA / 2, my = Y + cy * CELDA + CELDA / 2;
        if ((mx - x) ** 2 + (my - y) ** 2 <= (RADIO - 1) ** 2) { celdas[i] = true; rascadas++; }
      }
      if (Math.random() < 0.5) chispas.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, vida: 0.5,
                                               c: Math.random() < 0.5 ? C.nieve : C.oroClaro });
    }
    // rasca por el camino entre dos puntos, para que no queden huecos al mover rápido
    function rascarLinea(x0, y0, x1, y1) {
      const pasos = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4));
      for (let i = 1; i <= pasos; i++) rascarEn(x0 + (x1 - x0) * i / pasos, y0 + (y1 - y0) * i / pasos);
    }

    function actualizar(dt, api) {
      const e = api.entrada;
      if (!abierto) {
        let rasca = null;
        if (e.puntero.abajo) {
          const p = { x: e.puntero.x, y: e.puntero.y };
          if (p.x >= X - RADIO && p.x <= X + W + RADIO && p.y >= Y - RADIO && p.y <= Y + H + RADIO) rasca = p;
          mano.x = p.x; mano.y = p.y;
        } else {
          const dx = (e.derecha ? 1 : 0) - (e.izquierda ? 1 : 0), dy = (e.abajo ? 1 : 0) - (e.arriba ? 1 : 0);
          mano.x = Math.max(X, Math.min(X + W, mano.x + dx * VEL_MANO * dt));
          mano.y = Math.max(Y, Math.min(Y + H, mano.y + dy * VEL_MANO * dt));
          if (e.accion) rasca = { x: mano.x, y: mano.y };
        }
        if (rasca) { rascarLinea(antes ? antes.x : rasca.x, antes ? antes.y : rasca.y, rasca.x, rasca.y); antes = rasca; }
        else antes = null;
        if (rascadas / celdas.length >= META) {
          abierto = true;
          for (let i = 0; i < 50; i++) chispas.push({ x: X + Math.random() * W, y: Y + Math.random() * H, vx: (Math.random() - 0.5) * 80,
                                                       vy: -40 - Math.random() * 60, vida: 0.9, c: [C.oroClaro, C.nieve, C.rojoClaro][i % 3] });
        }
      } else {
        tAbierto += dt;
        if (tAbierto > 2.2) api.ganar();
      }
      for (let i = chispas.length - 1; i >= 0; i--) {
        const c = chispas[i];
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 120 * dt; c.vida -= dt;
        if (c.vida <= 0) chispas.splice(i, 1);
      }
    }

    function dibujar(ctx, api) {
      const t = api.t;
      Comun.fondoNoche(ctx, t, api.alto, api.ancho);
      // suelo nevado
      ctx.fillStyle = C.nieve2; ctx.fillRect(0, 190, api.ancho, api.alto - 190);
      ctx.fillStyle = C.nieve; for (let x = 0; x < api.ancho; x += 4) ctx.fillRect(x, 190, 2, 1);
      // la caja, con sombra
      ctx.fillStyle = C.nieve3; ctx.fillRect(X - 4, Y + H + 2, W + 8, 6);
      // la tarjeta del vale, debajo del papel
      ctx.fillStyle = C.oro; ctx.fillRect(X - 2, Y - 2, W + 4, H + 4);
      ctx.fillStyle = C.crema; ctx.fillRect(X, Y, W, H);
      ctx.fillStyle = C.rojoOsc; ctx.fillRect(X + 4, Y + 4, W - 8, 1); ctx.fillRect(X + 4, Y + H - 5, W - 8, 1);
      texto(ctx, 'VALE', X + W / 2, Y + 14, C.rojo, { escala: 3, centro: true });
      const lineas = Comun.envolver(String(vale.titulo).replace(/^vale\s+(por|para)\s+/i, '').toUpperCase(), W - 16, 1);
      lineas.slice(0, 4).forEach((l, i) => texto(ctx, l, X + W / 2, Y + 46 + i * 11, C.tinta, { centro: true }));
      // el papel por encima
      if (!abierto) ctx.drawImage(papel, X, Y);
      else if (Math.floor(t * 4) % 2) { ctx.fillStyle = C.oroClaro; ctx.fillRect(X - 2, Y - 2, W + 4, 1); ctx.fillRect(X - 2, Y + H + 1, W + 4, 1); }
      // lazo encima de la caja
      if (!abierto) {
        ctx.fillStyle = C.oro;
        ctx.fillRect(X + W / 2 - 14, Y - 10, 12, 10); ctx.fillRect(X + W / 2 + 2, Y - 10, 12, 10);
        ctx.fillStyle = C.naranja; ctx.fillRect(X + W / 2 - 14, Y - 2, 12, 2); ctx.fillRect(X + W / 2 + 2, Y - 2, 12, 2);
        ctx.fillStyle = C.oroClaro; ctx.fillRect(X + W / 2 - 3, Y - 4, 6, 6);
      }
      for (const c of chispas) { ctx.fillStyle = c.c; ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 2); }
      // la mano (un guante) y la barrita de progreso
      if (!abierto) {
        const mx = Math.round(mano.x), my = Math.round(mano.y);
        ctx.fillStyle = C.tinta; ctx.fillRect(mx - 4, my - 4, 9, 9);
        ctx.fillStyle = C.nieve; ctx.fillRect(mx - 3, my - 3, 7, 7);
        ctx.fillStyle = C.nieve3; ctx.fillRect(mx - 3, my + 2, 7, 2);
        const p = Math.min(1, rascadas / celdas.length / META);
        ctx.fillStyle = C.tinta; ctx.fillRect(X - 1, Y + H + 12, W + 2, 8);
        ctx.fillStyle = C.nocheClara; ctx.fillRect(X, Y + H + 13, W, 6);
        ctx.fillStyle = C.oro; ctx.fillRect(X, Y + H + 13, Math.round(W * p), 6);
      }
    }

    return Comun.crearJuego(contenedor, alTerminar, {
      titulo: (datos.titulo || '¡Un regalo de Papá Noel!').toUpperCase(),
      instruccion: datos.instruccion || 'RASCA EL PAPEL DE REGALO. CON EL RATÓN O EL DEDO, ARRASTRA; CON EL TECLADO, FLECHAS Y ESPACIO.',
      flechas: ['izquierda', 'derecha', 'arriba', 'abajo'],
      sinDerrota: true,
      reiniciar,
      actualizar,
      dibujar
    });
  }
};
