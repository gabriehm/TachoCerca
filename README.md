# Tacho Cerca · Landing page

Landing page responsive de Tacho Cerca (1ASI0784 HCI for UX Design, UPC 2026-20).
HTML, CSS y JavaScript sin librerías.

## Estructura

```
index.html        página con 7 apartados (Inicio, Puntos, Guía, Avisar, Comunidad, Acopio, Contacto)
css/estilos.css   estilos y adaptación a tablet y celular
js/datos.js       distritos, puntos y avisos
js/app.js         interacciones
imagenes/         prototipo, mapa y foto del equipo (las fotos de la guía se cargan desde Wikimedia Commons)
iconos/           logotipo
```

## Probar y publicar

- **En tu computadora:** abre `index.html` con Live Server de VS Code.
- **Netlify:** arrastra la carpeta a https://app.netlify.com/drop, o conecta el repositorio sin comando de build y con `.` como carpeta de publicación.
- **GitHub Pages:** sube los archivos a la raíz del repositorio y activa Pages en Settings → Pages.

## 30 HU implementadas

| HU | Qué se puede probar | Sección |
|---|---|---|
| HU01 | Puntos ordenados del más cercano al más lejano, con distancia y residuos | Puntos |
| HU02 | Escribir un distrito («Surco») o uno sin puntos («Los Olivos») | Puntos |
| HU03 | Filtros por residuo, varios a la vez, y «Limpiar filtros» | Puntos |
| HU04 | «Ver punto» abre el detalle; Esc lo cierra y devuelve el foco | Puntos |
| HU05 | Estado Disponible, Lleno o Fuera de servicio con ícono y texto | Puntos |
| HU06 | «Cómo llegar» abre la ruta a pie en Google Maps | Detalle del punto |
| HU08 | «¿Falta un punto? Sugiérelo» con validación de dirección | Puntos |
| HU09 | Filtro «Campus» por universidad | Puntos |
| HU10 | Cambiar entre Mapa y Lista sin perder los filtros | Puntos |
| HU12 | Los 7 colores de la NTP 900.058:2019 con nombre e ícono | Guía |
| HU13 | Pasos 1 y 2: cómo preparar, obligatorio o recomendado | Guía |
| HU14 | «Ejemplos» despliega cada categoría (aria-expanded) | Guía |
| HU15 | Paso 4: lo que no se recicla va al tacho negro | Guía |
| HU16 | Paso 5: pilas aparte y botón a los puntos que las reciben | Guía |
| HU17 | «Compartir guía» copia el enlace o lo muestra para copiarlo | Guía |
| HU19 | Aviso en 3 pasos; sin tipo no se envía; muestra un código | Avisar |
| HU20 | Basura acumulada con distrito y foto JPG/PNG de máx. 5 MB | Avisar |
| HU21 | Aviso rápido en un toque y aviso de duplicado | Detalle del punto |
| HU22 | Seguir un aviso con su código (TC-0142, TC-0427) | Comunidad |
| HU23 | Avisos de la zona filtrados por distrito y estado | Comunidad |
| HU26 | «Residuos mezclados» pide qué residuo estaba mal | Avisar |
| HU27 | Aviso sin cuenta ni datos obligatorios; al enviar se indica que no hay historial | Avisar |
| HU28 | Contadores de avisos con fecha de corte | Inicio |
| HU29 | Centros de acopio filtrados por material y distrito | Acopio |
| HU30 | «Solicitar recojo» a un reciclador formalizado | Acopio |
| HU31 | «Registrar mi punto» con celular de 9 dígitos | Acopio |
| HU45 | Propuesta de valor y botón «Encontrar un tacho» | Inicio |
| HU46 | Tres pasos con ícono y enlace a su sección | Cómo funciona |
| HU47 | 6 preguntas en acordeón, una abierta a la vez | Contacto |
| HU48 | Formulario de contacto con validación | Contacto |

## Créditos

- Imágenes: prototipo de Figma y fotos del equipo Circula.
- Fotos de la guía (Wikimedia Commons): Ariel Palmon (CC BY-SA 3.0), Norsk Resirk (dominio público), Cezary p (CC BY-SA 3.0), autor anónimo (CC0), Mauro Cateb (CC BY-SA 3.0) y saerdnaer (CC BY 4.0).
- Video: https://youtu.be/zfHOF023exk
- Datos: MINAM (2018, 2025) y NTP 900.058:2019.
- Fuentes: Oswald, Inter y JetBrains Mono (Google Fonts, licencia SIL OFL).

## Revisión TB2
Se incorporaron HU07, HU11, HU24 y HU25 para un conjunto core propuesto de 30 HU (las HU45–48 se conservan como soporte). Los puntos y avisos son datos de demostración, no verificaciones del mundo real. Las distancias GPS son en línea recta; el mapa sigue siendo esquemático. Los estados, favoritos y avisos persisten localmente cuando el navegador permite localStorage. Confirmaciones: una por navegador, no por identidad autenticada. La foto se valida pero no se sube ni conserva; no usar datos personales reales. Formularios sin backend, no se envían a terceros. GitHub Pages debe publicarse desde la cuenta del equipo y verificarse allí.
