'use strict';
/* Juego extra escondido — El parque de Lambin (easter egg: en la planta baja, andando hacia la izquierda
   más allá del muñeco de nieve). Un parque nevado de noche: Patricia lanza la pelota (Espacio, o tocar donde
   quiere que caiga) y Lambin corre a por ella, la recoge y se la trae. De fondo pasean personas, corredores,
   niños y otros perritos. No se gana ni se pierde: se sale con la X. */
window.JUEGOS = window.JUEGOS || {};
window.JUEGOS['extra-parque'] = {
  iniciarJuego(contenedor, alTerminar, datos = {}) {
    const { PALETA: C, texto } = Comun;
    const VEL = 62;                         // Patricia andando (px/s)
    const VEL_CORRE = 128, VEL_VUELVE = 104, VEL_SIGUE = 52;   // Lambin: a por la pelota, de vuelta con ella, y siguiendo a Patricia
    const G = 320;                          // gravedad de la pelota
    const ABRIGOS = ['#c8383f', '#2f6ad0', '#3f8a5c', '#9a5ad0', '#f08a2c', '#4a4a5a', '#d8588a'];
    const GORROS = ['#f4f8ff', '#f2c94c', '#c8383f', '#2f6ad0', '#f08a2c'];
    const PERROS = ['salchicha', 'westie', 'negro', 'bola'];

    let jug, perra, pelota, lanzadas, paseantes, proxPaseante, copos, ayuda, escena = { ancho: 320, alto: 240, hor: 110, suelo: 190 };

    function geometria(api) {
      const hor = Math.floor(api.alto * 0.46);
      let suelo = Math.floor(hor + (api.alto - hor) * 0.62);
      const cruz = api.cruceta;
      if (cruz) suelo = Math.min(suelo, cruz.arriba - 8);
      suelo = Math.max(hor + 46, Math.min(api.alto - 6, suelo));
      escena = { ancho: api.ancho, alto: api.alto, hor, suelo };
    }

    function reiniciar(api) {
      geometria(api);
      jug = { x: Math.round(api.ancho * 0.4), dir: 1, andando: false, tienePelota: true };
      perra = { x: Math.round(api.ancho * 0.4) - 30, mira: 1, estado: 'espera', t: 0, lleva: false, retraso: 0, destino: 0, andando: false };
      pelota = { estado: 'mano', x: 0, y: 0, vx: 0, vy: 0, rebote: false };
      lanzadas = 0; paseantes = []; proxPaseante = 0.6; ayuda = 9;
      copos = [];
      for (let i = 0; i < 46; i++) copos.push({ x: Math.random() * 600, y: Math.random() * 400, v: 8 + Math.random() * 12, f: Math.random() * 6 });
    }

    let empuje = 0, saliendo = false;
    const limites = (api) => ({ min: api.cruceta ? api.cruceta.derecha + 6 : 12, max: api.ancho - 12 });

    function lanzar(tx, api) {
      const x0 = jug.x + jug.dir * 6, y0 = escena.suelo - 15, yf = escena.suelo - 2;
      const lim = limites(api);
      tx = Math.max(lim.min - 6, Math.min(lim.max, tx));
      const T = 0.5 + Math.abs(tx - x0) / 320;
      pelota = { estado: 'aire', x: x0, y: y0, vx: (tx - x0) / T, vy: (yf - y0 - 0.5 * G * T * T) / T, rebote: false, tx };
      jug.tienePelota = false;
      lanzadas++; ayuda = 0;
      perra.estado = 'corre'; perra.retraso = 0.22;
      Sonido.efecto('carta');
    }

    function actualizar(dt, api) {
      geometria(api);
      const lim = limites(api);
      const e = api.entrada;
      const dx = (e.derecha ? 1 : 0) - (e.izquierda ? 1 : 0);
      if (dx) jug.dir = dx;
      jug.andando = !!dx;
      jug.x = Math.max(lim.min, Math.min(lim.max, jug.x + dx * VEL * dt));
      if (dx && Math.floor(api.t * 4) !== Math.floor((api.t - dt) * 4)) Sonido.efecto('paso');
      // esquina derecha: el cartel del circuito de agility (seguir andando contra el borde entra)
      if (dx > 0 && jug.x >= lim.max - 0.5) {
        empuje += dt;
        if (empuje > 0.35 && !saliendo) { saliendo = true; if (Dias.cambiarExtra('agility')) Sonido.efecto('abrir'); else saliendo = false; return; }
      } else empuje = 0;
      if (ayuda > 0) ayuda -= dt;

      // lanzar: Espacio (más o menos lejos, delante de ella) o tocar donde se quiere que caiga
      const toque = e.pulsado('toque'), accion = e.pulsado('accion');
      if (jug.tienePelota && perra.estado === 'espera' && (toque || accion)) {
        let tx;
        if (toque) tx = e.puntero.x;
        else {
          tx = jug.x + jug.dir * (80 + Math.random() * 90);
          if (tx < lim.min + 20 || tx > lim.max - 20) tx = jug.x - jug.dir * (80 + Math.random() * 90);
        }
        if (Math.abs(tx - jug.x) < 36) tx = jug.x + (tx >= jug.x ? 1 : -1) * 36;
        lanzar(tx, api);
      }

      // la pelota
      if (pelota.estado === 'aire') {
        pelota.x += pelota.vx * dt; pelota.vy += G * dt; pelota.y += pelota.vy * dt;
        if (pelota.y >= escena.suelo - 2) {
          pelota.y = escena.suelo - 2;
          if (!pelota.rebote) { pelota.rebote = true; pelota.vy = -Math.abs(pelota.vy) * 0.3; pelota.vx *= 0.5; }
          else { pelota.estado = 'rueda'; pelota.vy = 0; }
        }
      } else if (pelota.estado === 'rueda') {
        pelota.x += pelota.vx * dt; pelota.vx *= Math.max(0, 1 - 3.2 * dt);
        if (Math.abs(pelota.vx) < 4) { pelota.vx = 0; pelota.estado = 'suelo'; }
      }
      if (pelota.estado !== 'mano' && pelota.estado !== 'boca') {
        if (pelota.x < 6) { pelota.x = 6; pelota.vx = Math.abs(pelota.vx) * 0.4; }
        if (pelota.x > api.ancho - 6) { pelota.x = api.ancho - 6; pelota.vx = -Math.abs(pelota.vx) * 0.4; }
      }

      // Lambin
      perra.andando = false;
      const ir = (objetivo, vel) => {
        const d = objetivo - perra.x;
        if (Math.abs(d) < 1.5) return true;
        perra.mira = Math.sign(d);
        perra.x += Math.sign(d) * Math.min(Math.abs(d), vel * dt);
        perra.andando = true;
        return Math.abs(objetivo - perra.x) < 1.5;
      };
      if (perra.estado === 'corre') {
        if (perra.retraso > 0) perra.retraso -= dt;
        else {
          const objetivo = pelota.estado === 'aire' ? pelota.tx : pelota.x;
          ir(objetivo, VEL_CORRE);
          if (pelota.estado !== 'aire' && Math.abs(perra.x - pelota.x) < 8) {
            perra.lleva = true; pelota.estado = 'boca'; perra.estado = 'vuelve';
            Sonido.efecto('coger');
          }
        }
      } else if (perra.estado === 'vuelve') {
        const lado = perra.x < jug.x ? -1 : 1;
        if (ir(jug.x + lado * 16, VEL_VUELVE)) {
          perra.estado = 'entrega'; perra.t = 0; perra.lleva = false;
          pelota = { estado: 'suelo', x: perra.x + perra.mira * 13, y: escena.suelo - 2, vx: 0, vy: 0, rebote: true };
          perra.mira = -lado;
          Sonido.efecto('pareja');
        }
      } else if (perra.estado === 'entrega') {
        perra.t += dt;
        if (perra.t > 0.8) {                                   // Patricia recoge la pelota
          pelota = { estado: 'mano', x: 0, y: 0, vx: 0, vy: 0, rebote: false };
          jug.tienePelota = true; perra.estado = 'espera';
          Sonido.efecto('coger');
        }
      } else {                                                 // espera: se queda cerca de Patricia
        const d = perra.x - jug.x;
        if (Math.abs(d) > 48) ir(jug.x + Math.sign(d) * 26, VEL_SIGUE);
        else if (!jug.andando) perra.mira = Math.sign(jug.x - perra.x) || perra.mira;
      }

      // la gente que pasea por el fondo
      proxPaseante -= dt;
      if (proxPaseante <= 0 && paseantes.length < 5) {
        proxPaseante = 2.5 + Math.random() * 4;
        const r = Math.random(), tipo = r < 0.2 ? 'corredor' : r < 0.35 ? 'nino' : 'adulto';
        const dir = Math.random() < 0.5 ? 1 : -1;
        const carril = Math.random() < 0.5 ? 0 : 1;
        const perro = tipo !== 'corredor' && Math.random() < 0.6 ? PERROS[Math.floor(Math.random() * PERROS.length)] : null;
        paseantes.push({
          tipo, dir, carril, perro, ladrado: false, fase: Math.random() * 4,
          x: dir > 0 ? -30 : api.ancho + 30,
          vel: tipo === 'corredor' ? 44 + Math.random() * 10 : 17 + Math.random() * 9,
          abrigo: ABRIGOS[Math.floor(Math.random() * ABRIGOS.length)], gorro: GORROS[Math.floor(Math.random() * GORROS.length)],
          cinta: ABRIGOS[Math.floor(Math.random() * ABRIGOS.length)]
        });
      }
      for (let i = paseantes.length - 1; i >= 0; i--) {
        const p = paseantes[i];
        p.x += p.dir * p.vel * dt;
        if ((p.dir > 0 && p.x > api.ancho + 40) || (p.dir < 0 && p.x < -40)) { paseantes.splice(i, 1); continue; }
        if (p.perro && !p.ladrado && Math.abs(p.x - perra.x) < 56 && perra.estado === 'espera') {   // Lambin saluda a los otros perritos
          p.ladrado = true; perra.mira = Math.sign(p.x - perra.x) || perra.mira;
          Sonido.efecto('guau'); api.aviso('¡GUAU!', perra.x, escena.suelo - 36, C.oroClaro);
        }
      }
      for (const c of copos) { c.y += c.v * dt; c.x += Math.sin(api.t + c.f) * 4 * dt; if (c.y > api.alto + 4) { c.y = -4; c.x = Math.random() * api.ancho; } }
    }

    /* ---------- Dibujo ---------- */
    const fondos = {};
    function crearFondo(w, h, hor, suelo) {
      const [cv, g] = Sprites.lienzoAux(w, h);
      const R = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
      // colinas lejanas con nieve
      for (let x = 0; x < w; x++) {
        const alto = 10 + Math.round(5 * Math.sin(x / 31) + 3 * Math.sin(x / 11 + 1));
        R('#161b42', x, hor - alto, 1, alto + 2); R('#aab8d8', x, hor - alto, 1, 1);
      }
      // abetos lejanos
      for (let x = 6, i = 0; x < w + 20; x += 24 + (i * 17) % 22, i++) Sprites.abeto(g, x, hor + 4, 24 + (i * 13) % 22);
      // suelo nevado con trama
      R(C.nieve2, 0, hor, w, h - hor);
      Sprites.tramar(g, 0, hor, w, 26, C.nieve3, (x, y) => 1 - (y - hor) / 26);
      // camino por donde pasea la gente
      R('#b4c2de', 0, hor + 14, w, 24);
      Sprites.tramar(g, 0, hor + 14, w, 4, C.nieve3, (x, y) => 1 - (y - hor - 14) / 4);
      Sprites.tramar(g, 0, hor + 34, w, 4, C.nieve2, (x, y) => (y - hor - 34) / 4);
      // farolas, banco y muñeco
      for (let x = 70, i = 0; x < w; x += 150 + (i++ % 2) * 30) {
        R('#2b2b36', x, hor - 18, 2, 36); R('#2b2b36', x - 2, hor + 17, 6, 2);
        R(C.tinta, x - 3, hor - 24, 8, 7); R(C.oroClaro, x - 2, hor - 23, 6, 5); R(C.nieve, x - 3, hor - 26, 8, 2);
        Sprites.tramar(g, x - 14, hor - 14, 30, 30, '#ffd98a', (xx, yy) => 0.5 - Math.hypot(xx - x - 1, yy - hor + 8) / 40);
      }
      const bx = Math.round(w * 0.64);
      R('#5c3414', bx, hor + 10, 26, 3); R('#8f5524', bx, hor + 12, 26, 3); R('#5c3414', bx + 2, hor + 15, 2, 5); R('#5c3414', bx + 22, hor + 15, 2, 5);
      R(C.nieve, bx - 1, hor + 8, 28, 2);
      Sprites.muneco(g, w - 30, hor + 36);
      // primer plano: un poco más oscuro hacia abajo
      Sprites.tramar(g, 0, suelo + 4, w, h - suelo - 4, C.nieve3, (x, y) => (y - suelo - 4) / 40 + 0.15);
      return cv;
    }

    // Persona de espaldas al fondo: pies en (0,0); mira hacia +x (el dibujo se voltea con la dirección)
    function persona(ctx, p, t) {
      const paso = Math.floor((t + p.fase) * (p.tipo === 'corredor' ? 9 : 4)) % 2;
      ctx.save(); ctx.translate(Math.round(p.x), Math.round(escena.hor + (p.carril ? 36 : 26))); ctx.scale(p.dir, 1);
      const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      if (p.tipo === 'nino') {
        R('#2b2b3a', -2 + paso, -4, 2, 4); R('#2b2b3a', 1 - paso, -4, 2, 4);
        R(p.abrigo, -3, -10, 6, 7); R(C.piel, -2, -15, 5, 5); R(C.tinta, 2, -13, 1, 1);
        R(p.gorro, -2, -17, 5, 3); R(C.blanco, 0, -19, 2, 2);
      } else if (p.tipo === 'corredor') {
        R('#2b2b3a', -3 + (paso ? 2 : -1), -7, 2, 7); R('#2b2b3a', 1 + (paso ? -2 : 1), -7, 2, 7);
        R(p.abrigo, -4, -17, 8, 11); R(C.blanco, -4, -12, 8, 1);
        R(C.piel, -3, -23, 6, 6); R(C.tinta, 2, -21, 1, 1); R(p.cinta, -3, -22, 6, 1);
        R(p.abrigo, paso ? 3 : -5, -15, 2, 6);                           // brazos moviéndose
      } else {
        R('#2b2b3a', -3 + paso, -7, 2, 7); R('#2b2b3a', 1 - paso, -7, 2, 7);
        R(p.abrigo, -4, -17, 8, 11); R('#00000022', -4, -9, 8, 3);
        R(p.gorro, -4, -18, 8, 2);                                        // bufanda
        R(C.piel, -3, -24, 6, 6); R(C.tinta, 2, -22, 1, 1);
        R(p.gorro, -3, -26, 6, 3); R(C.blanco, -1, -28, 3, 2);
        R(p.abrigo, 0, -15, 2, 7);
      }
      if (p.perro) {                                                       // con su perrito, de la correa
        const gx = p.tipo === 'nino' ? 14 : 20;
        R('#d8d8e8', 3, -9, gx - 5, 1);
        perrito(ctx, p.perro, gx, (t + p.fase) * 5);
      }
      ctx.restore();
    }

    function perrito(ctx, tipo, x, tt) {
      const R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, b, w, h); };
      const m = Math.floor(tt) % 2;
      if (tipo === 'salchicha') {
        R('#8a5a2e', -8, -7, 16, 4); R('#6a4220', -8, -7, 16, 1);
        R('#6a4220', -7 + m, -3, 2, 3); R('#6a4220', 5 - m, -3, 2, 3);
        R('#8a5a2e', 7, -10, 5, 4); R(C.tinta, 11, -9, 1, 1); R('#6a4220', 7, -9, 2, 4);
        R('#8a5a2e', -10, -9, 2, 2);
      } else if (tipo === 'westie') {
        R('#f4f4f8', -5, -9, 10, 6); R('#f4f4f8', -4 + m, -3, 2, 3); R('#f4f4f8', 3 - m, -3, 2, 3);
        R('#f4f4f8', 4, -13, 5, 5); R('#f4f4f8', 4, -15, 1, 2); R('#f4f4f8', 8, -15, 1, 2);
        R(C.tinta, 8, -11, 1, 1); R(C.tinta, 9, -10, 1, 1); R('#f4f4f8', -7, -12, 2, 4);
      } else if (tipo === 'negro') {
        R('#26262e', -7, -12, 14, 7); R('#26262e', -6 + m, -5, 2, 5); R('#26262e', 4 - m, -5, 2, 5);
        R('#26262e', 5, -17, 6, 6); R('#3a3a46', 5, -17, 2, 4); R('#f1dfbb', 10, -13, 2, 1);
        R('#26262e', -10, -15, 3, 2);
      } else {                                                             // bola de pelo naranja
        R('#e8883a', -4, -8, 8, 6); R('#e8883a', -3 + m, -2, 2, 2); R('#e8883a', 2 - m, -2, 2, 2);
        R('#e8883a', 3, -12, 5, 5); R('#e8883a', 3, -14, 1, 2); R('#e8883a', 7, -14, 1, 2);
        R(C.tinta, 7, -10, 1, 1); R('#ffd8a0', -7, -11, 3, 4);
      }
    }

    // Los Clubligans: un grupo de aficionados con su pancarta, dando saltos y animando junto al camino (fondo, a la izquierda)
    function clubligans(ctx, t) {
      const { ancho, hor } = escena;
      const x0 = Math.round(ancho * 0.12), y = hor + 30, R = (c, x, yy, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, yy, w, h); };
      const rotulo = 'CLUBLIGANS', ww = Comun.medir(rotulo) + 24;
      // pancarta entre dos palos: tela azul marino con franja amarilla, el escudo a la izquierda y el nombre
      R('#5c3414', x0 - 2, y - 36, 2, 36); R('#5c3414', x0 + ww, y - 36, 2, 36);
      R(C.tinta, x0 - 1, y - 39, ww + 2, 14); R('#0a2260', x0, y - 38, ww, 12); R('#fff200', x0, y - 28, ww, 2);
      R('#ffffff', x0 + 2, y - 37, 11, 11); Sprites.escudoV(ctx, x0 + 3, y - 36);
      texto(ctx, rotulo, x0 + 16, y - 36, C.blanco);
      // aficionados
      const colores = ['#c8383f', '#3f8a5c', '#f08a2c', '#6e1c84', '#f4f8ff'];
      for (let i = 0; i < 5; i++) {
        const fx = x0 + 6 + Math.round(i * (ww - 12) / 4), ciclo = (t * 1.6 + i * 0.37) % 1;
        const salto = Math.max(0, Math.sin(ciclo * Math.PI * 2)) * 4, yy = y - Math.round(salto);
        const cuerpo = colores[i], bufanda = i % 2 ? '#0a2260' : '#fff200';
        R('#2b2b3a', fx - 2, yy - 6, 2, 6); R('#2b2b3a', fx + 1, yy - 6, 2, 6);
        R(cuerpo, fx - 3, yy - 15, 7, 10);
        R(bufanda, fx - 3, yy - 16, 7, 2); R(bufanda, fx + 2, yy - 14, 2, 5);
        R(C.piel, fx - 2, yy - 21, 5, 5); R(C.tinta, fx - 1, yy - 19, 1, 1); R(C.tinta, fx + 1, yy - 19, 1, 1);
        R(i % 2 ? '#fff200' : '#0a2260', fx - 2, yy - 23, 5, 3);
        // brazos arriba; uno de cada dos agita la bufanda
        const arriba = Math.floor(t * 4 + i) % 2;
        R(cuerpo, fx - 5, yy - (arriba ? 22 : 18), 2, arriba ? 8 : 5); R(cuerpo, fx + 4, yy - (arriba ? 18 : 22), 2, arriba ? 5 : 8);
        if (i % 2 === 0) { R(bufanda, fx - 7, yy - (arriba ? 25 : 21), 6, 2); R(i % 4 ? '#0a2260' : '#fff200', fx - 1, yy - (arriba ? 25 : 21), 2, 2); }
      }
      // de vez en cuando, un grito
      if (Math.floor(t / 3) % 2 === 0 && Math.floor(t * 5) % 2) texto(ctx, '¡VAMOS!', x0 + Math.round(ww / 2), y - 52, C.oroClaro, { centro: true, sombra: C.tinta });
    }

    function dibujar(ctx, api) {
      const { ancho, alto, hor, suelo } = escena, t = api.t;
      Comun.fondoNoche(ctx, t, hor + 2, ancho);
      const clave = ancho + 'x' + alto + 'x' + hor + 'x' + suelo;
      ctx.drawImage(fondos[clave] || (fondos[clave] = crearFondo(ancho, alto, hor, suelo)), 0, 0);

      // cartel del circuito de agility, en la esquina derecha
      {
        const sx = ancho - 14, wt = Comun.medir('AGILITY');
        ctx.fillStyle = '#5c3414'; ctx.fillRect(sx - 1, suelo - 30, 3, 30);
        ctx.fillStyle = '#16161c'; ctx.fillRect(sx - wt - 8, suelo - 43, wt + 14, 15);
        ctx.fillStyle = '#c98a3a'; ctx.fillRect(sx - wt - 7, suelo - 42, wt + 12, 13);
        texto(ctx, 'AGILITY', sx - wt - 4, suelo - 40, '#5c3414');
        ctx.fillStyle = '#5c3414'; ctx.fillRect(sx - 2, suelo - 33, 6, 1); ctx.fillRect(sx + 2, suelo - 34, 1, 3); ctx.fillRect(sx + 3, suelo - 33, 1, 1);
      }

      clubligans(ctx, t);
      for (const p of [...paseantes].sort((a, b) => a.carril - b.carril)) persona(ctx, p, t);

      // Patricia y Lambin (en primer plano)
      Sprites.personaje(ctx, Math.round(jug.x), suelo, jug.dir, jug.andando ? 'andar' : 'idle', t);
      const px = Math.round(perra.x);
      const pose = perra.andando ? 'andar' : 'quieta';
      Comun.mascota(ctx, 'lambin', px, suelo, perra.mira, t, pose);
      if (perra.lleva) {                                                    // la pelota en la boca
        ctx.fillStyle = '#d6e84a'; ctx.fillRect(px + perra.mira * 18 - 1, suelo - 18, 3, 3);
      }
      if (pelota.estado === 'mano') {
        ctx.fillStyle = '#d6e84a'; ctx.fillRect(Math.round(jug.x + jug.dir * 7) - 1, suelo - 14, 3, 3);
      } else if (pelota.estado !== 'boca') {
        const bx = Math.round(pelota.x), by = Math.round(pelota.y);
        ctx.fillStyle = '#16161c33'; ctx.fillRect(bx - 2, suelo, 5, 1);     // sombra
        ctx.fillStyle = '#d6e84a'; ctx.fillRect(bx - 1, by - 1, 3, 3);
        ctx.fillStyle = C.blanco; ctx.fillRect(bx - 1, by - 1, 1, 1);
      }

      // nieve cayendo
      ctx.fillStyle = C.nieve;
      for (const c of copos) ctx.fillRect(Math.round(c.x % ancho), Math.round(c.y), 1, 1);

      // marcador y ayuda
      const e = api.textoEscala, hc = Comun.altoTexto(e) + 8;
      const t1 = `LANZAMIENTOS ${lanzadas}`;
      Comun.caja(ctx, 6, 6, Comun.medir(t1, e) + 8, hc);
      texto(ctx, t1, 10, 10, C.oroClaro, { escala: e });
      if (ayuda > 0 && jug.tienePelota) {
        const m = 'ESPACIO O TOCA: LANZAR LA PELOTA';
        const em = Comun.medir(m, e) + 16 <= ancho ? e : Math.max(1, e - 1);
        texto(ctx, m, 8, 6 + hc + 8, C.nieve, { escala: em, sombra: C.tinta });
      }
    }

    if (Dias.debug) window.parqueDebug = () => ({
      jug: { x: Math.round(jug.x), tiene: jug.tienePelota }, perra: { x: Math.round(perra.x), estado: perra.estado, lleva: perra.lleva },
      pelota: pelota.estado, lanzadas, gente: paseantes.length
    });

    return Comun.crearJuego(contenedor, alTerminar, {
      titulo: datos.titulo || 'EL PARQUE DE LAMBIN',
      flechas: ['izquierda', 'derecha'],
      instruccion: datos.instruccion || 'LANZA LA PELOTA CON ESPACIO (O TOCANDO DONDE QUIERAS QUE CAIGA) Y LAMBIN IRA A POR ELLA. ← → PARA MOVERTE. CUANDO QUIERAS, SAL CON LA X.',
      sinDerrota: true,
      sinSaltar: true,
      pantallaCompleta: true,
      musica: 'campanas',
      reiniciar,
      actualizar,
      dibujar
    });
  }
};
