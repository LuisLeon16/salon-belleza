# Malva Studio — Landing page para salón de belleza

Plantilla de landing page para un salón de belleza con reserva por WhatsApp.
Está pensada para mujeres de 22 a 50 años, muy activas en Instagram, que deciden
por lo que ven (color, antes y después, trabajo de la estilista) y quieren saber
el precio antes de escribir.

> "Malva Studio", las estilistas, reseñas, dirección y precios son **datos ficticios de ejemplo**.

## Estructura

```
index.html              Página completa, secciones marcadas con <!-- SECCIÓN: ... -->
assets/css/variables.css  Tokens: colores, tipografía, espaciado, radios, sombras
assets/css/style.css      Todo el diseño (importa variables.css), mobile-first
assets/js/main.js         Menú, filtro de precios, comparador, WhatsApp, animaciones
assets/img/               Carpeta para tus fotos (vacía)
```

Sin dependencias ni build. Abre `index.html` en el navegador o publícalo tal cual
en GitHub Pages: todas las rutas son relativas (`assets/...`), así que funciona en un subdirectorio.

## Personalización rápida

### 1. Número de WhatsApp
- En `assets/js/main.js` cambia `WA_NUMBER = '503XXXXXXXX'` (código de país + número, sin `+` ni espacios).
- En `index.html` busca `503XXXXXXXX` y reemplázalo. Así los enlaces también funcionan sin JavaScript
  y el botón flotante queda correcto.
- El mensaje de cada botón está en su atributo `data-wa="..."`. Escríbelo en texto normal y el script lo codifica.

### 2. Colores y tipografía
Edita **solo** `assets/css/variables.css`:
- `--color-primary`: malva, para botones y énfasis
- `--color-secondary`: rosa empolvado, para superficies suaves
- `--color-accent`: cobre, para numeración y detalles
- `--color-bg`, `--color-ink`: fondo y texto
- `--tone-*`: la "carta de color" que se usa en los marcadores de fotos

Si cambias colores, verifica el contraste (mínimo 4.5:1 para texto) con
https://webaim.org/resources/contrastchecker/

Para otras fuentes, cambia `--font-display` y `--font-body` y el `<link>` de Google Fonts en `index.html`.

### 3. Precios y servicios
La sección `<!-- SECCIÓN: Precios — Cotizador "Arma tu cita" -->` es un cotizador interactivo.
Cada servicio es un `<label class="svc">` con un checkbox:

```html
<input type="checkbox" name="svc" value="color" data-name="Color completo"
       data-prices="25,32,40" data-mins="120" data-group="color">
```

- `data-prices`: precio para cabello corto, medio y largo. Si no varía, repite el valor (`12,12,12`)
  y quita el `<small>según largo</small>` de la tarjeta.
- `data-mins`: duración en minutos; se suma en el ticket.
- `data-category` (en el `<label>`): `corte`, `color`, `tratamiento` o `novia`; es lo que usan los filtros.
- `data-group="color"`: marca los servicios que activan el combo.
- El combo (color + botox capilar, −$10) se configura en `COMBO`, al inicio de `main.js`.
- Los chips de precio del hero llevan `data-preselect="valor"`: al tocarlos, el servicio queda marcado en el cotizador.

El ticket arma el mensaje de WhatsApp con los servicios, el largo, el combo, el total y el tiempo.

### 4. Reemplazar marcadores por fotos reales
Las fotos son bloques `.ph` con degradados. Para usar una imagen:

```html
<!-- Antes -->
<div class="mirror ph ph--cobre" role="img" aria-label="..."> ... </div>

<!-- Después -->
<img class="mirror" src="assets/img/hero.jpg" alt="Clienta con balayage cobre luminoso" width="800" height="1000" style="object-fit:cover">
```

Para el comparador antes y después, coloca un `<img>` dentro de cada `.compare__layer`
con `style="width:100%;height:100%;object-fit:cover"`. Ambas fotos deben tener el mismo encuadre.
Los textos y precios de cada caso están en el objeto `CASES` de `main.js`.

Recomendación: fotos en `.webp`, de 1200 px de ancho como máximo y menos de 200 KB.

### 5. Mapa
Sustituye el `<div class="map">` por el `<iframe>` de Google Maps (Compartir → Insertar mapa),
con `title="Ubicación de Malva Studio"` y `loading="lazy"`.

### 6. Reutilizar para otro negocio
Cada bloque está marcado con `<!-- SECCIÓN: nombre -->`. Copia, elimina o reordena secciones completas.
Las clases (`.section`, `.section-head`, `.btn`, `.reveal`) son genéricas.

## Accesibilidad incluida
- Enlace "Saltar al contenido", foco visible en todos los controles y jerarquía h1 → h2 → h3
- `aria-label` en botones de solo ícono (menú, WhatsApp flotante, redes)
- Comparador controlado con un `input range` nativo, que funciona con teclado (flechas)
- FAQs con `<details>` nativo
- Animaciones desactivadas con `prefers-reduced-motion`
- Si no hay JavaScript, el contenido se ve completo y los enlaces de WhatsApp funcionan

## Animaciones e interacciones
Todas respetan `prefers-reduced-motion`: con esa preferencia activa, la página queda estática.
Las animaciones continuas solo corren mientras su sección está en pantalla.

| Sección | Qué hace | Dónde se ajusta |
|---|---|---|
| Encabezado | Barra de progreso de lectura | `.scroll-progress` en `style.css` |
| Hero | Entrada del título, trazo de pincel, contadores, probador de tono, parallax | `main.js` → sección 4 |
| Antes y después | La barra se desliza sola una vez como pista; transición al cambiar de caso | `main.js` → `playHint`, `CASES` |
| Estilistas / Portafolio | Fotos que se revelan; tarjeta "Ver más trabajos" que lleva a Instagram | `href` de `.more-card` en el HTML |
| Pasos / Garantía | Números que aparecen con rebote; el escudo se dibuja solo | `style.css` → sección 20 |
| Testimonios | Estrellas que se encienden una por una; calificación que cuenta | `data-count` en el HTML |
| Promo | Tonos que flotan suavemente; código copiable con un toque | `data-copy` en el HTML |
| Preguntas | Abren y cierran con altura animada | `main.js` → sección 12 |
| Visítanos | Estado "Abierto ahora / Cerrado" en vivo; el pin cae al mapa | `main.js` → `HOURS`, `TIMEZONE` |

Si cambias el horario, actualízalo en dos lugares: el texto en `index.html` y el objeto `HOURS` en `main.js`.


## Fotos de stock (temporales)
Las fotos son de [Unsplash](https://unsplash.com) (licencia gratuita, sin atribución obligatoria; se acredita por cortesía). Ya están recortadas a la proporción de cada espacio. **Sustitúyelas por fotos reales del negocio** con el mismo nombre de archivo y proporción. Si falta un archivo, la página vuelve a mostrar el marcador de color.

| Archivo | Proporción | Foto | Autor |
|---|---|---|---|
| `assets/img/hero-espejo.jpg` | 4:5 | https://unsplash.com/photos/CIrRI0ujiRo | Lera Kogan |
| `assets/img/caso-balayage-antes.jpg` | 1:1 | https://unsplash.com/photos/WBQk7aA5HAs | Rapha Wilde |
| `assets/img/caso-balayage-despues.jpg` | 1:1 | https://unsplash.com/photos/W6cwaL7PMSw | "Jessie Dee" Dabrowski |
| `assets/img/caso-cobre-antes.jpg` | 1:1 | https://unsplash.com/photos/KBoUUqE97r8 | Lera Kogan |
| `assets/img/caso-cobre-despues.jpg` | 1:1 | https://unsplash.com/photos/1JEr_PNa5EY | jagadshd |
| `assets/img/caso-botox-antes.jpg` | 1:1 | https://unsplash.com/photos/3pqA-K__dbQ | Tamas Pap |
| `assets/img/caso-botox-despues.jpg` | 1:1 | https://unsplash.com/photos/CxsH6E9lqCo | masiha Olfi |
| `assets/img/estilista-andrea.jpg` | 3:4 | https://unsplash.com/photos/FMOzVayHzDE | ola szkolda |
| `assets/img/estilista-karla.jpg` | 3:4 | https://unsplash.com/photos/n5aE6hOY6do | Oladimeji Odunsi |
| `assets/img/estilista-sofia.jpg` | 3:4 | https://unsplash.com/photos/IxacjtwPdGM | Centre for Ageing Better |
| `assets/img/trabajo-balayage-miel.jpg` | 3:5 | https://unsplash.com/photos/W6cwaL7PMSw | "Jessie Dee" Dabrowski |
| `assets/img/trabajo-cobre.jpg` | 4:5 | https://unsplash.com/photos/p5MaMz7rxYU | lucas mendes |
| `assets/img/trabajo-novia.jpg` | 4:5 | https://unsplash.com/photos/yMOnT7VUowA | Guillaume DHALLUIN |
| `assets/img/trabajo-botox.jpg` | 4:5 | https://unsplash.com/photos/TcWwRcf92GY | Lu |
| `assets/img/trabajo-rubio-perla.jpg` | 4:5 | https://unsplash.com/photos/et_78QkMMQs | Rafaella Mendes Diniz |
| `assets/img/trabajo-capas-flequillo.jpg` | 4:5 | https://unsplash.com/photos/yuahvgxIXjE | Mathilde Langevin |
