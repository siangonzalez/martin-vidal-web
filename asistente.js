/* Asistente de citas de Martin Vidal
   Lleva a la clienta por unas preguntas (servicio, detalle, sede, fecha, hora,
   profesional, nombre…) y al final abre WhatsApp de la sede con el mensaje listo.
   Para cambiar qué sede ofrece qué servicio, edita SEDES[].servicios. */
(() => {
  'use strict';

  // ---------- datos ----------
  const SERVICIOS = {
    'corte-color': {
      nombre: 'Corte, color y peinado',
      pregunta: '¿Qué te quieres hacer?',
      detalles: ['Corte', 'Color o base', 'Mechas, iluminación o balayage', 'Corte y color', 'Peinado o secado', 'Quiero asesoría'],
      aviso: 'Los servicios de color empiezan con una valoración de tu cabello, así el tiempo y el precio quedan claros desde el inicio.',
      consejo: 'Si vas a hacerte base, no laves tu cabello 24 horas antes, y si tienes alergia o sensibilidad a químicos, cuéntaselo a tu colorista.',
      claves: ['corte', 'cortar', 'color', 'tinte', 'base', 'mecha', 'balayage', 'iluminacion', 'peinado', 'secado', 'cabello', 'pelo', 'canas']
    },
    'bath': {
      nombre: 'Bath y terapia capilar',
      pregunta: '¿Qué necesita tu cabello?',
      detalles: ['Lavado y secado', 'Terapia o tratamiento capilar', 'Masaje capilar', 'Quiero asesoría'],
      consejo: 'Pregúntale a tu estilista qué tratamiento usar en casa para mantener el resultado por más tiempo.',
      claves: ['lavado', 'lavar', 'tratamiento', 'hidratacion', 'keratina', 'bath', 'capilar']
    },
    'barberia': {
      nombre: 'Barbería',
      pregunta: '¿Qué te hacemos?',
      detalles: ['Corte', 'Barba', 'Corte y barba'],
      claves: ['barba', 'barber', 'afeitar', 'hombre']
    },
    'manos-pies': {
      nombre: 'Spa de manos y pies',
      pregunta: '¿Qué te gustaría?',
      detalles: ['Manicure', 'Pedicure', 'Manicure y pedicure'],
      claves: ['mano', 'pie', 'una', 'unas', 'manicure', 'pedicure', 'esmalte', 'semipermanente']
    },
    'estetica': {
      nombre: 'Estética facial y corporal',
      pregunta: '¿Qué tratamiento te interesa?',
      detalles: ['Tratamiento facial', 'Tratamiento corporal', 'Depilación', 'Aparatología', 'Quiero asesoría'],
      consejo: 'En lo posible llega sin maquillaje, no te depiles ni afeites la zona 48 horas antes y no exfolies tu piel 3 días antes.',
      claves: ['facial', 'rostro', 'piel', 'corporal', 'depila', 'cera', 'hilo', 'aparatologia', 'estetica', 'limpieza']
    },
    'masajes': {
      nombre: 'Masajes y rituales',
      pregunta: '¿Qué te gustaría?',
      detalles: ['Masaje', 'Ritual', 'Paquete de sesiones', 'Quiero asesoría'],
      consejo: 'No apliques cremas ni aceites antes de venir y, en lo posible, no llegues lleno o llena.',
      claves: ['masaje', 'ritual', 'relaj', 'spa']
    },
    'cejas': {
      nombre: 'Cejas y pestañas',
      pregunta: '¿Qué te hacemos?',
      detalles: ['Diseño de cejas', 'Pestañas', 'Cejas y pestañas'],
      aviso: 'Cejas y pestañas tiene precios desde $44.000.',
      claves: ['ceja', 'pestana', 'lifting', 'extension']
    },
    'maquillaje': {
      nombre: 'Maquillaje',
      pregunta: '¿Para qué ocasión?',
      detalles: ['Maquillaje social', 'Maquillaje artístico'],
      consejo: 'Si es para un evento, cuéntanos la hora del evento para calcular bien el tiempo.',
      claves: ['maquill', 'evento', 'novia', 'grado', 'fiesta']
    }
  };

  const TODO = ['corte-color', 'bath', 'barberia', 'manos-pies', 'estetica', 'masajes', 'cejas'];
  const SEDES = [
    { id: 'chico', nombre: 'Chicó Navarra', dir: 'Av. 19 # 109a-65, Bogotá', tel: '573203332342', extra: 'Sede principal', servicios: TODO },
    { id: 'cedritos', nombre: 'Cedritos', dir: 'Calle 140 # 11-50, Bogotá', tel: '573108352984', servicios: [...TODO, 'maquillaje'] },
    { id: 'portoalegre', nombre: 'Portoalegre', dir: 'Carrera 58 # 137b-01, Bogotá', tel: '573135353447', servicios: [...TODO, 'maquillaje'] },
    { id: 'colina', nombre: 'Colina Campestre', dir: 'Carrera 58 # 137a-36, Bogotá', tel: '573105381698', servicios: TODO },
    { id: 'cedro-golf', nombre: 'Cedro Golf', dir: 'Carrera 7b # 146-90, Bogotá', tel: '573108080759', servicios: TODO },
    { id: 'ikebana', nombre: 'Ikebana', dir: 'Calle 169b # 67-85, Bogotá', tel: '573105176356', servicios: [...TODO, 'maquillaje'] },
    { id: 'bavaria', nombre: 'San José de Bavaria', dir: 'Calle 169b # 67-61, Bogotá', tel: '573105387042', servicios: TODO },
    { id: 'pasadena', nombre: 'Pasadena', dir: 'Carrera 53 # 102a-77, Bogotá', tel: '573104701781', servicios: TODO },
    { id: 'villavicencio', nombre: 'Villavicencio', dir: 'C. C. Primavera Urbana, Villavicencio', tel: '573103274699', servicios: TODO }
  ];

  const HORAS = ['En la mañana (8 a. m. a 12 m.)', 'Al mediodía (12 m. a 3 p. m.)', 'En la tarde (3 p. m. a 6 p. m.)', 'A una hora exacta', 'Me da igual'];

  // ---------- utilidades ----------
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'n').trim();
  const fmtFecha = d => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(d).replace(',', '');
  const corto = d => new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).format(d).replace(/\./g, '');
  const esMovil = () => matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const sedeDe = id => SEDES.find(s => s.id === id);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const espera = ms => new Promise(r => setTimeout(r, ms));

  // ---------- interfaz ----------
  const panel = document.createElement('section');
  panel.className = 'asistente';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Asistente de citas de Martin Vidal');
  panel.hidden = true;
  panel.innerHTML = `
    <header class="as-tope">
      <img src="img/marca/icono-192.png" alt="" width="40" height="40">
      <div><strong>Asistente de citas</strong><span>Martin Vidal · te ayuda a agendar</span></div>
      <button type="button" class="as-ico" data-as="reiniciar" aria-label="Empezar de nuevo" title="Empezar de nuevo"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>
      <button type="button" class="as-ico" data-as="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </header>
    <div class="as-hilo" aria-live="polite"></div>
    <form class="as-pie">
      <input type="text" autocomplete="off" placeholder="Escribe aquí…" aria-label="Tu respuesta">
      <button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24"><path d="M4 12 20 4l-6 16-2.5-6.5Z"/></svg></button>
    </form>`;
  document.body.appendChild(panel);

  const hilo = panel.querySelector('.as-hilo');
  const form = panel.querySelector('.as-pie');
  const entrada = form.querySelector('input');
  const flotante = document.querySelector('.flotante');

  let estado = {};
  let paso = null;       // paso actual: { opciones, alTexto, tipo }
  let ocupado = false;
  let volverResumen = false;

  const bajar = () => { hilo.scrollTop = hilo.scrollHeight; };

  function quitarOpciones() { hilo.querySelectorAll('.as-opciones, .as-campo').forEach(e => e.remove()); }

  async function bot(html, demora = 520) {
    const escribiendo = document.createElement('div');
    escribiendo.className = 'as-msg bot escribiendo';
    escribiendo.innerHTML = '<span></span><span></span><span></span>';
    hilo.appendChild(escribiendo); bajar();
    await espera(demora);
    escribiendo.remove();
    const m = document.createElement('div');
    m.className = 'as-msg bot';
    m.innerHTML = html;
    hilo.appendChild(m); bajar();
    return m;
  }

  function yo(texto) {
    const m = document.createElement('div');
    m.className = 'as-msg yo';
    m.textContent = texto;
    hilo.appendChild(m); bajar();
  }

  // muestra botones de opción; cada opción: { t: texto, v: valor } o string
  function opciones(lista, alElegir, { columnas = false } = {}) {
    const caja = document.createElement('div');
    caja.className = 'as-opciones' + (columnas ? ' columnas' : '');
    const items = lista.map(o => (typeof o === 'string' ? { t: o, v: o } : o));
    items.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'as-op' + (o.clase ? ' ' + o.clase : '');
      b.innerHTML = o.sub ? `<b>${esc(o.t)}</b><small>${esc(o.sub)}</small>` : esc(o.t);
      b.addEventListener('click', () => elegir(o));
      caja.appendChild(b);
    });
    hilo.appendChild(caja); bajar();
    const elegir = o => { if (ocupado) return; quitarOpciones(); yo(o.t); alElegir(o.v, o); };
    paso = { items, elegir };
    return caja;
  }

  // campo especial (fecha u hora) dentro del hilo
  function campo(tipo, attrs, alListo) {
    const caja = document.createElement('div');
    caja.className = 'as-campo';
    caja.innerHTML = `<input type="${tipo}"><button type="button" class="as-op lleno">Listo</button>`;
    const inp = caja.querySelector('input');
    Object.entries(attrs).forEach(([k, v]) => inp.setAttribute(k, v));
    caja.querySelector('button').addEventListener('click', () => { if (inp.value) alListo(inp.value); else inp.focus(); });
    hilo.appendChild(caja); bajar();
    setTimeout(() => inp.focus(), 50);
  }

  // texto libre: intenta casar con las opciones visibles; si el paso acepta texto, lo usa
  form.addEventListener('submit', e => {
    e.preventDefault();
    const texto = entrada.value.trim();
    if (!texto || ocupado) return;
    entrada.value = '';
    if (paso && paso.alTexto) { quitarOpciones(); yo(texto); paso.alTexto(texto); return; }
    if (paso && paso.items) {
      const n = norm(texto);
      const hit = paso.items.find(o => norm(o.t) === n) || paso.items.find(o => norm(o.t).includes(n) || n.includes(norm(o.t))) ||
                  (paso.buscar && paso.buscar(n, texto));
      if (hit) { paso.elegir(hit); return; }
    }
    yo(texto);
    const caja = hilo.querySelector('.as-opciones, .as-campo');
    ocupado = true;
    bot('No te entendí del todo 🙈. Elige una de estas opciones:', 350).then(() => {
      ocupado = false;
      if (caja) { hilo.appendChild(caja); bajar(); }
    });
  });

  function pedirTexto(placeholder, alTexto) {
    paso = { alTexto };
    entrada.placeholder = placeholder;
    setTimeout(() => entrada.focus(), 60);
  }

  // ---------- flujo ----------
  const PASOS = { servicio, detalle, sede, fecha, hora, profesional, nombre, cliente, nota, resumen };
  const ORDEN = ['servicio', 'detalle', 'sede', 'fecha', 'hora', 'profesional', 'nombre', 'cliente', 'nota'];

  async function ir(nombrePaso) {
    entrada.placeholder = 'Escribe aquí…';
    paso = null;
    ocupado = true;
    try { await PASOS[nombrePaso](); } finally { ocupado = false; }
  }
  function siguiente(actual) {
    if (volverResumen) { volverResumen = false; return ir('resumen'); }
    const i = ORDEN.indexOf(actual);
    let sig = ORDEN[i + 1];
    while (sig && estado[sig] !== undefined) sig = ORDEN[ORDEN.indexOf(sig) + 1];
    return ir(sig || 'resumen');
  }

  async function servicio() {
    const sedesOk = estado.sede ? sedeDe(estado.sede).servicios : Object.keys(SERVICIOS);
    await bot(estado.sede ? `¿Qué servicio quieres agendar en <b>${esc(sedeDe(estado.sede).nombre)}</b>?` : '¿Qué servicio quieres agendar?');
    opciones(sedesOk.map(id => ({ t: SERVICIOS[id].nombre, v: id })), v => { estado.servicio = v; estado.detalle = undefined; siguiente('servicio'); }, { columnas: true });
    paso.buscar = n => {
      const id = sedesOk.find(id => SERVICIOS[id].claves.some(c => n.includes(c)));
      return id && paso.items.find(o => o.v === id);
    };
  }

  async function detalle() {
    const s = SERVICIOS[estado.servicio];
    await bot(s.pregunta);
    opciones(s.detalles, v => {
      estado.detalle = v;
      if (estado.sede && !sedeDe(estado.sede).servicios.includes(estado.servicio)) estado.sede = undefined;
      siguiente('detalle');
    });
    // si escribe algo que no está en la lista, también vale como detalle
    paso.buscar = (n, texto) => { const v = texto.replace(/^./, c => c.toUpperCase()); return { t: v, v }; };
  }

  async function sede() {
    const s = SERVICIOS[estado.servicio];
    const lista = SEDES.filter(x => x.servicios.includes(estado.servicio));
    if (s.aviso) await bot(s.aviso, 450);
    const todas = lista.length === SEDES.length;
    await bot(todas
      ? `¿En qué sede te esperamos? <b>${esc(s.nombre)}</b> está en todas nuestras sedes.`
      : `¿En qué sede te esperamos? <b>${esc(s.nombre)}</b> está en estas ${lista.length} sedes:`);
    opciones(lista.map(x => ({ t: x.nombre, sub: x.extra ? `${x.extra} · ${x.dir}` : x.dir, v: x.id })), v => { estado.sede = v; siguiente('sede'); }, { columnas: true });
    paso.buscar = n => paso.items.find(o => norm(o.t).split(' ').some(w => w.length > 3 && n.includes(w)));
  }

  async function fecha() {
    await bot('¿Qué día te queda bien?');
    const hoy = new Date();
    const dias = [];
    for (let i = new Date().getHours() >= 17 ? 1 : 0; dias.length < 6; i++) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
      dias.push({ t: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : corto(d), v: d });
    }
    dias.push({ t: 'Otra fecha', v: 'otra' });
    opciones(dias, async v => {
      if (v !== 'otra') { estado.fecha = v; return siguiente('fecha'); }
      ocupado = true;
      await bot('Elige la fecha en el calendario:', 300);
      ocupado = false;
      const min = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      campo('date', { min }, val => {
        const [a, m, d] = val.split('-').map(Number);
        estado.fecha = new Date(a, m - 1, d);
        quitarOpciones(); yo(fmtFecha(estado.fecha)); siguiente('fecha');
      });
    });
  }

  async function hora() {
    await bot(`¿A qué hora, el <b>${esc(fmtFecha(estado.fecha))}</b>?`);
    opciones(HORAS, async v => {
      if (v !== 'A una hora exacta') { estado.hora = v; return siguiente('hora'); }
      ocupado = true;
      await bot('¿A qué hora exactamente?', 300);
      ocupado = false;
      campo('time', { min: '06:30', max: '19:00', step: '900' }, val => {
        const [h, m] = val.split(':').map(Number);
        const txt = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
        estado.hora = txt; quitarOpciones(); yo(txt); siguiente('hora');
      });
    });
  }

  async function profesional() {
    await bot('¿Tienes un profesional de preferencia?');
    opciones(['Sin preferencia', 'Sí, te digo el nombre'], async v => {
      if (v === 'Sin preferencia') { estado.profesional = v; return siguiente('profesional'); }
      ocupado = true;
      await bot('¿Cómo se llama?', 300);
      ocupado = false;
      pedirTexto('Nombre del profesional', t => { estado.profesional = t; siguiente('profesional'); });
    });
    paso.buscar = (n, texto) => n.length > 2 ? { t: texto, v: texto } : null;
    const elegir = paso.elegir;
    paso.elegir = o => (o.v === 'Sin preferencia' || o.v === 'Sí, te digo el nombre') ? elegir(o)
      : (quitarOpciones(), yo(o.t), estado.profesional = o.t.replace(/^./, c => c.toUpperCase()), siguiente('profesional'));
  }

  async function nombre() {
    await bot('¿A nombre de quién agendamos la cita?');
    pedirTexto('Tu nombre y apellido', t => {
      if (t.length < 2) { bot('¿Me lo escribes de nuevo?').then(() => pedirTexto('Tu nombre y apellido', paso.alTexto)); return; }
      estado.nombre = t.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      siguiente('nombre');
    });
  }

  async function cliente() {
    await bot(`Un gusto, ${esc(estado.nombre.split(' ')[0])}. ¿Ya has venido a Martin Vidal?`);
    opciones(['Es mi primera vez', 'Ya soy cliente'], v => { estado.cliente = v; siguiente('cliente'); });
  }

  async function nota() {
    await bot('¿Algo más que debamos saber? Por ejemplo alergias, el largo de tu cabello o si es para un evento.');
    opciones(['No, eso es todo'], v => { estado.nota = ''; siguiente('nota'); });
    paso.alTexto = t => { estado.nota = t; siguiente('nota'); };
    entrada.placeholder = 'Escríbelo aquí (opcional)';
  }

  function mensaje() {
    const s = SERVICIOS[estado.servicio], sd = sedeDe(estado.sede);
    const l = [
      `Hola, Martin Vidal ${sd.nombre}. Quiero agendar una cita:`,
      '',
      `*Servicio:* ${s.nombre} – ${estado.detalle}`,
      `*Sede:* ${sd.nombre} (${sd.dir})`,
      `*Fecha:* ${fmtFecha(estado.fecha)}`,
      `*Hora:* ${estado.hora}`,
      `*Profesional:* ${estado.profesional}`,
      `*Nombre:* ${estado.nombre}`,
      `*Cliente:* ${estado.cliente === 'Ya soy cliente' ? 'Ya soy cliente' : 'Primera vez'}`
    ];
    if (estado.nota) l.push(`*Nota:* ${estado.nota}`);
    l.push('', '¿Me confirman disponibilidad? ¡Gracias!');
    return l.join('\n');
  }

  function enlaceWhatsApp() {
    const tel = sedeDe(estado.sede).tel, txt = encodeURIComponent(mensaje());
    return esMovil() ? `https://wa.me/${tel}?text=${txt}` : `https://web.whatsapp.com/send?phone=${tel}&text=${txt}`;
  }

  // Abre WhatsApp en otra pestaña; si el navegador lo bloquea (navegadores dentro de Instagram o Facebook,
  // bloqueadores de ventanas), abre WhatsApp en la misma pestaña.
  function abrirWhatsApp(url) {
    let w = null;
    try { w = window.open(url, '_blank'); } catch (_) { w = null; }
    if (w) { try { w.opener = null; } catch (_) {} }
    else location.href = url;
  }

  async function resumen() {
    const s = SERVICIOS[estado.servicio], sd = sedeDe(estado.sede);
    await bot('¡Perfecto! Revisa que todo esté bien:');
    const filas = [
      ['Servicio', `${s.nombre} · ${estado.detalle}`], ['Sede', sd.nombre], ['Fecha', fmtFecha(estado.fecha)],
      ['Hora', estado.hora], ['Profesional', estado.profesional], ['Nombre', estado.nombre], ['Cliente', estado.cliente]
    ];
    if (estado.nota) filas.push(['Nota', estado.nota]);
    const m = await bot(`<dl class="as-resumen">${filas.map(([k, v]) => `<dt>${k}</dt><dd>${esc(String(v))}</dd>`).join('')}</dl>`, 250);
    m.classList.add('tarjeta-resumen');

    const caja = document.createElement('div');
    caja.className = 'as-opciones final';
    caja.innerHTML = `<a class="as-op whatsapp" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg>Enviar por WhatsApp a ${esc(sd.nombre)}</a>
      <button type="button" class="as-op">Cambiar algo</button>`;
    const a = caja.querySelector('a');
    a.href = enlaceWhatsApp();
    a.addEventListener('click', async e => {
      e.preventDefault();
      abrirWhatsApp(a.href);
      quitarOpciones();
      yo('Enviar por WhatsApp');
      ocupado = true;
      await bot(`¡Listo! Abrimos WhatsApp con tu mensaje para la sede <b>${esc(sd.nombre)}</b>. Solo tienes que tocar <b>enviar</b> y el equipo te confirmará la disponibilidad.`, 300);
      if (s.consejo) await bot(`Un consejo para tu cita: ${esc(s.consejo)}`, 700);
      ocupado = false;
      const otra = document.createElement('div');
      otra.className = 'as-opciones';
      otra.innerHTML = `<a class="as-op" target="_blank" rel="noopener">Abrir WhatsApp otra vez</a><button type="button" class="as-op">Agendar otra cita</button>`;
      const otraA = otra.querySelector('a');
      otraA.href = enlaceWhatsApp();
      otraA.addEventListener('click', e => { e.preventDefault(); abrirWhatsApp(otraA.href); });
      otra.querySelector('button').addEventListener('click', () => empezar({}));
      hilo.appendChild(otra); bajar();
    });
    caja.querySelector('button').addEventListener('click', () => { quitarOpciones(); yo('Cambiar algo'); cambiar(); });
    hilo.appendChild(caja); bajar();
    paso = null;
  }

  async function cambiar() {
    ocupado = true;
    await bot('¿Qué quieres cambiar?', 300);
    ocupado = false;
    const campos = [
      { t: 'Servicio', v: ['servicio', 'detalle'] }, { t: 'Sede', v: ['sede'] }, { t: 'Fecha', v: ['fecha'] },
      { t: 'Hora', v: ['hora'] }, { t: 'Profesional', v: ['profesional'] }, { t: 'Nombre', v: ['nombre'] }, { t: 'Nota', v: ['nota'] }
    ];
    opciones(campos, v => {
      v.forEach(k => { estado[k] = undefined; });
      volverResumen = v.length === 1;
      ir(v[0]);
    });
  }

  // ---------- abrir / cerrar ----------
  async function empezar(pre) {
    hilo.innerHTML = '';
    estado = { servicio: pre.servicio, sede: pre.sede };
    if (estado.servicio && estado.sede && !sedeDe(estado.sede).servicios.includes(estado.servicio)) estado.sede = undefined;
    volverResumen = false;
    ocupado = true;
    const s = estado.servicio && SERVICIOS[estado.servicio];
    const sd = estado.sede && sedeDe(estado.sede);
    let saludo = '¡Hola! Soy el asistente de citas de <b>Martin Vidal</b>. ';
    if (s) saludo += `Veo que quieres agendar <b>${esc(s.nombre)}</b>. Te hago unas preguntas rápidas y te dejo el mensaje listo para WhatsApp.`;
    else if (sd) saludo += `Te ayudo a agendar en <b>${esc(sd.nombre)}</b>. Son unas preguntas rápidas y al final te dejo el mensaje listo para WhatsApp.`;
    else saludo += 'Te hago unas preguntas rápidas y al final te dejo el mensaje listo para enviar por WhatsApp a tu sede.';
    await bot(saludo, 400);
    ocupado = false;
    ir(estado.servicio ? 'detalle' : 'servicio');
  }

  function abrir(pre) {
    const cambia = pre.servicio || pre.sede;
    panel.hidden = false;
    document.documentElement.classList.add('asistente-abierto');
    requestAnimationFrame(() => panel.classList.add('abierto'));
    if (cambia || !hilo.children.length) empezar(pre);
    else setTimeout(() => entrada.focus({ preventScroll: true }), 200);
  }
  function cerrar() {
    panel.classList.remove('abierto');
    document.documentElement.classList.remove('asistente-abierto');
    setTimeout(() => { panel.hidden = true; }, 250);
    flotante && flotante.focus({ preventScroll: true });
  }

  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-as]');
    if (!b) return;
    if (b.dataset.as === 'cerrar') cerrar();
    if (b.dataset.as === 'reiniciar') empezar({});
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) cerrar(); });

  window.MartinVidalAsistente = { abrir, cerrar, SEDES, SERVICIOS };
})();
