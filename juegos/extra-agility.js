'use strict';
/* Juego extra — El circuito de Lambin (agility). Se llega desde la esquina derecha del parque.
   Plataformas de lado: tú eres Lambin y recorres un circuito largo (unos 2-3 minutos) de obstáculos de perro:
   vallas que saltar, túneles por los que hay que gatear (↓), estanques helados con huecos, cajas, tablones,
   plataformas que se mueven, hielo resbaladizo, muelles, bolas de nieve que ruedan y carámbanos que caen.
   ← → andar · Espacio / ↑ / tocar: saltar (más rato pulsado, más alto) · ↓: agacharse.
   Hay hidrantes de punto de control: si te caes o te golpean, vuelves al último. Al final espera Patricia. */
window.JUEGOS = window.JUEGOS || {};
window.JUEGOS['extra-agility'] = {
  iniciarJuego(contenedor, alTerminar, datos = {}) {
    const { PALETA: C, texto } = Comun;
    const VEL = 100, ACEL = 1100, ACEL_HIELO = 150, GRAV = 1000, SALTO = -372, CORTE_SALTO = 0.45;
    const ALTO_PIE = 18, ALTO_AGACHADA = 10, ANCHO = 22;          // caja de choque de Lambin
    const COYOTE = 0.1, BUFFER = 0.12;

    /* ---------- El circuito (x crece hacia la derecha; el suelo está en y = 0; arriba es negativo) ---------- */
    const N = { solidos: [], vias: [], moviles: [], muelles: [], huesos: [], carambanos: [], bolas: [], banderas: [], hielos: [], decor: [], largo: 0, meta: 0 };
    let X = 0;
    const suelo = (w) => { N.solidos.push({ x: X, y: 0, w, h: 400, t: 'suelo' }); X += w; };
    const hueco = (w) => { X += w; };
    const valla = (x, alto) => N.solidos.push({ x: x - 6, y: -alto, w: 12, h: alto, t: 'valla' });
    const caja = (x, y, w, h) => N.solidos.push({ x, y, w, h, t: 'caja' });                    // y = parte de arriba
    const tunel = (x, w) => N.solidos.push({ x, y: -80, w, h: 67, t: 'tunel' });               // 13 px libres por debajo
    const via = (x, y, w) => N.vias.push({ x, y, w });                                          // tablón: se puede subir desde abajo
    const movil = (x, y, w, rango, vel, fase = 0) => N.moviles.push({ x0: x, y, w, rango, vel, fase, x, dx: 0 });
    const muelle = (x) => N.muelles.push({ x, y: -6, w: 18, h: 6 });
    const hueso = (x, y) => N.huesos.push({ x, y, cogido: false });
    const fila = (x, y, n, paso = 22) => { for (let i = 0; i < n; i++) hueso(x + i * paso, y); };
    const bandera = (x) => N.banderas.push({ x, activa: false });
    const hielo = (x0, x1) => N.hielos.push({ x0, x1 });
    const bola = (trig, vel = 78) => N.bolas.push({ trig, x: trig + 330, vel, activa: false, listo: true });
    const carambano = (x, periodo, fase) => N.carambanos.push({ x, periodo, fase, y0: -76, t: fase, estado: 'cuelga', y: -76, vy: 0 });

    let b;
    // 1. Calentamiento: vallas bajas y el primer túnel
    b = X; suelo(1560);
    fila(b + 170, -14, 5); valla(b + 430, 22); hueso(b + 430, -46);
    valla(b + 650, 22); valla(b + 780, 28); hueso(b + 780, -56);
    valla(b + 990, 22); valla(b + 1070, 22); valla(b + 1150, 22); fila(b + 990, -44, 4, 54);
    tunel(b + 1290, 150); fila(b + 1310, -6, 5, 28); bandera(b + 1500);
    // 2. El estanque helado: huecos cada vez más anchos y tablones flotantes
    b = X; suelo(170); hueco(48); suelo(130); hueco(56); suelo(120); hueco(52); suelo(100); hueco(60); suelo(150);
    hueso(b + 194, -40); hueso(b + 378, -40); hueso(b + 556, -42); hueso(b + 746, -44);
    b = X; hueco(190); via(b + 24, -22, 44); via(b + 92, -40, 44); via(b + 150, -26, 36); suelo(260);
    hueso(b + 46, -48); hueso(b + 114, -66); hueso(b + 168, -52); valla(b + 190 + 120, 24); bandera(b + 190 + 220);
    // 3. Hielo resbaladizo y bolas de nieve
    b = X; suelo(1460);
    hielo(b + 40, b + 900);
    valla(b + 260, 22); valla(b + 440, 24); fila(b + 560, -14, 4);
    bola(b + 200); bola(b + 640); bola(b + 880, 90);
    valla(b + 1050, 22); hueso(b + 1050, -46);
    tunel(b + 1180, 130); fila(b + 1190, -6, 4, 28);
    bandera(b + 1400);
    // 4. Cajas de agility y la pasarela con tablones que se mueven
    b = X; suelo(150); caja(b + 150, -24, 70, 24); caja(b + 220, -48, 70, 48); fila(b + 160, -40, 3); fila(b + 232, -64, 3); suelo(0);
    suelo(380); // la zona de las cajas (el suelo sigue debajo)
    const xs = b + 330; hueso(xs + 40, -20);
    b = X; hueco(210); movil(b + 20, -24, 56, 40, 1.2, 0); movil(b + 112, -30, 56, 44, 1.4, 1.6); hueso(b + 40, -56); hueso(b + 134, -64); suelo(240);
    valla(b + 210 + 110, 26); bandera(b + 210 + 200);
    // 5. Túneles, muelles y carámbanos
    b = X; suelo(1500);
    tunel(b + 140, 130); fila(b + 150, -6, 4, 28);
    valla(b + 380, 22);
    tunel(b + 470, 120); fila(b + 482, -6, 4, 28);
    valla(b + 640, 22); valla(b + 720, 22);
    muelle(b + 860); via(b + 830, -150, 100); fila(b + 842, -170, 4, 20);
    carambano(b + 1020, 2.6, 0); carambano(b + 1090, 2.6, 1.3); carambano(b + 1160, 2.6, 0.65); fila(b + 1000, -14, 7, 24);
    valla(b + 1280, 24);
    bandera(b + 1430);
    // 5b. Slalom de vallas y túneles seguidos
    b = X; suelo(1300);
    valla(b + 130, 22); valla(b + 210, 28); hueso(b + 210, -56); tunel(b + 330, 110); fila(b + 340, -6, 4, 24);
    valla(b + 520, 22); valla(b + 600, 22); valla(b + 680, 22); fila(b + 560, -46, 4, 40);
    tunel(b + 800, 120); valla(b + 960, 24); valla(b + 1040, 28); hueso(b + 1040, -56); tunel(b + 1110, 110);
    bandera(b + 1250);
    // 6. El gran final: de todo un poco
    b = X; suelo(190); hueco(54); suelo(130);
    valla(b + 120, 24);
    b = X; suelo(300);
    tunel(b + 70, 120); valla(b + 240, 22);
    b = X; hueco(58); suelo(120);
    b = X; hueco(190); movil(b + 20, -22, 52, 38, 1.5, 0.4); movil(b + 108, -34, 52, 38, 1.3, 2.4); suelo(380);
    hueso(b + 40, -52); hueso(b + 130, -64); bola(b + 260, 100); valla(b + 190 + 160, 26); valla(b + 190 + 260, 26);
    bandera(b + 190 + 120);
    b = X; suelo(240); valla(b + 90, 24); valla(b + 170, 28);
    b = X; hueco(60); suelo(110); hueco(60); suelo(110); hueco(56); suelo(150);
    b = X; suelo(560); fila(b + 60, -14, 6); N.meta = b + 460;
    N.largo = X;

    /* ---------- Estado ---------- */
    let jug, tiempo, aviso, flash, muertes, huesosCogidos, final, ultimoCheckpoint, nubes;
    const TOTAL_HUESOS = N.huesos.length;

    function reiniciar() {
      for (const h of N.huesos) h.cogido = false;
      for (const bd of N.banderas) bd.activa = false;
      for (const bl of N.bolas) { bl.activa = false; bl.listo = true; bl.x = bl.trig + 330; }
      for (const c of N.carambanos) { c.t = c.fase; c.estado = 'cuelga'; c.y = c.y0; c.vy = 0; }
      ultimoCheckpoint = { x: 40, y: 0 };
      jug = { x: 40, y: 0, vx: 0, vy: 0, dir: 1, enSuelo: true, agachada: false, coyote: 0, buffer: 0, saltando: false, sobre: null, inmune: 0, animacion: 0 };
      tiempo = 0; aviso = null; flash = 0; muertes = 0; huesosCogidos = 0; final = 0;
      nubes = [];
      for (let i = 0; i < 40; i++) nubes.push({ x: Math.random() * 900, y: Math.random() * 400, v: 8 + Math.random() * 12, f: Math.random() * 6 });
    }

    /* ---------- Física ---------- */
    const tocan = (a, b2) => a.x < b2.x + b2.w && a.x + a.w > b2.x && a.y < b2.y + b2.h && a.y + a.h > b2.y;
    const caja_ = (alturaCaja) => ({ x: jug.x - ANCHO / 2, y: jug.y - alturaCaja, w: ANCHO, h: alturaCaja });
    const cercanos = (x) => N.solidos.filter((s) => s.x < x + 60 && s.x + s.w > x - 60);

    function librePara(altura) {                            // ¿cabe una caja de esta altura donde está Lambin?
      const r = caja_(altura);
      return !N.solidos.some((s) => tocan(r, s));
    }

    function mover(dt, api, ent) {
      // ---- entrada ----
      const objetivo = ent.dx * VEL * (jug.agachada ? 0.42 : 1);
      const sobreHielo = N.hielos.some((h) => jug.x > h.x0 && jug.x < h.x1) && jug.enSuelo;
      const acel = sobreHielo ? ACEL_HIELO : ACEL;
      if (jug.vx < objetivo) jug.vx = Math.min(objetivo, jug.vx + acel * dt);
      else if (jug.vx > objetivo) jug.vx = Math.max(objetivo, jug.vx - acel * dt);
      if (ent.dx) jug.dir = ent.dx;
      // agacharse (en el aire también, pero solo se levanta si hay sitio)
      if (ent.abajo) jug.agachada = true;
      else if (jug.agachada && librePara(ALTO_PIE)) jug.agachada = false;
      const alto = jug.agachada ? ALTO_AGACHADA : ALTO_PIE;

      // salto con margen: se puede pulsar un poco antes de pisar y un poco después de dejar el borde
      if (ent.saltoPulsado) jug.buffer = BUFFER; else jug.buffer = Math.max(0, jug.buffer - dt);
      jug.coyote = jug.enSuelo ? COYOTE : Math.max(0, jug.coyote - dt);
      if (jug.buffer > 0 && jug.coyote > 0 && !jug.agachada) {
        jug.vy = SALTO; jug.enSuelo = false; jug.coyote = 0; jug.buffer = 0; jug.saltando = true; jug.sobre = null;
        Sonido.efecto('carta');
      }
      if (!ent.saltar && jug.saltando && jug.vy < 0) { jug.vy *= Math.pow(CORTE_SALTO, dt * 14); }   // soltar el salto lo acorta
      if (jug.vy >= 0) jug.saltando = false;
      jug.vy = Math.min(560, jug.vy + GRAV * dt);

      // plataformas móviles: arrastran a quien está encima
      if (jug.sobre) jug.x += jug.sobre.dx;

      // ---- horizontal ----
      jug.x += jug.vx * dt;
      let r = { x: jug.x - ANCHO / 2, y: jug.y - alto + 0.01, w: ANCHO, h: alto - 0.02 };
      for (const s of cercanos(jug.x)) {
        if (!tocan(r, s)) continue;
        if (jug.vx > 0 || (jug.vx === 0 && jug.x < s.x + s.w / 2)) jug.x = s.x - ANCHO / 2; else jug.x = s.x + s.w + ANCHO / 2;
        jug.vx = 0;
        r.x = jug.x - ANCHO / 2;
      }
      if (jug.x < ANCHO / 2) { jug.x = ANCHO / 2; jug.vx = Math.max(0, jug.vx); }

      // ---- vertical ----
      const yAntes = jug.y;
      jug.y += jug.vy * dt;
      jug.enSuelo = false; jug.sobre = null;
      r = { x: jug.x - ANCHO / 2, y: jug.y - alto, w: ANCHO, h: alto };
      for (const s of cercanos(jug.x)) {
        if (!tocan(r, s)) continue;
        if (jug.vy >= 0) { jug.y = s.y; jug.vy = 0; jug.enSuelo = true; }
        else { jug.y = s.y + s.h + alto; jug.vy = 0; }
        r.y = jug.y - alto;
      }
      if (jug.vy >= 0 || jug.enSuelo) {
        const pies = { x: jug.x - ANCHO / 2 + 2, w: ANCHO - 4 };
        const apoyos = [...N.vias, ...N.moviles];
        for (const v of apoyos) {
          const vx = v.dx !== undefined ? v.x : v.x;
          if (pies.x < vx + v.w && pies.x + pies.w > vx && yAntes <= v.y + 0.5 && jug.y >= v.y) {
            jug.y = v.y; jug.vy = 0; jug.enSuelo = true; jug.sobre = v.dx !== undefined ? v : null;
          }
        }
        for (const m of N.muelles) {
          if (pies.x < m.x + m.w && pies.x + pies.w > m.x && yAntes <= m.y + 0.5 && jug.y >= m.y && jug.vy >= 0) {
            jug.y = m.y; jug.vy = -600; jug.enSuelo = false; jug.saltando = false; jug.coyote = 0;
            Sonido.efecto('boing');
          }
        }
      }
    }

    function morir(api, motivo) {
      if (jug.inmune > 0 || final > 0) return;
      muertes++; flash = 0.5; jug.inmune = 1.2;
      Sonido.efecto('golpe');
      aviso = { texto: motivo, t: 1.3 };
      jug.x = ultimoCheckpoint.x; jug.y = ultimoCheckpoint.y; jug.vx = 0; jug.vy = 0; jug.enSuelo = true; jug.agachada = false; jug.sobre = null;
      for (const bl of N.bolas) if (bl.activa) { bl.activa = false; bl.listo = bl.trig > jug.x; bl.x = bl.trig + 330; }
      for (const c of N.carambanos) { c.estado = 'cuelga'; c.y = c.y0; c.vy = 0; }
    }

    /* ---------- Bucle ---------- */
    let ultimaPulsacion = 0;
    function paso(dt, api, ent) {
      tiempo += dt;
      if (flash > 0) flash -= dt;
      if (aviso) { aviso.t -= dt; if (aviso.t <= 0) aviso = null; }
      if (jug.inmune > 0) jug.inmune -= dt;
      for (const m of N.moviles) { const antes = m.x; m.x = m.x0 + Math.sin(tiempo * m.vel + m.fase) * m.rango; m.dx = m.x - antes; }

      if (final > 0) {                                      // al llegar a la meta: se queda trotando hacia Patricia
        final += dt; jug.vx = 0;
        if (final > 0.3) jug.dir = 1;
        return;
      }
      mover(dt, api, ent);
      jug.animacion += dt * (Math.abs(jug.vx) / VEL);

      // hielo: la nieve no tiene nada que ver (solo cambia el agarre); huecos: al fondo del estanque
      if (jug.y > 150) morir(api, '¡AL AGUA!');

      // huesos
      for (const h of N.huesos) {
        if (h.cogido) continue;
        if (Math.abs(h.x - jug.x) < 15 && h.y < jug.y + 4 && h.y > jug.y - (jug.agachada ? ALTO_AGACHADA : ALTO_PIE) - 14) {
          h.cogido = true; huesosCogidos++; Sonido.efecto('coger');
          api.aviso('+1', h.x - camX, escena.y0 + h.y - 8, C.oroClaro);
        }
      }
      // puntos de control
      for (const bd of N.banderas) {
        if (!bd.activa && jug.x > bd.x) {
          bd.activa = true; ultimoCheckpoint = { x: bd.x + 20, y: 0 };
          Sonido.efecto('pareja'); aviso = { texto: '¡PUNTO DE CONTROL!', t: 1.4 };
        }
      }
      // bolas de nieve que ruedan hacia ti
      for (const bl of N.bolas) {
        if (!bl.activa && bl.listo && jug.x > bl.trig - 40 && jug.x < bl.trig + 10) { bl.activa = true; bl.listo = false; bl.x = jug.x + 330; }
        if (bl.activa) {
          bl.x -= bl.vel * dt;
          if (bl.x < jug.x - 400) bl.activa = false;
          else if (Math.abs(bl.x - jug.x) < 14 && jug.y > -10) morir(api, '¡UNA BOLA DE NIEVE!');
        }
      }
      // carámbanos: tiemblan y caen cada cierto tiempo
      for (const c of N.carambanos) {
        c.t += dt;
        const fase = c.t % c.periodo;
        if (c.estado === 'cuelga' && fase > c.periodo - 0.7 && Math.abs(c.x - jug.x) < 220) c.estado = 'tiembla';
        if (c.estado === 'tiembla' && fase < 0.1) { c.estado = 'cae'; c.vy = 0; }
        if (c.estado === 'tiembla' && fase > c.periodo - 0.05) { c.estado = 'cae'; c.vy = 0; }
        if (c.estado === 'cae') {
          c.vy += 900 * dt; c.y += c.vy * dt;
          if (c.y >= -2) { c.estado = 'rota'; c.rota = 0.4; }
          else if (Math.abs(c.x - jug.x) < 9 && c.y + 14 > jug.y - (jug.agachada ? ALTO_AGACHADA : ALTO_PIE) && c.y < jug.y) morir(api, '¡UN CARÁMBANO!');
        } else if (c.estado === 'rota') { c.rota -= dt; if (c.rota <= 0) { c.estado = 'cuelga'; c.y = c.y0; c.vy = 0; } }
      }
      // meta
      if (jug.x > N.meta) {
        final = 0.001; Sonido.efecto('completar');
        api.ganar();
      }
    }

    function actualizar(dt, api) {
      geometria(api);
      const e = api.entrada;
      const ent = {
        dx: (e.derecha ? 1 : 0) - (e.izquierda ? 1 : 0),
        abajo: !!e.abajo,
        saltar: !!(e.arriba || e.accion || e.puntero.abajo),
        saltoPulsado: e.pulsado('arriba') | e.pulsado('accion') | e.pulsado('toque')
      };
      // pasos pequeños para que no atraviese nada
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      for (let i = 0; i < n; i++) paso(dt / n, api, i === 0 ? ent : { ...ent, saltoPulsado: false });
      const objetivo = Math.max(0, Math.min(N.largo - api.ancho + 40, jug.x - api.ancho * 0.38));
      camX += (objetivo - camX) * Math.min(1, dt * 7);
      for (const c of nubes) { c.y += c.v * dt; if (c.y > api.alto + 4) { c.y = -4; c.x = Math.random() * 900; } }
    }

    /* ---------- Dibujo ---------- */
    let camX = 0, escena = { y0: 170, alto: 240 };
    function geometria(api) { escena = { y0: Math.floor(api.alto * 0.74), alto: api.alto }; }

    const fondos = {};
    function capaFondo(clave, ancho, alto, dibujo) {
      return fondos[clave] || (fondos[clave] = (() => { const [cv, g] = Sprites.lienzoAux(ancho, alto); dibujo(g); return cv; })());
    }
    function repetir(ctx, cv, factor, base, ancho, y) {
      const w = cv.width;
      let x0 = -((camX * factor) % w);
      for (let x = x0; x < ancho; x += w) ctx.drawImage(cv, Math.round(x), y);
    }

    function dibujarHueso(ctx, x, y, t) {
      const b2 = Math.floor(t * 3 + x * 0.05) % 2;
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x - 4, y - 1 - b2, 8, 3);
      ctx.fillRect(x - 5, y - 2 - b2, 2, 2); ctx.fillRect(x - 5, y + 1 - b2, 2, 2); ctx.fillRect(x + 3, y - 2 - b2, 2, 2); ctx.fillRect(x + 3, y + 1 - b2, 2, 2);
      ctx.fillStyle = '#c5d3ea'; ctx.fillRect(x - 3, y + 1 - b2, 6, 1);
    }

    function dibujar(ctx, api) {
      const { ancho, alto } = api, y0 = escena.y0, t = api.t, cx = Math.round(camX);
      const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x - cx), Math.round(y0 + y), w, h); };
      ctx.fillStyle = '#161b42'; ctx.fillRect(0, 0, ancho, alto);                    // limpia todo (también la franja bajo las colinas)
      Comun.fondoNoche(ctx, t, y0 - 10, ancho);
      // colinas y abetos lejanos (se mueven más despacio)
      const colinas = capaFondo('col' + alto, 640, 60, (g) => {
        for (let x = 0; x < 640; x++) { const a = 24 + Math.round(10 * Math.sin(x / 41) + 6 * Math.sin(x / 17 + 1)); g.fillStyle = '#161b42'; g.fillRect(x, 60 - a, 1, a); g.fillStyle = '#aab8d8'; g.fillRect(x, 60 - a, 1, 1); }
      });
      repetir(ctx, colinas, 0.15, 0, ancho, y0 - 70);
      const abetos = capaFondo('abe' + alto, 480, 60, (g) => { for (let x = 10, i = 0; x < 480; x += 30 + (i * 19) % 26, i++) Sprites.abeto(g, x, 60, 30 + (i * 11) % 24); });
      repetir(ctx, abetos, 0.4, 0, ancho, y0 - 62);
      // nieve del suelo más allá del camino y fondo de los huecos (agua helada)
      ctx.fillStyle = '#0d1a40'; ctx.fillRect(0, y0 + 14, ancho, alto - y0 - 14);
      Sprites.tramar(ctx, 0, y0 + 14, ancho, 26, '#1b2f6e', (x, y) => 1 - (y - y0 - 14) / 26);
      // farolas del camino
      for (let lx = Math.floor((cx - 30) / 260) * 260 + 130; lx < cx + ancho + 30; lx += 260) {
        R('#2b2b36', lx, -44, 2, 44); R(C.tinta, lx - 3, -52, 8, 7); R(C.oroClaro, lx - 2, -51, 6, 5); R(C.nieve, lx - 3, -54, 8, 2);
        Sprites.tramar(ctx, lx - cx - 14, y0 - 66, 30, 30, '#ffd98a', (xx, yy) => 0.45 - Math.hypot(xx - (lx - cx) - 1, yy - (y0 - 49)) / 42);
      }
      // suelo
      for (const s of N.solidos) {
        if (s.t !== 'suelo' || s.x + s.w < cx - 4 || s.x > cx + ancho + 4) continue;
        const x1 = Math.max(s.x, cx - 4), x2 = Math.min(s.x + s.w, cx + ancho + 4);
        ctx.fillStyle = C.nieve2; ctx.fillRect(Math.round(x1 - cx), y0, Math.round(x2 - x1), 14);
        ctx.fillStyle = C.nieve; ctx.fillRect(Math.round(x1 - cx), y0, Math.round(x2 - x1), 3);
        ctx.fillStyle = C.nieve3; ctx.fillRect(Math.round(x1 - cx), y0 + 12, Math.round(x2 - x1), 2);
        ctx.fillStyle = '#b4c2de'; for (let px = Math.ceil(x1 / 12) * 12; px < x2; px += 12) ctx.fillRect(Math.round(px - cx), y0 + 6 + (px / 12) % 3 * 2, 2, 1);
        ctx.fillStyle = '#2a3a78'; ctx.fillRect(Math.round(x1 - cx), y0 + 14, Math.round(x2 - x1), alto - y0);
        Sprites.tramar(ctx, Math.round(x1 - cx), y0 + 14, Math.round(x2 - x1), 20, '#3a4a98', (xx, yy) => 1 - (yy - y0 - 14) / 20);
      }
      // hielo
      for (const h of N.hielos) {
        if (h.x1 < cx || h.x0 > cx + ancho) continue;
        const a = Math.max(h.x0, cx), z = Math.min(h.x1, cx + ancho);
        ctx.fillStyle = C.hielo2; ctx.fillRect(Math.round(a - cx), y0, Math.round(z - a), 3);
        ctx.fillStyle = C.blanco; for (let px = Math.ceil(a / 18) * 18; px < z; px += 18) ctx.fillRect(Math.round(px - cx), y0, 4, 1);
      }
      // adornos: tablones, cajas, vallas, túneles
      for (const v of N.vias) {
        if (v.x + v.w < cx || v.x > cx + ancho) continue;
        R('#8f5524', v.x, v.y, v.w, 4); R('#c98a3a', v.x, v.y, v.w, 2); R('#5c3414', v.x + 4, v.y + 4, 3, 8); R('#5c3414', v.x + v.w - 7, v.y + 4, 3, 8);
      }
      for (const m of N.moviles) {
        if (m.x + m.w < cx || m.x > cx + ancho) continue;
        R('#2f6ad0', m.x, m.y, m.w, 4); R('#6a9af0', m.x, m.y, m.w, 2); R('#16161c', m.x + 4, m.y + 4, m.w - 8, 2);
      }
      for (const m of N.muelles) {
        if (m.x + m.w < cx || m.x > cx + ancho) continue;
        R(C.rojoOsc, m.x, m.y + 2, m.w, 4); R(C.rojo, m.x + 2, m.y, m.w - 4, 3); R(C.nieve, m.x + 5, m.y, 3, 1);
      }
      for (const s of N.solidos) {
        if (s.t === 'suelo' || s.x + s.w < cx || s.x > cx + ancho) continue;
        if (s.t === 'caja') {
          R('#5c3414', s.x, s.y, s.w, s.h); R('#a9763f', s.x + 2, s.y + 2, s.w - 4, s.h - 4);
          for (let yy = s.y + 2; yy < s.y + s.h - 2; yy += 6) R('#8f5524', s.x + 2, yy + 5, s.w - 4, 1);
          for (let xx = s.x + 11; xx < s.x + s.w - 4; xx += 24) R('#8f5524', xx, s.y + 2, 1, s.h - 4);
          R(C.nieve, s.x, s.y - 2, s.w, 3);
        } else if (s.t === 'valla') {
          R('#8f5524', s.x, s.y, 3, -s.y); R('#8f5524', s.x + 9, s.y, 3, -s.y);
          for (let k = 0; k < 3; k++) { R(k % 2 ? C.blanco : C.rojo, s.x + k * 4, s.y, 4, 4); }
        } else if (s.t === 'tunel') {
          // montículo nevado con un paso bajo (13 px): hay que agacharse
          for (let k = 0; k < 67; k += 1) {
            const inset = k < 8 ? 8 - k : 0, col = k < 5 ? C.nieve : k < 30 ? C.nieve2 : C.nieve3;
            ctx.fillStyle = col; ctx.fillRect(Math.round(s.x - cx + inset), Math.round(y0 + s.y + k), s.w - inset * 2, 1);
          }
          R('#8a5a2e', s.x, -13, 6, 13); R('#8a5a2e', s.x + s.w - 6, -13, 6, 13); R('#16161c', s.x + 6, -13, s.w - 12, 13);
          R('#2f6ad0', s.x, -17, s.w, 4); R(C.nieve, s.x + 2, -16, s.w - 4, 1);
          texto(ctx, 'ABAJO', Math.round(s.x - cx + s.w / 2), Math.round(y0 - 60), '#aab8d8', { centro: true });
        }
      }
      // huesos
      for (const h of N.huesos) if (!h.cogido && h.x > cx - 10 && h.x < cx + ancho + 10) dibujarHueso(ctx, Math.round(h.x - cx), Math.round(y0 + h.y), t);
      // hidrantes (puntos de control)
      for (const bd of N.banderas) {
        if (bd.x < cx - 20 || bd.x > cx + ancho) continue;
        R('#7a1c24', bd.x - 4, -15, 8, 15); R(bd.activa ? C.verde : C.rojo, bd.x - 3, -14, 6, 13); R(C.nieve, bd.x - 3, -14, 2, 13);
        R('#7a1c24', bd.x - 6, -12, 12, 3); R(bd.activa ? C.verdeOsc : C.rojoOsc, bd.x - 5, -19, 10, 5);
        R('#16161c', bd.x - 1, -10, 2, 2);
        if (bd.activa) { R(C.verde, bd.x + 5, -30, 10, 6); R('#8f5524', bd.x + 4, -32, 2, 22); }
      }
      // carámbanos
      for (const c of N.carambanos) {
        if (c.x < cx - 20 || c.x > cx + ancho + 20) continue;
        R('#7a5a3a', c.x - 10, c.y0 - 4, 20, 4);
        if (c.estado === 'rota') { R(C.hielo, c.x - 5, -3, 3, 3); R(C.hielo, c.x + 3, -4, 3, 3); R(C.hielo2, c.x - 1, -2, 2, 2); continue; }
        const dx = c.estado === 'tiembla' ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0, y = c.y;
        R(C.hielo3, c.x - 3 + dx, y, 7, 3); R(C.hielo2, c.x - 2 + dx, y + 3, 5, 4); R(C.hielo, c.x - 1 + dx, y + 7, 3, 5); R(C.blanco, c.x + dx, y + 12, 1, 2);
      }
      // bolas de nieve
      for (const bl of N.bolas) if (bl.activa) {
        const bx = Math.round(bl.x - cx);
        ctx.fillStyle = C.nieve3; Sprites.disco(ctx, bx, y0 - 8, 8); ctx.fillStyle = C.blanco; Sprites.disco(ctx, bx - 1, y0 - 9, 6);
        ctx.fillStyle = C.nieve4; const o = Math.floor(bl.x / 6) % 4; ctx.fillRect(bx - 4 + o, y0 - 8, 2, 1); ctx.fillRect(bx + 1 - o, y0 - 5, 2, 1);
      }
      // la meta: arco, Patricia esperando y un lazo
      {
        const mx = N.meta;
        R('#8f5524', mx - 20, -64, 5, 64); R('#8f5524', mx + 60, -64, 5, 64); R(C.rojo, mx - 22, -70, 90, 9);
        texto(ctx, 'META', Math.round(mx + 23 - cx), Math.round(y0 - 69), C.blanco, { centro: true });
        for (let k = 0; k < 11; k++) R(k % 2 ? C.tinta : C.blanco, mx - 20 + k * 8, -61, 8, 3);
        const lleg = final > 0;
        Sprites.personaje(ctx, Math.round(mx + 80 - cx), y0, -1, lleg && Math.floor(t * 6) % 2 ? 'andar' : 'idle', t);
        if (lleg) for (let k = 0; k < 3; k++) { const hy = y0 - 42 - ((t * 20 + k * 9) % 18); ctx.fillStyle = C.rojoClaro; ctx.fillRect(Math.round(mx + 74 - cx + k * 6), Math.round(hy), 3, 3); }
      }
      // Lambin
      {
        const parpadeo = jug.inmune > 0 && Math.floor(t * 14) % 2;
        if (!parpadeo) {
          let pose = jug.agachada ? 'agachada' : !jug.enSuelo ? 'salto' : Math.abs(jug.vx) > 6 ? 'andar' : 'quieta';
          Comun.mascota(ctx, 'lambin', Math.round(jug.x - cx), Math.round(y0 + jug.y), jug.dir, jug.animacion || t, pose);
        }
      }
      // nieve que cae
      ctx.fillStyle = C.nieve;
      for (const c of nubes) ctx.fillRect(Math.round(c.x % ancho), Math.round(c.y), 1, 1);
      if (flash > 0) { ctx.globalAlpha = Math.min(0.5, flash); ctx.fillStyle = C.rojo; ctx.fillRect(0, 0, ancho, alto); ctx.globalAlpha = 1; }

      // marcadores: huesos y recorrido
      const e = api.textoEscala, hc = Comun.altoTexto(e) + 8;
      const t1 = `HUESOS ${huesosCogidos}/${TOTAL_HUESOS}`;
      Comun.caja(ctx, 6, 6, Comun.medir(t1, e) + 8, hc); texto(ctx, t1, 10, 10, C.oroClaro, { escala: e });
      const wb = Math.min(110, Math.floor(ancho * 0.3)), xb = 6, yb = 6 + hc + 6;
      Comun.caja(ctx, xb, yb, wb + 8, 12);
      ctx.fillStyle = C.nocheClara; ctx.fillRect(xb + 4, yb + 4, wb, 4);
      ctx.fillStyle = C.verde; ctx.fillRect(xb + 4, yb + 4, Math.round(wb * Math.min(1, jug.x / N.meta)), 4);
      for (const bd of N.banderas) { ctx.fillStyle = bd.activa ? C.oroClaro : C.nieve4; ctx.fillRect(xb + 4 + Math.round(wb * bd.x / N.meta), yb + 3, 1, 6); }
      ctx.fillStyle = C.blanco; ctx.fillRect(xb + 3 + Math.round(wb * Math.min(1, jug.x / N.meta)), yb + 2, 3, 8);
      if (aviso) {
        const em = Comun.medir(aviso.texto, e + 1) + 20 <= ancho ? e + 1 : e;
        texto(ctx, aviso.texto, Math.floor(ancho / 2), Math.floor(alto * 0.2), C.oroClaro, { escala: em, centro: true, sombra: C.tinta });
      }
    }

    /* ---------- Pruebas (solo en modo debug): simulación sin dibujar y un «robot» que juega ---------- */
    if (Dias.debug) {
      window.agilityDebug = () => ({ x: Math.round(jug.x), y: Math.round(jug.y), muertes, huesos: huesosCogidos, largo: N.largo, meta: N.meta, final: final > 0, t: Math.round(tiempo) });
      window.agilityN = N; window.agilityEstado = () => ({ jug, ultimoCheckpoint });
      window.agilityIr = (x) => { jug.x = x; jug.y = 0; jug.vx = 0; jug.vy = 0; ultimoCheckpoint = { x, y: 0 }; };
      window.agilitySim = (opciones = {}) => {
        const apiFalso = { ancho: 400, alto: 240, aviso() {}, ganar() {}, entrada: {} };
        reiniciar();
        const muertesPos = [];
        let ultimaMuertes = 0, t = 0, ult = 0;
        while (final === 0 && t < 900) {
          // robot: siempre a la derecha; salta ante obstáculos o bordes; gatea ante túneles
          const ahead = (d) => jug.x + d;
          let saltar = false, abajo = false;
          for (const s of N.solidos) {
            if (s.t === 'suelo') continue;
            const dist = s.x - (jug.x + ANCHO / 2);
            if (s.t === 'tunel') { if (dist < 34 && jug.x - ANCHO / 2 < s.x + s.w + 4) abajo = true; continue; }
            if (dist > 0 && dist < 30 && -s.y > 0) saltar = true;
          }
          const apoyoEn = (x) => {
            const bajo = (r) => x > r.x && x < r.x + r.w;
            return N.solidos.some((s) => (s.t === 'suelo' || s.t === 'caja') && bajo(s) && s.y >= jug.y - 30 && s.y <= jug.y + 20)
              || N.vias.some((v) => bajo(v) && v.y >= jug.y - 6 && v.y <= jug.y + 24) || N.moviles.some((v) => bajo(v) && v.y >= jug.y - 6 && v.y <= jug.y + 24);
          };
          if (jug.enSuelo && !apoyoEn(ahead(ANCHO / 2 + 6))) saltar = true;
          for (const bl of N.bolas) if (bl.activa && bl.x > jug.x && bl.x - jug.x < 70 && bl.x - jug.x > 40 && jug.enSuelo) saltar = true;
          for (const c of N.carambanos) if (Math.abs(c.x - jug.x) < 40 && c.estado !== 'rota' && jug.x < c.x) { if (c.estado === 'tiembla' || c.estado === 'cae') abajo = false; }
          // muelle: se salta sobre él para llegar arriba, sin hacer nada especial
          // plataforma alta a la derecha: saltar si hay un tablón/móvil a la altura de un salto al alcance
          if (!jug.enSuelo && jug.vy < 0 && jug.saltando) saltar = true;                 // el robot mantiene el salto hasta arriba
          const entrada = { dx: 1, abajo, saltar, saltoPulsado: saltar && jug.enSuelo };
          ult = saltar ? 1 : 0;
          const px = Math.round(jug.x), py = Math.round(jug.y); paso(1 / 60, apiFalso, entrada);
          t += 1 / 60;
          if (muertes !== ultimaMuertes) { muertesPos.push(px + ',' + py + ' ' + (aviso && aviso.texto)); ultimaMuertes = muertes; }
          if (muertesPos.length > 60) break;
        }
        return { ganado: final > 0, segundos: Math.round(t), muertes: muertesPos, x: Math.round(jug.x), largo: N.largo, huesos: huesosCogidos, total: TOTAL_HUESOS };
      };
    }

    return Comun.crearJuego(contenedor, alTerminar, {
      titulo: datos.titulo || 'CIRCUITO DE LAMBIN',
      flechas: ['izquierda', 'derecha', 'arriba', 'abajo'],
      instruccion: datos.instruccion || 'ERES LAMBIN: RECORRE EL CIRCUITO DE AGILITY. ← → ANDAR · ESPACIO O ↑ SALTAR (MAS RATO, MAS ALTO) · ↓ AGACHARSE EN LOS TUNELES. LOS HIDRANTES GUARDAN TU SITIO. ¡PATRICIA TE ESPERA EN LA META!',
      sinDerrota: true,
      saltarTras: 600,
      pantallaCompleta: true,
      musica: 'fontanera',
      reiniciar: (api) => { geometria(api); reiniciar(); camX = 0; },
      actualizar,
      dibujar
    });
  }
};
