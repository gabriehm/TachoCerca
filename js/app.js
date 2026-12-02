// Se llenan las listas de distritos
document.querySelectorAll('[data-distritos]').forEach((lista) => {
  distritos.forEach((distrito) => lista.add(new Option(distrito)));
});

// Navegación entre apartados
const apartados = document.querySelectorAll('.apartado');
const enlacesMenu = document.querySelectorAll('.menu a');

function mostrarApartado() {
  const destino = document.getElementById(location.hash.slice(1)) || apartados[0];
  const apartado = destino.closest('.apartado');
  if (!apartado) return;

  apartados.forEach((otro) => (otro.hidden = otro !== apartado));
  enlacesMenu.forEach((enlace) => {
    const activo = enlace.getAttribute('href') === '#' + apartado.id;
    enlace.classList.toggle('activo', activo);
    enlace.setAttribute('aria-current', activo ? 'page' : 'false');
  });

  if (destino === apartado) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    apartado.querySelector('h1').focus({ preventScroll: true });
  } else {
    destino.scrollIntoView();
  }
}

// Se cambia de apartado al cambiar el #
window.addEventListener('hashchange', mostrarApartado);

// Menú en celular
const menuBoton = document.querySelector('.menu-boton');
const nav = document.getElementById('menu');

menuBoton.addEventListener('click', () => {
  const abierto = nav.classList.toggle('abierto');
  menuBoton.setAttribute('aria-expanded', abierto);
});

nav.addEventListener('click', () => {
  nav.classList.remove('abierto');
  menuBoton.setAttribute('aria-expanded', 'false');
});

// Ventanas emergentes
const video = document.querySelector('#dialogo-video iframe');

document.querySelectorAll('[data-abrir]').forEach((boton) => {
  boton.addEventListener('click', () => {
    const dialogo = document.getElementById(boton.dataset.abrir);
    const formulario = dialogo.querySelector('.form-simple');
    if (formulario) reiniciar(formulario);
    if (boton.dataset.reciclador) document.getElementById('rec-asociacion').textContent = boton.dataset.reciclador;
    if (dialogo.id === 'dialogo-video') video.src = video.dataset.src;
    dialogo.showModal();
  });
});

// Se detiene el video al cerrar
document.getElementById('dialogo-video').addEventListener('close', () => {
  video.src = '';
});

// Validación de formularios
function validar(formulario) {
  let primero = null;
  formulario.querySelectorAll('.campo').forEach((campo) => {
    const entrada = campo.querySelector('input, select, textarea');
    const error = campo.querySelector('.error');
    if (entrada.checkValidity()) {
      error.textContent = '';
      entrada.removeAttribute('aria-invalid');
    } else {
      error.textContent = entrada.dataset.error || entrada.validationMessage;
      entrada.setAttribute('aria-invalid', 'true');
      if (!primero) primero = entrada;
    }
  });
  if (primero) primero.focus();
  return primero === null;
}

// Se limpia el formulario
function reiniciar(formulario) {
  formulario.reset();
  formulario.querySelectorAll('.error, .exito').forEach((mensaje) => (mensaje.textContent = ''));
  formulario.querySelectorAll('[aria-invalid]').forEach((entrada) => entrada.removeAttribute('aria-invalid'));
}

// Formularios simples con mensaje de éxito
document.querySelectorAll('.form-simple').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    formulario.querySelector('.exito').textContent = '';
    if (!validar(formulario)) return;
    reiniciar(formulario);
    formulario.querySelector('.exito').textContent = formulario.dataset.exito;
  });
});

// Apartado Puntos
const filtroDistrito = document.getElementById('distrito');
const conteo = document.getElementById('conteo');
const mapa = document.getElementById('mapa');
const lista = document.getElementById('lista');
const vacio = document.getElementById('vacio');
const dialogoPunto = document.getElementById('dialogo-punto');
const detalle = document.getElementById('detalle');
let vista = 'mapa';
let puntoActual = null;

// Tarjeta de un punto en la lista
function tarjetaPunto(punto, i) {
  return `
    <span class="estado ${punto.estado}">${estados[punto.estado]}</span>
    <h3>${punto.nombre}</h3>
    <p class="nota">${punto.lugar} · ${punto.distancia} · ${punto.minutos} min a pie</p>
    <ul class="chips mini">${punto.residuos.map((r) => `<li>${residuos[r]}</li>`).join('')}</ul>
    <button class="boton" type="button" data-punto="${i}">Ver punto</button>`;
}

// Se aplican los filtros y se dibujan pines y tarjetas
function mostrarPuntos() {
  const elegidos = [...document.querySelectorAll('[data-filtro][aria-pressed="true"]')].map((chip) => chip.dataset.filtro);
  mapa.querySelectorAll('.pin').forEach((pin) => pin.remove());
  lista.innerHTML = '';
  let total = 0;

  puntos.forEach((punto, i) => {
    const enDistrito = !filtroDistrito.value || punto.distrito === filtroDistrito.value;
    const recibeTodo = elegidos.every((residuo) => punto.residuos.includes(residuo));
    if (!enDistrito || !recibeTodo) return;
    total++;
    lista.insertAdjacentHTML('beforeend', `<li class="tarjeta">${tarjetaPunto(punto, i)}</li>`);
    mapa.insertAdjacentHTML('beforeend', `
      <button class="pin ${punto.estado}" type="button" style="left: ${punto.x}%; top: ${punto.y}%;"
        data-punto="${i}" aria-label="${punto.nombre}, ${punto.distancia}, ${estados[punto.estado]}">${punto.distancia}</button>`);
  });

  conteo.textContent = `${total} ${total === 1 ? 'punto' : 'puntos'} en ${vista === 'mapa' ? 'el mapa' : 'la lista'}`;
  vacio.hidden = total > 0;
  mapa.hidden = vista !== 'mapa' || total === 0;
  lista.hidden = vista !== 'lista' || total === 0;
}

// Se marca el residuo elegido
function elegirResiduo(filtro) {
  document.querySelectorAll('[data-filtro]').forEach((chip) => {
    chip.setAttribute('aria-pressed', chip.dataset.filtro === filtro);
  });
}

// Eventos de filtros, vista y limpiar
filtroDistrito.addEventListener('change', mostrarPuntos);

document.querySelectorAll('[data-filtro]').forEach((chip) => {
  chip.addEventListener('click', () => {
    chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'false');
    mostrarPuntos();
  });
});

document.querySelectorAll('[data-vista]').forEach((boton) => {
  boton.addEventListener('click', () => {
    vista = boton.dataset.vista;
    document.querySelectorAll('[data-vista]').forEach((otro) => otro.setAttribute('aria-pressed', otro === boton));
    mostrarPuntos();
  });
});

document.getElementById('limpiar').addEventListener('click', () => {
  elegirResiduo('');
  filtroDistrito.value = '';
  mostrarPuntos();
});

// Detalle del punto con cómo llegar y aviso rápido
function abrirPunto(i) {
  const punto = puntos[i];
  puntoActual = punto;
  const ruta = punto.lat
    ? `<a class="boton" href="https://www.google.com/maps/dir/?api=1&destination=${punto.lat},${punto.lng}&travelmode=walking" target="_blank" rel="noopener">Cómo llegar · ${punto.minutos} min a pie</a>`
    : '<button class="boton" type="button" disabled>Cómo llegar</button><p class="nota">Sin ubicación exacta: guíate por la dirección.</p>';

  detalle.innerHTML = `
    <span class="estado ${punto.estado}">${estados[punto.estado]}</span>
    <h2 id="punto-titulo">${punto.nombre}</h2>
    <p class="nota">${punto.lugar} · ${punto.distrito}</p>
    <dl class="datos">
      <div><dt>Horario</dt><dd>${punto.horario}</dd></div>
      <div><dt>Estado</dt><dd>${punto.actualizado}</dd></div>
      <div><dt>Última verificación</dt><dd>${punto.verificado}</dd></div>
      <div><dt>Recibe</dt><dd>${punto.residuos.map((r) => residuos[r]).join(', ')}</dd></div>
    </dl>
    ${ruta}
    <h3>Aviso rápido</h3>
    <div class="chips">
      <button class="chip" type="button" data-rapido="Tacho lleno">Tacho lleno</button>
      <button class="chip" type="button" data-rapido="Tacho dañado">Tacho dañado</button>
      <button class="chip" type="button" data-rapido="Residuos mezclados">Residuos mezclados</button>
      <button class="chip" type="button" data-rapido="Basura alrededor">Basura alrededor</button>
    </div>
    <p id="rapido-mensaje" class="mensaje" role="status"></p>
    <a id="avisar-detalle" href="#avisar">Avisar con más detalle →</a>`;
  dialogoPunto.showModal();
}

// Se abre el detalle desde un pin o tarjeta
document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-punto]');
  if (boton) abrirPunto(boton.dataset.punto);
});

// Aviso rápido desde el detalle
detalle.addEventListener('click', (evento) => {
  const tipo = evento.target.dataset.rapido;
  if (tipo) {
    const codigo = registrarAviso(tipo, puntoActual.nombre, puntoActual.distrito);
    document.getElementById('rapido-mensaje').textContent = `¡Gracias! Aviso enviado. Tu código es ${codigo}.`;
  }
  if (evento.target.id === 'avisar-detalle') {
    document.getElementById('av-lugar').value = puntoActual.nombre;
    document.getElementById('av-distrito').value = puntoActual.distrito;
    dialogoPunto.close();
  }
});

// Guía: ir a puntos que reciben pilas
document.getElementById('ver-pilas').addEventListener('click', () => {
  elegirResiduo('pilas');
  filtroDistrito.value = '';
  mostrarPuntos();
  location.hash = 'puntos';
});

// Desplegables de colores y preguntas frecuentes
function desplegar(boton, abrir) {
  boton.setAttribute('aria-expanded', abrir);
  document.getElementById(boton.getAttribute('aria-controls')).hidden = !abrir;
}

document.querySelectorAll('.desplegar').forEach((boton) => {
  boton.addEventListener('click', () => {
    const abrir = boton.getAttribute('aria-expanded') === 'false';
    const grupo = boton.closest('[data-unico]');
    if (grupo) grupo.querySelectorAll('.desplegar').forEach((otro) => desplegar(otro, false));
    desplegar(boton, abrir);
  });
});

// Apartado Avisar
const formAviso = document.getElementById('form-aviso');
const avisoEnviado = document.getElementById('aviso-enviado');
const mezclado = document.getElementById('mezclado');
const foto = document.getElementById('av-foto');

// Pregunta extra para residuos mezclados
formAviso.addEventListener('change', () => {
  mezclado.hidden = !document.getElementById('av-mezclados').checked;
});

// Foto de máximo 5 MB
foto.addEventListener('change', () => {
  const muyPesada = foto.files[0] && foto.files[0].size > 5 * 1024 * 1024;
  foto.setCustomValidity(muyPesada ? 'La imagen supera 5 MB.' : '');
});

// Envío del aviso y código de seguimiento
formAviso.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!validar(formAviso)) return;
  const tipo = formAviso.querySelector('[name="tipo"]:checked').value;
  const lugar = document.getElementById('av-lugar').value.replace(/[<>]/g, '');
  const distrito = document.getElementById('av-distrito').value;
  document.getElementById('codigo').textContent = registrarAviso(tipo, lugar, distrito);
  formAviso.hidden = true;
  avisoEnviado.hidden = false;
  avisoEnviado.focus();
});

// Enviar otro aviso
document.getElementById('otro-aviso').addEventListener('click', () => {
  reiniciar(formAviso);
  foto.setCustomValidity('');
  mezclado.hidden = true;
  avisoEnviado.hidden = true;
  formAviso.hidden = false;
});

// Ir a seguir el aviso
document.getElementById('seguir').addEventListener('click', () => {
  campoCodigo.value = document.getElementById('codigo').textContent;
  consultar();
  location.hash = 'seguimiento';
});

// Apartado Comunidad
const totalRecibidos = document.getElementById('total-recibidos');
const zonaDistrito = document.getElementById('zona-distrito');
const zonaEstado = document.getElementById('zona-estado');
const listaAvisos = document.getElementById('lista-avisos');
const campoCodigo = document.getElementById('seg-codigo');
const estadoAviso = document.getElementById('estado-aviso');
const clasesEstado = { 'Recibido': 'recibido', 'En atención': 'atencion', 'Atendido': 'disponible' };

// Se guarda el aviso y se suma al contador
function registrarAviso(tipo, lugar, distrito) {
  const codigo = 'TC-' + Math.floor(1000 + Math.random() * 9000);
  avisos.unshift({ codigo, tipo, lugar, distrito, fecha: 'Hoy', estado: 'Recibido' });
  totalRecibidos.textContent = Number(totalRecibidos.textContent) + 1;
  mostrarAvisos();
  return codigo;
}

// Avisos de la zona
function mostrarAvisos() {
  const filtrados = avisos.filter((aviso) =>
    aviso.distrito === zonaDistrito.value && (!zonaEstado.value || aviso.estado === zonaEstado.value));

  listaAvisos.innerHTML = '';
  filtrados.slice(0, 5).forEach((aviso) => {
    listaAvisos.insertAdjacentHTML('beforeend', `
      <li>
        <span class="estado ${clasesEstado[aviso.estado]}">${aviso.estado}</span>
        <strong>${aviso.tipo}</strong>
        <span class="nota">${aviso.codigo} · ${aviso.lugar} · ${aviso.fecha}</span>
      </li>`);
  });
  if (filtrados.length === 0) listaAvisos.innerHTML = '<li class="nota">No hay avisos con este filtro.</li>';
}

// Búsqueda de un aviso por código
function consultar() {
  const codigo = campoCodigo.value.trim().toUpperCase();
  const aviso = avisos.find((item) => item.codigo === codigo);
  estadoAviso.innerHTML = aviso
    ? `<p><strong>${aviso.codigo}</strong> · ${aviso.tipo}</p>
       <span class="estado ${clasesEstado[aviso.estado]}">${aviso.estado}</span>
       <p class="nota">${aviso.lugar} · actualizado: ${aviso.fecha}</p>`
    : '<p class="error">No encontramos ese código. Revisa que esté bien escrito.</p>';
}

// Distrito por defecto y eventos de Comunidad
zonaDistrito.value = 'Santiago de Surco';
zonaDistrito.addEventListener('change', mostrarAvisos);
zonaEstado.addEventListener('change', mostrarAvisos);

document.getElementById('form-seguimiento').addEventListener('submit', (evento) => {
  evento.preventDefault();
  estadoAviso.innerHTML = '';
  if (validar(evento.target)) consultar();
});

// Apartado Acopio
const acopioDistrito = document.getElementById('acopio-distrito');
let material = '';

// Filtro de centros y recicladores
function filtrarAcopio() {
  const distrito = acopioDistrito.value;
  let centros = 0;
  let recicladores = 0;

  document.querySelectorAll('#centros > li').forEach((tarjeta) => {
    const otroDistrito = distrito && tarjeta.dataset.distrito !== distrito;
    const otroMaterial = material && !tarjeta.dataset.materiales.includes(material);
    tarjeta.hidden = Boolean(otroDistrito || otroMaterial);
    if (!tarjeta.hidden) centros++;
  });

  document.querySelectorAll('#recicladores > li').forEach((tarjeta) => {
    tarjeta.hidden = Boolean(distrito && tarjeta.dataset.distrito !== distrito);
    if (!tarjeta.hidden) recicladores++;
  });

  document.getElementById('centros-vacio').hidden = centros > 0;
  document.getElementById('recicladores-vacio').hidden = recicladores > 0;
}

// Eventos de Acopio
acopioDistrito.addEventListener('change', filtrarAcopio);

document.querySelectorAll('[data-material]').forEach((chip) => {
  chip.addEventListener('click', () => {
    material = chip.dataset.material;
    document.querySelectorAll('[data-material]').forEach((otro) => otro.setAttribute('aria-pressed', otro === chip));
    filtrarAcopio();
  });
});

// Al cargar la página
mostrarApartado();
mostrarPuntos();
mostrarAvisos();
