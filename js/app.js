function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

function distancia(metros) {
  return !Number.isFinite(metros) ? 'Distancia no disponible' : metros < 1000 ? metros + ' m' : (metros / 1000).toFixed(1).replace('.', ',') + ' km';
}

function minutosAPie(metros) {
  return !Number.isFinite(metros) ? 'Tiempo no disponible' : Math.max(1, Math.round(metros / 80)) + ' min a pie';
}

document.querySelectorAll('[data-distritos]').forEach((select) => {
  distritos.forEach((distrito) => select.add(new Option(distrito)));
});
distritos.forEach((distrito) => document.getElementById('lista-distritos').append(new Option(distrito)));
puntos.forEach((punto) => document.getElementById('lista-lugares').append(new Option(punto.nombre)));


// Apartados: cada botón del menú muestra su apartado
const apartados = document.querySelectorAll('.apartado');
const enlacesMenu = document.querySelectorAll('.menu a');

function mostrarApartado(enfocar) {
  const destino = document.getElementById(location.hash.slice(1)) || apartados[0];
  const apartado = destino.closest('.apartado');
  if (!apartado) return;

  apartados.forEach((otro) => (otro.hidden = otro !== apartado));
  enlacesMenu.forEach((enlace) => {
    const activo = enlace.getAttribute('href') === '#' + apartado.id;
    enlace.classList.toggle('activo', activo);
    if (activo) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  });

  if (destino !== apartado) {
    destino.scrollIntoView();
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (enfocar) apartado.querySelector('h1').focus({ preventScroll: true });
  }
}

function irA(id) {
  if (location.hash === '#' + id) mostrarApartado(true);
  else location.hash = id;
}

window.addEventListener('hashchange', () => mostrarApartado(true));


// Menú en celular
const menuBoton = document.querySelector('.menu-boton');
const nav = document.getElementById('menu');

function cerrarMenu() {
  menuBoton.setAttribute('aria-expanded', 'false');
  nav.classList.remove('abierto');
}

menuBoton.addEventListener('click', () => {
  const abrir = menuBoton.getAttribute('aria-expanded') === 'false';
  menuBoton.setAttribute('aria-expanded', abrir);
  nav.classList.toggle('abierto', abrir);
});

nav.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) cerrarMenu();
});

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') cerrarMenu();
});


// Ventanas (diálogos)
const video = document.querySelector('#dialogo-video iframe');

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-abrir]');
  if (!boton) return;
  const dialogo = document.getElementById(boton.dataset.abrir);
  const formulario = dialogo.querySelector('.form-simple');
  if (formulario) limpiarFormulario(formulario);
  if (boton.dataset.reciclador) document.getElementById('rec-asociacion').textContent = boton.dataset.reciclador;
  if (dialogo.id === 'dialogo-video') video.src = video.dataset.src;
  dialogo.showModal();
});

document.querySelectorAll('dialog').forEach((dialogo) => {
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
});

document.getElementById('dialogo-video').addEventListener('close', () => {
  video.src = '';
});


// Validación de formularios
function validar(formulario) {
  let primero = null;
  formulario.querySelectorAll('.campo').forEach((campo) => {
    const entrada = campo.querySelector('input, select, textarea');
    const valido = campo.classList.contains('varios')
      ? campo.querySelectorAll(':checked').length > 0
      : entrada.checkValidity();
    campo.querySelector('.error').textContent = valido ? '' : entrada.dataset.error || entrada.validationMessage;
    entrada.setAttribute('aria-invalid', !valido);
    if (!valido && !primero) primero = entrada;
  });
  if (primero) primero.focus();
  return !primero;
}

function limpiarFormulario(formulario) {
  formulario.reset();
  formulario.querySelectorAll('.error, .exito').forEach((mensaje) => (mensaje.textContent = ''));
  formulario.querySelectorAll('[aria-invalid]').forEach((entrada) => entrada.removeAttribute('aria-invalid'));
}

document.addEventListener('input', (evento) => {
  const campo = evento.target.closest('.campo');
  if (!campo) return;
  campo.querySelector('.error').textContent = '';
  campo.querySelectorAll('[aria-invalid]').forEach((entrada) => entrada.removeAttribute('aria-invalid'));
});

document.querySelectorAll('.form-simple').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const exito = formulario.querySelector('.exito');
    exito.textContent = '';
    if (!validar(formulario)) return;
    limpiarFormulario(formulario);
    exito.textContent = formulario.dataset.exito;
  });
});


// Puntos: búsqueda, filtros, mapa, lista y detalle
const campoDistrito = document.getElementById('distrito');
const campus = document.getElementById('campus');
const conteo = document.getElementById('conteo');
const cercano = document.getElementById('cercano');
const mapa = document.getElementById('mapa');
const lista = document.getElementById('lista');
const vacio = document.getElementById('vacio');
const mensajeUbicacion = document.getElementById('mensaje-ubicacion');
const dialogoPunto = document.getElementById('dialogo-punto');
const detalle = document.getElementById('detalle');
const nombresEstado = { disponible: '✓ Disponible', lleno: '! Lleno', fuera: '× Fuera de servicio' };
let vista = 'mapa';
let puntoActual = null;
let origen = '';
const leerLocal = (clave, defecto) => {try {return JSON.parse(localStorage.getItem(clave)) ?? defecto;} catch {return defecto;}};
const guardarLocal = (clave, valor) => {try {localStorage.setItem(clave, JSON.stringify(valor));} catch {}};
let favoritos = leerLocal('tc-favoritos', []);
const cambios = leerLocal('tc-estados', {});
const avisosLocales = leerLocal('tc-avisos', []);
avisos.unshift(...avisosLocales);
puntos.forEach((p,i)=>Object.assign(p,cambios[i] || {}));
function guardarEstado(p) { cambios[puntos.indexOf(p)]={estado:p.estado, horas:p.horas, verificado:p.verificado, avisado:p.avisado}; guardarLocal('tc-estados',cambios); }
function escapar(t) {return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderFavoritos(){const e=document.getElementById('favoritos');if(!e)return;e.innerHTML=favoritos.length?favoritos.map(i=>`<li>${escapar(puntos[i].nombre)} <button type="button" class="chip" data-punto="${i}">Ver punto</button> <button type="button" class="chip" data-favorito="${i}">Quitar</button></li>`).join(''):'<li class="nota">Todavía no tienes favoritos.</li>';}
function distanciaReal(lat,lng,p){const rad=n=>n*Math.PI/180;const d= Math.sin(rad(p.lat-lat)/2)**2+Math.cos(rad(lat))*Math.cos(rad(p.lat))*Math.sin(rad(p.lng-lng)/2)**2;return Math.round(6371000*2*Math.asin(Math.sqrt(Math.min(1,d))));}


function textoActualizado(horas) {
  if (horas > 72) return 'Estado sin confirmar recientemente';
  if (horas < 1) return 'Actualizado hace ' + Math.max(1, Math.round(horas * 60)) + ' min';
  if (horas < 24) return 'Actualizado hace ' + Math.round(horas) + ' h';
  return 'Actualizado hace ' + Math.round(horas / 24) + ' días';
}

function tarjetaPunto(punto) {
  return `
    <span class="estado ${punto.estado}">${nombresEstado[punto.estado]}</span>
    <h3>${punto.nombre}</h3>
    <p class="nota">${punto.lugar} · ${distancia(punto.metros)} · ${minutosAPie(punto.metros)}</p>
    <ul class="chips mini">${punto.residuos.map((r) => `<li>${nombresResiduo[r]}</li>`).join('')}</ul>
    <button class="boton" type="button" data-punto="${puntos.indexOf(punto)}">Ver punto</button>`;
}

function mostrarPuntos() {
  const texto = normalizar(campoDistrito.value);
  const elegidos = [...document.querySelectorAll('[data-filtro][aria-pressed="true"]')].map((chip) => chip.dataset.filtro);
  const enDistrito = puntos.filter((punto) => normalizar(punto.distrito).includes(texto));
  const encontrados = enDistrito
    .filter((punto) => elegidos.every((residuo) => punto.residuos.includes(residuo)))
    .filter((punto) => !campus.value || (campus.value === 'todos' ? punto.campus : punto.campus === campus.value))
    .sort((a, b) => a.metros - b.metros);

  conteo.textContent = `${encontrados.length} ${encontrados.length === 1 ? 'punto' : 'puntos'} en ${vista === 'mapa' ? 'el mapa' : 'la lista'}`;
  cercano.hidden = encontrados.length === 0 || vista === 'lista';
  if (encontrados.length) cercano.innerHTML = '<p class="nota">El más cercano</p>' + tarjetaPunto(encontrados[0]);

  lista.innerHTML = encontrados.map((punto) => `<li class="tarjeta">${tarjetaPunto(punto)}</li>`).join('');
  mapa.querySelectorAll('.pin').forEach((pin) => pin.remove());
  encontrados.forEach((punto) => {
    mapa.insertAdjacentHTML('beforeend', `
      <button class="pin ${punto.estado}" type="button" style="left: ${punto.x}%; top: ${punto.y}%;"
        data-punto="${puntos.indexOf(punto)}"
        aria-label="${punto.nombre}, ${distancia(punto.metros)}, ${nombresEstado[punto.estado].slice(2)}">${distancia(punto.metros)}</button>`);
  });

  const sinPuntosEnDistrito = texto !== '' && enDistrito.length === 0;
  document.getElementById('vacio-texto').textContent = sinPuntosEnDistrito
    ? `Aún no hay puntos registrados en «${campoDistrito.value}».`
    : 'No hay puntos con estos filtros.';
  document.getElementById('limpiar').hidden = sinPuntosEnDistrito;
  document.getElementById('sugerir-vacio').hidden = !sinPuntosEnDistrito;
  vacio.hidden = encontrados.length > 0;
  mapa.hidden = vista !== 'mapa' || encontrados.length === 0;
  lista.hidden = vista !== 'lista' || encontrados.length === 0;
}

function elegirFiltros(filtro) {
  document.querySelectorAll('[data-filtro]').forEach((chip) => {
    chip.setAttribute('aria-pressed', chip.dataset.filtro === filtro);
  });
}

document.getElementById('form-distrito').addEventListener('submit', (evento) => evento.preventDefault());
campoDistrito.addEventListener('input', mostrarPuntos);
campus.addEventListener('change', mostrarPuntos);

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
  elegirFiltros('');
  campus.value = '';
  mostrarPuntos();
});

document.getElementById('ubicacion').addEventListener('click', () => {
  const pedirDistrito = () => {
    mensajeUbicacion.textContent = 'No pudimos usar tu ubicación. Escribe tu distrito.';
    campoDistrito.focus();
  };
  if (!navigator.geolocation) return pedirDistrito();
  mensajeUbicacion.textContent = 'Buscando tu ubicación…';
  navigator.geolocation.getCurrentPosition(({coords}) => {
    campoDistrito.value = '';
    puntos.forEach(p=>{if(Number.isFinite(p.lat)&&Number.isFinite(p.lng))p.metros=distanciaReal(coords.latitude,coords.longitude,p);else p.metros=Infinity;});
    mensajeUbicacion.textContent = 'Distancias aproximadas en línea recta desde tu ubicación. Los puntos sin coordenadas aparecen al final.';
    mostrarPuntos();
  }, pedirDistrito);
});

function abrirPunto(punto) {
  puntoActual = punto;
  const ruta = punto.lat
    ? `<a class="boton" href="https://www.google.com/maps/dir/?api=1&destination=${punto.lat},${punto.lng}&travelmode=walking" target="_blank" rel="noopener">Cómo llegar · ${minutosAPie(punto.metros)}</a>`
    : '<button class="boton" type="button" disabled>Cómo llegar</button><p class="nota">Este punto no tiene ubicación exacta: guíate por la dirección.</p>';
  detalle.innerHTML = `
    <span class="estado ${punto.estado}">${nombresEstado[punto.estado]}</span>
    <h2 id="punto-titulo">${punto.nombre}</h2>
    <p class="nota">${punto.lugar} · ${punto.distrito}</p>
    <dl class="datos">
      <div><dt>Horario</dt><dd>${punto.horario}</dd></div>
      <div><dt>Estado</dt><dd>${textoActualizado(punto.horas)}</dd></div>
      <div><dt>Última verificación</dt><dd>${punto.verificado}</dd></div>
      <div><dt>Recibe</dt><dd>${punto.residuos.map((r) => nombresResiduo[r]).join(', ')}</dd></div>
    </dl>
    ${ruta}
    <button class="chip" type="button" data-favorito="${puntos.indexOf(punto)}" aria-pressed="${favoritos.includes(puntos.indexOf(punto))}">${favoritos.includes(puntos.indexOf(punto))?'Guardado · quitar':'Guardar'}</button>
    ${punto.estado==='lleno'?'<button class="boton" type="button" id="vaciado">Ya fue vaciado</button>':''}
    <h3>Aviso rápido</h3>
    <div class="chips">
      ${['Tacho lleno', 'Tacho dañado', 'Residuos mezclados', 'Basura alrededor']
        .map((tipo) => `<button class="chip" type="button" data-rapido="${tipo}">${tipo}</button>`).join('')}
    </div>
    <p id="rapido-mensaje" class="mensaje" role="status"></p>
    <a id="avisar-detalle" href="#avisar">Avisar con más detalle →</a>`;
  dialogoPunto.showModal();
}

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-punto]');
  if (!boton) return;
  origen = '#' + boton.closest('[id]').id + ' [data-punto="' + boton.dataset.punto + '"]';
  abrirPunto(puntos[boton.dataset.punto]);
});

dialogoPunto.addEventListener('close', () => {
  mostrarPuntos();
  const destino = origen && document.querySelector(origen);
  if (destino) destino.focus();
});

document.addEventListener('click', e=>{const b=e.target.closest('[data-favorito]');if(!b)return;const i=Number(b.dataset.favorito);favoritos=favoritos.includes(i)?favoritos.filter(v=>v!==i):[...favoritos,i];guardarLocal('tc-favoritos',favoritos);renderFavoritos();if(b.closest('dialog')){b.textContent=favoritos.includes(i)?'Guardado · quitar':'Guardar';b.setAttribute('aria-pressed',favoritos.includes(i));}});
detalle.addEventListener('click', (evento) => {
  if(evento.target.id==='vaciado'){puntoActual.estado='disponible';puntoActual.horas=0;puntoActual.verificado=new Date().toLocaleString('es-PE');puntoActual.avisado=false;guardarEstado(puntoActual);const e=detalle.querySelector('.estado');e.className='estado disponible';e.textContent=nombresEstado.disponible;evento.target.remove();document.getElementById('rapido-mensaje').textContent='Estado actualizado en este navegador: '+puntoActual.verificado;mostrarPuntos();return;}
  if (evento.target.id === 'avisar-detalle') {
    document.getElementById('av-lugar').value = puntoActual.nombre;
    document.getElementById('av-distrito').value = puntoActual.distrito;
    origen = '';
    dialogoPunto.close();
    return;
  }
  const boton = evento.target.closest('[data-rapido]');
  if (!boton) return;
  const mensaje = document.getElementById('rapido-mensaje');
  if (puntoActual.avisado) {
    mensaje.textContent = 'Ya enviaste un aviso de este punto hace un momento.';
    return;
  }
  const tipo = boton.dataset.rapido;
  if (tipo === 'Tacho lleno') puntoActual.estado = 'lleno';
  if (tipo === 'Tacho dañado') puntoActual.estado = 'fuera';
  puntoActual.horas = 0;
  puntoActual.avisado = true;
  guardarEstado(puntoActual);
  const codigo = registrarAviso(tipo, puntoActual.nombre, puntoActual.distrito);
  const etiqueta = detalle.querySelector('.estado');
  etiqueta.className = 'estado ' + puntoActual.estado;
  etiqueta.textContent = nombresEstado[puntoActual.estado];
  mensaje.textContent = `¡Gracias! Aviso enviado. Tu código es ${codigo}.`;
});


// Guía: compartir y botón a puntos para pilas
document.getElementById('compartir').addEventListener('click', async () => {
  const mensaje = document.getElementById('mensaje-compartir');
  const enlace = location.href.split('#')[0] + '#guia';
  try {
    await navigator.clipboard.writeText(enlace);
    mensaje.textContent = 'Enlace copiado. Pégalo donde quieras.';
  } catch {
    mensaje.textContent = 'Copia este enlace: ' + enlace;
  }
});

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-ver-puntos]');
  if (!boton) return;
  elegirFiltros(boton.dataset.verPuntos);
  campoDistrito.value = '';
  campus.value = '';
  mostrarPuntos();
  irA('puntos');
});


// Acordeones: colores de tachos y preguntas frecuentes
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


// Avisar: formulario en tres pasos
const formAviso = document.getElementById('form-aviso');
const avisoEnviado = document.getElementById('aviso-enviado');
const foto = document.getElementById('av-foto');

formAviso.addEventListener('change', () => {
  document.getElementById('mezclado').hidden = !document.getElementById('av-mezclados').checked;
});

foto.addEventListener('change', () => {
  const archivo = foto.files[0];
  let mensaje = '';
  if (archivo && !['image/jpeg', 'image/png'].includes(archivo.type)) mensaje = 'Solo se aceptan fotos JPG o PNG.';
  else if (archivo && archivo.size > 5 * 1024 * 1024) mensaje = 'La imagen supera 5 MB.';
  foto.setCustomValidity(mensaje);
});

formAviso.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!validar(formAviso)) return;
  const tipo = formAviso.querySelector('[name="tipo"]:checked').value;
  const lugar = document.getElementById('av-lugar').value.replace(/[<>]/g, '');
  const codigo = registrarAviso(tipo, lugar, document.getElementById('av-distrito').value, {comentario:document.getElementById('av-detalle').value, material:tipo==='Residuos mezclados'?document.getElementById('av-mal').value:'', fotoSeleccionada:!!foto.files[0]});
  document.getElementById('codigo').textContent = codigo;
  formAviso.hidden = true;
  avisoEnviado.hidden = false;
  avisoEnviado.focus();
});

document.getElementById('otro-aviso').addEventListener('click', () => {
  limpiarFormulario(formAviso);
  foto.setCustomValidity('');
  document.getElementById('mezclado').hidden = true;
  avisoEnviado.hidden = true;
  formAviso.hidden = false;
  document.getElementById('av-lleno').focus();
});

document.getElementById('seguir').addEventListener('click', () => {
  campoCodigo.value = document.getElementById('codigo').textContent;
  document.getElementById('seg-codigo-error').textContent = '';
  consultar();
  irA('seguimiento');
});


// Comunidad: cifras, avisos de la zona y seguimiento
const totalRecibidos = document.getElementById('total-recibidos');
const zonaDistrito = document.getElementById('zona-distrito');
const zonaEstado = document.getElementById('zona-estado');
const listaAvisos = document.getElementById('lista-avisos');
const campoCodigo = document.getElementById('seg-codigo');
const estadoAviso = document.getElementById('estado-aviso');
const clasesEstado = { 'Recibido': 'recibido', 'En atención': 'atencion', 'Atendido': 'disponible' };

function registrarAviso(tipo, lugar, distrito, extra={}) {
  let codigo; do {codigo='TC-'+Math.floor(1000+Math.random()*9000);} while(avisos.some(a=>a.codigo===codigo));
  const nuevo={codigo,tipo,lugar,distrito,fecha:new Date().toLocaleDateString('es-PE'),estado:'Recibido',...extra};
  avisos.unshift(nuevo);avisosLocales.unshift(nuevo);guardarLocal('tc-avisos',avisosLocales);
  totalRecibidos.textContent = Number(totalRecibidos.textContent) + 1;
  mostrarAvisos();
  return codigo;
}

function mostrarAvisos() {
  const filtrados = avisos
    .filter((aviso) => aviso.distrito === zonaDistrito.value && (!zonaEstado.value || aviso.estado === zonaEstado.value))
    .slice(0, 5);
  listaAvisos.innerHTML = filtrados.length
    ? filtrados.map((aviso) => `
        <li>
          <span class="estado ${clasesEstado[aviso.estado]}">${aviso.estado}</span>
          <strong>${aviso.tipo}</strong>
          <span class="nota">${aviso.codigo} · ${escapar(aviso.lugar)} · ${escapar(aviso.fecha)}</span><button class="chip" type="button" data-confirmar="${aviso.codigo}" ${confirmados.includes(aviso.codigo)?'disabled':''}>${confirmados.includes(aviso.codigo)?'Ya confirmaste este reporte':'Sigue pasando'} · ${confirmados.includes(aviso.codigo)?1:0}</button>
        </li>`).join('')
    : '<li class="nota">No hay avisos con este filtro en los últimos 30 días.</li>';
}

function consultar() {
  const codigo = campoCodigo.value.trim().toUpperCase();
  const aviso = avisos.find((item) => item.codigo === codigo);
  if (!aviso) {
    estadoAviso.innerHTML = '<p class="error">No encontramos ese código. Revisa que esté bien escrito.</p>';
    return;
  }
  const etapas = ['Recibido', 'En atención', 'Atendido'];
  const actual = etapas.indexOf(aviso.estado);
  estadoAviso.innerHTML = `
    <p><strong>${aviso.codigo}</strong> · ${aviso.tipo}<br><span class="nota">${escapar(aviso.lugar)} · actualizado: ${escapar(aviso.fecha)}</span></p>
    <ol class="seguimiento" aria-label="Estado del aviso">
      ${etapas.map((etapa, i) => i <= actual
        ? `<li class="estado ${clasesEstado[etapa]}">✓ ${etapa}</li>`
        : `<li class="estado pendiente">${etapa}</li>`).join('')}
    </ol>`;
}

let confirmados=leerLocal('tc-confirmados',[]);
listaAvisos.addEventListener('click',e=>{const b=e.target.closest('[data-confirmar]');if(!b||confirmados.includes(b.dataset.confirmar))return;confirmados.push(b.dataset.confirmar);guardarLocal('tc-confirmados',confirmados);mostrarAvisos();});
zonaDistrito.value = 'Santiago de Surco';
zonaDistrito.addEventListener('change', mostrarAvisos);
zonaEstado.addEventListener('change', mostrarAvisos);

document.getElementById('form-seguimiento').addEventListener('submit', (evento) => {
  evento.preventDefault();
  estadoAviso.innerHTML = '';
  if (validar(evento.target)) consultar();
});


// Acopio: filtros por distrito y material
const acopioDistrito = document.getElementById('acopio-distrito');
let material = '';

function mostrarSolo(selector, cumple) {
  let visibles = 0;
  document.querySelectorAll(selector).forEach((tarjeta) => {
    tarjeta.hidden = !cumple(tarjeta);
    if (!tarjeta.hidden) visibles++;
  });
  return visibles;
}

function filtrarAcopio() {
  const distrito = acopioDistrito.value;
  const enDistrito = (tarjeta) => !distrito || tarjeta.dataset.distrito === distrito;
  const centros = mostrarSolo('#centros > li', (t) => enDistrito(t) && (!material || t.dataset.materiales.includes(material)));
  const recicladores = mostrarSolo('#recicladores > li', enDistrito);
  document.getElementById('centros-vacio').hidden = centros > 0;
  document.getElementById('recicladores-vacio').hidden = recicladores > 0;
}

acopioDistrito.addEventListener('change', filtrarAcopio);
document.querySelectorAll('[data-material]').forEach((chip) => {
  chip.addEventListener('click', () => {
    material = chip.dataset.material;
    document.querySelectorAll('[data-material]').forEach((otro) => otro.setAttribute('aria-pressed', otro === chip));
    filtrarAcopio();
  });
});


// Buscador de residuos (HU11)
const catalogo=[['lata|aluminio|metal','Metales – tacho amarillo','Reciclable. Vacía y enjuaga; aplasta si es seguro.'],['botella de gaseosa|botella de plastico|plastico|pet','Plástico – tacho blanco','Reciclable. Vacía, enjuaga y aplasta.'],['papel|carton|periodico','Papel y cartón – tacho azul','Reciclable. Mantén seco y limpio.'],['vidrio|frasco|botella de vidrio','Vidrio – tacho verde','Reciclable. Vacía y enjuaga.'],['envoltura de galleta|envoltura|servilleta','No aprovechable – tacho negro','No reciclable en la guía doméstica.'],['pila|bateria','Residuos peligrosos – tacho rojo','Entrega en punto especializado; no mezcles.'],['celular|computadora|raee','RAEE – acopio especializado','Entrega en un punto autorizado.']];
document.getElementById('buscar-residuo').addEventListener('submit',e=>{e.preventDefault();let t=normalizar(document.getElementById('residuo-texto').value);let m=catalogo.find(v=>v[0].split('|').some(k=>t===k));let r=document.getElementById('residuo-resultado');r.innerHTML=m?`<p><strong>${m[1]}</strong> · ${m[2]}</p>`:'<p>No encontramos ese residuo. Prueba: lata, botella de gaseosa, papel, vidrio, pila o envoltura.</p><a href="#comunidad">Preguntar a la comunidad (consulta de demostración)</a>';});
// Inicio de la página
mostrarApartado(false);
mostrarPuntos();
renderFavoritos();
totalRecibidos.textContent=Number(totalRecibidos.textContent)+avisosLocales.length;
mostrarAvisos();
