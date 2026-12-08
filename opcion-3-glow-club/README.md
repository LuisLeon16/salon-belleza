# Glow Club — Landing "Estudio pop"

Landing de un salón ficticio en San Salvador con estética pop. Usa fondo mantequilla, texto azul marino, botones cereza, trazo de 2 px con sombra sólida tipo sticker, titular gigante y stickers que se pueden arrastrar.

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
- **WhatsApp:** cambia `WA_NUMBER` en `main.js`. Los enlaces con `data-wa` arman el mensaje solos. Cambia también el `href` de `.wa-float`.
- **Colores:** edita `variables.css`.
  - Todo el texto va en `--color-ink`.
  - Los botones usan `--color-cherry` con texto blanco.
  - El rosa, la menta y el celeste van solo de fondo, con texto marino encima.
- **Servicios (bento):** cada `.tile` de `#menu`. Los modificadores `--hero`, `--wide`, `--pink`, `--mint`, `--sky` e `--ink` cambian el tamaño y el color.
- **Stickers del hero:** cada `[data-sticker]` se posiciona con `--x`, `--y` y `--r` (rotación) en su `style`. Son decorativos (`aria-hidden`); la misma información aparece en el texto de la página.
- **Chat de "Cómo funciona":** edita los `<li class="msg">` (con `msg--me`, el mensaje es de la clienta).

## Interacciones
- Los stickers se arrastran con mouse o con el dedo y no salen de su zona.
- La marquesina se pausa al pasar el cursor.
- Las tarjetas de antes y después se voltean con un botón que tiene `aria-pressed`.
- Los mensajes del chat aparecen en secuencia al entrar en pantalla.
- El sello de garantía gira lentamente.
- Las preguntas frecuentes se abren con altura animada.
- Con `prefers-reduced-motion`, el giro 3D se cambia por un fundido y se detienen la marquesina, el sello y las entradas.

## Fotos (solo colócalas en `assets/img/` con estos nombres)
Si un archivo no existe, se muestra un marcador con ícono y la página sigue funcionando.

| Archivo | Dónde aparece |
|---|---|
| servicio-color.jpg | Menú · Color completo |
| servicio-corte.jpg | Menú · Corte + pila de fotos del hero |
| servicio-botox.jpg | Menú · Botox + pila de fotos del hero |
| servicio-balayage.jpg | Menú · Balayage + pila de fotos del hero |
| servicio-novia.jpg | Menú · Peinado de novia |
| servicio-brushing.jpg | Menú · Rápidos |
| glowup-1-antes.jpg … glowup-3-despues.jpg | Glow-ups (tarjetas que se voltean) |
| squad-andrea.jpg · squad-karla.jpg · squad-sofia.jpg | El squad |

Recomendado: JPG de 1200 px de ancho, vertical 4:5 para las del hero.

## Hero animado
- La palabra en cápsula alterna entre brillando, radiante y renovada (edita los `.rot`).
- La pila de polaroids pasa sola cada 3.8 s; también se avanza con la flecha roja.
- El botón “Pausar animación” detiene todo el movimiento del hero.

## Créditos de las fotos de ejemplo (Unsplash, licencia gratuita, uso comercial permitido)
Son fotos de stock de muestra; reemplázalas por trabajos reales del salón antes de publicar. Los "antes y después" son de personas distintas.

| Archivo | Foto de | Enlace |
|---|---|---|
| servicio-color.jpg | Yovanka Loria Salon | https://unsplash.com/photos/RpFQdgJ9gQw |
| servicio-corte.jpg | Lu | https://unsplash.com/photos/TcWwRcf92GY |
| servicio-botox.jpg · glowup-3-despues.jpg | masiha Olfi | https://unsplash.com/photos/CxsH6E9lqCo |
| servicio-balayage.jpg · glowup-1-despues.jpg | "Jessie Dee" Dabrowski | https://unsplash.com/photos/W6cwaL7PMSw |
| servicio-novia.jpg | Angelo Pantazis | https://unsplash.com/photos/yq2zyWLzaR0 |
| servicio-brushing.jpg | Adam Winger | https://unsplash.com/photos/FkAZqQJTbXM |
| glowup-1-antes.jpg | Rapha Wilde | https://unsplash.com/photos/WBQk7aA5HAs |
| glowup-2-antes.jpg | Lera Kogan | https://unsplash.com/photos/KBoUUqE97r8 |
| glowup-2-despues.jpg | jagadshd | https://unsplash.com/photos/1JEr_PNa5EY |
| glowup-3-antes.jpg | Tamas Pap | https://unsplash.com/photos/3pqA-K__dbQ |
| squad-andrea.jpg | Mathilde Langevin | https://unsplash.com/photos/yuahvgxIXjE |
| squad-karla.jpg | Suhyeon Choi | https://unsplash.com/photos/VfOw1B-y_rQ |
| squad-sofia.jpg | Centre for Ageing Better | https://unsplash.com/photos/IxacjtwPdGM |
