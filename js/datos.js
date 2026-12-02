// Datos de ejemplo de la página
const distritos = [
  'Barranco', 'Chorrillos', 'La Molina', 'Lima', 'Los Olivos',
  'Miraflores', 'San Borja', 'San Isidro', 'San Miguel', 'Santiago de Surco'
];

// Nombres de los residuos
const residuos = {
  plastico: 'Plástico', papel: 'Papel', vidrio: 'Vidrio',
  metal: 'Metal', pilas: 'Pilas', raee: 'RAEE'
};

// Estados de un tacho
const estados = {
  disponible: '✓ Disponible',
  lleno: '! Lleno',
  fuera: '× Fuera de servicio'
};

// Puntos de reciclaje (x, y = posición en el mapa; lat, lng = para cómo llegar)
const puntos = [
  {
    nombre: 'Tacho blanco · Pabellón A', distrito: 'Santiago de Surco', lugar: 'UPC Monterrico, entrada del pabellón A',
    distancia: '80 m', minutos: 1, residuos: ['plastico'], estado: 'disponible', actualizado: 'Hace 20 min',
    horario: 'Lun a sáb, 7:00 a 22:00', verificado: '23 nov 2026', lat: -12.1039, lng: -76.963, x: 58, y: 64
  },
  {
    nombre: 'Tacho azul · Biblioteca', distrito: 'Santiago de Surco', lugar: 'UPC Monterrico, pabellón C, primer piso',
    distancia: '160 m', minutos: 2, residuos: ['papel'], estado: 'disponible', actualizado: 'Hace 1 h',
    horario: 'Lun a sáb, 7:00 a 22:00', verificado: '23 nov 2026', lat: -12.1046, lng: -76.9622, x: 28, y: 32
  },
  {
    nombre: 'Punto limpio · Av. Primavera', distrito: 'Santiago de Surco', lugar: 'Av. Primavera cuadra 10, frente al parque',
    distancia: '450 m', minutos: 6, residuos: ['papel', 'plastico', 'vidrio', 'metal'], estado: 'lleno', actualizado: 'Hace 2 h',
    horario: 'Todos los días, 24 h', verificado: '21 nov 2026', lat: -12.1105, lng: -76.9725, x: 74, y: 24
  },
  {
    nombre: 'Acopio de pilas y RAEE', distrito: 'Santiago de Surco', lugar: 'Av. Javier Prado Este, centro comercial, sótano 1',
    distancia: '1,2 km', minutos: 15, residuos: ['pilas', 'raee'], estado: 'disponible', actualizado: 'Hace 6 h',
    horario: 'Todos los días, 10:00 a 22:00', verificado: '20 nov 2026', lat: -12.0858, lng: -76.9757, x: 20, y: 80
  },
  {
    nombre: 'Contenedor de vidrio · Av. San Luis', distrito: 'San Borja', lugar: 'Av. San Luis cuadra 20, junto al paradero',
    distancia: '3,4 km', minutos: 43, residuos: ['vidrio'], estado: 'fuera', actualizado: 'Estado sin confirmar recientemente',
    horario: 'Todos los días, 24 h', verificado: '12 nov 2026', x: 88, y: 42
  },
  {
    nombre: 'Tacho amarillo · Cafetería', distrito: 'San Isidro', lugar: 'UPC San Isidro, patio central',
    distancia: '6,8 km', minutos: 85, residuos: ['metal', 'plastico'], estado: 'disponible', actualizado: 'Hace 3 h',
    horario: 'Lun a sáb, 7:00 a 22:00', verificado: '22 nov 2026', lat: -12.0874, lng: -77.0502, x: 11, y: 18
  },
  {
    nombre: 'Punto limpio · Malecón', distrito: 'Miraflores', lugar: 'Malecón de la Reserva, frente al parque',
    distancia: '7,9 km', minutos: 99, residuos: ['papel', 'plastico', 'vidrio', 'metal'], estado: 'disponible', actualizado: 'Hace 8 h',
    horario: 'Todos los días, 6:00 a 22:00', verificado: '21 nov 2026', lat: -12.1295, lng: -77.0337, x: 86, y: 84
  },
  {
    nombre: 'Tacho de pilas · Pabellón B', distrito: 'San Miguel', lugar: 'UPC San Miguel, pabellón B, segundo piso',
    distancia: '14,5 km', minutos: 181, residuos: ['pilas'], estado: 'lleno', actualizado: 'Hace 20 h',
    horario: 'Lun a sáb, 7:00 a 22:00', verificado: '22 nov 2026', lat: -12.0773, lng: -77.0937, x: 54, y: 10
  }
];

// Avisos de ejemplo para Comunidad
const avisos = [
  { codigo: 'TC-0427', tipo: 'Tacho lleno', lugar: 'Tacho blanco · Pabellón A', distrito: 'Santiago de Surco', fecha: '22 nov', estado: 'Atendido' },
  { codigo: 'TC-0142', tipo: 'Basura acumulada', lugar: 'Av. Primavera cuadra 10', distrito: 'Santiago de Surco', fecha: '21 nov', estado: 'En atención' },
  { codigo: 'TC-0388', tipo: 'Residuos mezclados', lugar: 'UPC Monterrico, pabellón C', distrito: 'Santiago de Surco', fecha: '19 nov', estado: 'Recibido' },
  { codigo: 'TC-0315', tipo: 'Tacho dañado', lugar: 'Av. San Luis cuadra 20', distrito: 'San Borja', fecha: '18 nov', estado: 'En atención' },
  { codigo: 'TC-0290', tipo: 'No hay tacho', lugar: 'Parque central', distrito: 'Miraflores', fecha: '15 nov', estado: 'Atendido' }
];
