# Casa Ámbar — Landing "Ritual nocturno"

Landing oscura y cálida para un salón ficticio en San Salvador. Está pensada como un lugar para descansar: carta de rituales con tiempo y precio, la cita minuto a minuto, antes y después, y una única voz de testimonio a la vez.

## Estructura
```
index.html
assets/css/variables.css   ← solo tokens
assets/css/style.css       ← estilos (importa variables.css)
assets/js/main.js          ← interacciones
assets/img/
```
Todas las rutas son relativas (sirve en GitHub Pages en una subcarpeta).

## Personalizar
- **WhatsApp:** `WA_NUMBER` en `main.js`; los enlaces con `data-wa` arman el mensaje. Cambia también el `href` de `.wa-float`.
- **Horario:** el objeto `HOURS` en `main.js` (estado "Abierto ahora" y día resaltado) y la lista `[data-hours]` del HTML. Zona horaria: `TIMEZONE`.
- **Testimonios:** el arreglo `VOICES` en `main.js`.
- **Servicios:** cada `.dish` de `#carta` (nombre, precio, descripción, duración y `data-wa`).
- **Colores:** `variables.css`. El terracota es solo decorativo; el texto pequeño usa marfil o ámbar.

## Interacciones
- El saludo del hero cambia según la hora (días / tardes / noches).
- Un halo de luz sigue al puntero lentamente (solo con ratón).
- El círculo "respira" en ciclos de 8 s.
- La línea de tiempo se ilumina con el scroll.
- Botones de antes/después con `aria-pressed`.
- Los testimonios no avanzan solos.
- Con `prefers-reduced-motion` todo queda estático.

## Fotos (solo colócalas en `assets/img/` con estos nombres)
Si un archivo no existe, queda un marcador cálido (luz de lámpara sobre madera) con su descripción.

| Archivo | Dónde aparece |
|---|---|
| casa-hero.jpg | Círculo que respira (hero) |
| carta-cabello.jpg · carta-color.jpg · carta-ocasiones.jpg | Franja de cada categoría de la carta |
| casa-lavado.jpg · casa-te.jpg · casa-sillon.jpg · casa-productos.jpg · casa-tarde.jpg | Galería “La casa” |
| resultado-1-antes.jpg · resultado-1-despues.jpg (y 2, 3) | Antes y después |
| estilista-andrea.jpg · estilista-karla.jpg · estilista-sofia.jpg | Las manos de la casa |
| casa-entrada.jpg | Visítanos |

Para mantener la esencia: fotos con luz cálida y baja, tonos madera y ámbar, sin flash.

## Créditos de las fotos de ejemplo (Unsplash, licencia gratuita, uso comercial permitido)
Son fotos de stock de muestra; reemplázalas por fotos reales del salón antes de publicar. Los "antes y después" son de personas distintas. Todas llevan un velo cálido por CSS (`filter` en `.ph img`) para que combinen entre sí.

| Archivo | Foto de | Enlace |
|---|---|---|
| casa-hero.jpg | Rafaella Mendes Diniz | https://unsplash.com/photos/et_78QkMMQs |
| carta-cabello.jpg | Lindsay Cash | https://unsplash.com/photos/Md_DhaFsnCQ |
| carta-color.jpg | Ionela Mat | https://unsplash.com/photos/VJ1GXgakFOs |
| carta-ocasiones.jpg | Guillaume DHALLUIN | https://unsplash.com/photos/yMOnT7VUowA |
| casa-lavado.jpg | QUENTIN Mahe | https://unsplash.com/photos/mAW3jUP6G6E |
| casa-te.jpg | Jocelyn Morales | https://unsplash.com/photos/JJeb7OHQ7a8 |
| casa-sillon.jpg | T (@tanyabarrow) | https://unsplash.com/photos/fa0DqQ91dWU |
| casa-productos.jpg | Ela De Pure | https://unsplash.com/photos/QRB6tNHG36U |
| casa-tarde.jpg | Zach Reiner | https://unsplash.com/photos/2vKgG0pSKkM |
| casa-entrada.jpg | Xie Yujie Nick | https://unsplash.com/photos/lqpVCQjjsAU |
| resultado-1-antes.jpg | Rapha Wilde | https://unsplash.com/photos/WBQk7aA5HAs |
| resultado-1-despues.jpg | "Jessie Dee" Dabrowski | https://unsplash.com/photos/W6cwaL7PMSw |
| resultado-2-antes.jpg | Lera Kogan | https://unsplash.com/photos/KBoUUqE97r8 |
| resultado-2-despues.jpg | jagadshd | https://unsplash.com/photos/1JEr_PNa5EY |
| resultado-3-antes.jpg | Tamas Pap | https://unsplash.com/photos/3pqA-K__dbQ |
| resultado-3-despues.jpg | masiha Olfi | https://unsplash.com/photos/CxsH6E9lqCo |
| estilista-andrea.jpg | Mathilde Langevin | https://unsplash.com/photos/yuahvgxIXjE |
| estilista-karla.jpg | Suhyeon Choi | https://unsplash.com/photos/VfOw1B-y_rQ |
| estilista-sofia.jpg | Centre for Ageing Better | https://unsplash.com/photos/IxacjtwPdGM |
