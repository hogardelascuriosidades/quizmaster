# Registro de progreso

Última actualización: 10 de diciembre de 2026.

## Fases

| Fase | Estado | Notas |
| --- | --- | --- |
| 1. Arquitectura y GitHub | Completada | Repositorio público `quizmaster`, app de Claude instalada |
| 2. Diseño y estructura visual | Completada | Tema oscuro violeta y dorado, fuentes Sora y Manrope incluidas, 12 pantallas |
| 3. Motor de preguntas | Completada | Selección sin repeticiones recientes, respuestas barajadas, temporizador, puntuación por acierto, rapidez y racha |
| 4. Banco de preguntas | Completada | 400 preguntas (50 por categoría: 17 fáciles, 18 medias, 15 difíciles), todas con explicación |
| 5. Modos de juego | Completada | Los 8 modos funcionan de principio a fin |
| 6. Progresión y recompensas | Completada | XP, niveles, monedas, 28 logros, medallas, rachas, protección contra abusos |
| 7. Perfil y estadísticas | Completada | Perfil, estadísticas por categoría y modo, clasificación local, personalización, ajustes |
| 8. PWA, publicación y pruebas | En curso | Offline e instalación listos y probados; falta activar GitHub Pages y probar en un iPhone real |

## Pruebas realizadas

- 44 pruebas automáticas (`npm test`): banco de preguntas, motor, los 8 modos, temporizador, vidas, contrarreloj, desafío diario, recompensas, rachas, logros, guardado, traducciones y lista de archivos offline.
- Recorrido completo en Chrome simulando un iPhone (393 × 852): bienvenida, partida clásica con tiempo agotado, partida perfecta, supervivencia, contrarreloj, salir de una partida, desafío diario, categorías con dificultad, todas las pantallas, ajustes, personalización, recarga con progreso guardado y funcionamiento sin conexión. Sin errores.

## Pendiente

- Activar GitHub Pages (requiere aprobación).
- Probar en el iPhone de Joan: instalación desde Safari, sonido y modo sin conexión.
- Traducciones al catalán y al inglés (la estructura ya está preparada).

## Problemas encontrados

- Ninguno abierto.

## Reglas de recompensas

- XP y monedas solo por respuestas correctas (fácil 10 XP / 3 monedas, media 15 / 4, difícil 20 / 5).
- Bonificación por terminar con al menos la mitad de aciertos: +20 XP y +10 monedas. Partida perfecta: +25 monedas.
- Experto multiplica puntos y recompensas por 1,5.
- Desafío diario: +100 XP y +150 monedas una sola vez al día.
- A partir de 20 partidas en un día las recompensas bajan a la mitad, y a partir de 40, a una quinta parte.
- Las partidas abandonadas no dan recompensas.

## Versión 1.1 — más entretenida

- Preguntas con imagen: 25 banderas dibujadas en SVG (sin derechos de terceros) en Geografía.
- Aspecto: tarjetas de pregunta con color de categoría, cuenta atrás 3-2-1, confeti en buenos resultados, animaciones.
- Comodines (50/50, +10 s, saltar) que se compran con monedas en Personalización; el desafío diario regala uno.
- Duelo en el mismo móvil por turnos (no cuenta para estadísticas).
- Reto por enlace: mismas preguntas para el rival gracias a una semilla en el enlace; comparación de resultados.
- `tools/update-sw.py` regenera la lista de archivos sin conexión de `sw.js`.

## Versión 1.2 — catalán

- Interfaz completa en catalán (`i18n/ca.json`) y las 425 preguntas traducidas (`data/questions/ca/`).
- Selector Español/Català en la pantalla de bienvenida y en Ajustes; si el iPhone está en catalán, la app empieza en catalán.
- Los retos por enlace funcionan entre idiomas: las preguntas son las mismas.
- Prueba `tests/catalan.test.mjs`: mismas claves y marcadores que el español y misma respuesta correcta en cada pregunta.
- Arreglado el tamaño de los avatares en la pantalla de bienvenida.

## Versión 1.3 — sonidos y eventos semanales

- Sonidos nuevos (síntesis Web Audio, sin archivos): acierto, fallo, racha, «¡Ya!», comodín, monedas, logro y subida de nivel. Vibración donde el navegador la permite (no en iPhone).
- Evento semanal: cada lunes una categoría protagonista con tres objetivos (partidas, aciertos, racha) que dan monedas; completarlos desbloquea un marco exclusivo de esa categoría.

## Versión 1.4 — más preguntas con imagen

- 28 siluetas de países (Geografía), generadas desde Natural Earth (dominio público) con `tools/silhouettes.py`.
- 17 figuras de lógica (relojes, fracciones, contar triángulos y cuadrados, series, dados, pirámide y cuadrado mágico) dibujadas con `tools/logic-figures.py`.
- Desde ahora los JSON de `data/questions` son la fuente: las preguntas nuevas se añaden en español y catalán a la vez con `tools/append-questions.py`.
- Banco: 470 preguntas.

## Versión 1.5 — 785 preguntas

- 315 preguntas nuevas en español y catalán repartidas por las ocho categorías (Geografía 142, Matemáticas 100, Ciencia 92, Historia 91, Deportes 91, Música 90, Cultura general 90, Cine 89).

## Versión 1.6 — inglés

- Interfaz completa en inglés (`i18n/en.json`) y las 785 preguntas traducidas (`data/questions/en`), con los mismos ids, orden y respuesta correcta.
- Selector Español/Català/English; si el iPhone está en inglés, la app empieza en inglés.
- Prueba `tests/english.test.mjs`: mismas claves que el español y misma respuesta en cada pregunta.

## Versión 1.7 — modo historia, misiones, repaso, estadísticas y copia de seguridad

- Modo historia: 8 mundos (uno por categoría) con 4 niveles y un jefe cada uno. Niveles de 6 preguntas (4 aciertos para pasar, hasta 3 estrellas); el jefe tiene 8 preguntas difíciles, 12 s y 3 vidas. Vencer al jefe abre el mundo siguiente. Monedas la primera vez que se supera cada nivel.
- Repaso de fallos: las preguntas falladas se guardan (máx. 60) y salen de la lista al acertarlas.
- Misiones diarias: tres al día (iguales para todos en esa fecha), con monedas y XP; completar las tres da un comodín.
- Estadísticas con gráficos en el perfil: aciertos por día (14 días), puntuación de las últimas partidas y categorías ordenadas con la mejor y la peor marcadas.
- Copia de seguridad: código de texto (comprimido) con todo el progreso, para compartir o pegar en otro móvil. No se sube a ningún sitio.
- Mejoras visuales: luces de fondo animadas, brillo en los botones, entradas escalonadas y puntuación final que cuenta hacia arriba.
- Pruebas nuevas en `tests/v17.test.mjs`.

## Versión 1.8 — juego en línea preparado

- Modo en línea en tiempo real (salas con código y enlace, mismas preguntas a la vez, se ve quién ha respondido, revancha). Usa Firebase Realtime Database (plan gratuito, sin tarjeta) por REST, sin librerías.
- Oculto hasta que se configure la dirección de la base de datos en `js/online/config.js`. Pasos en `docs/ONLINE.md`.
- Arreglado el tamaño de los avatares en las tarjetas de enfrentamiento.

## Versión 1.9 — muchas más preguntas y categoría «Lectura y libros»

- Nueva categoría «Lectura y libros» (catalán: «Lectura i llibres»; inglés: «Reading & books»): 145 preguntas sobre sagas, autores, personajes, primeras frases, cómics, librerías y cultura lectora. Icono de libro, color propio, mundo 9 del modo historia, medallas, estadísticas y marco del evento semanal.
- +418 preguntas en las otras 8 categorías. Total: 1.348 preguntas en cada idioma (antes 785).
- Antes de añadirlas se comprobó que no repiten preguntas existentes de ninguna categoría.
- `tools/add-questions3.py` acepta `--prefix` (categoría nueva) y `--also` (buscar duplicados en otras categorías).
- La última tarjeta de la pantalla de categorías ocupa todo el ancho cuando queda sola.

## Versión 1.10 — accesibilidad, tutorial, compartir y más imágenes

- Revisión de calidad de las 1.348 preguntas: se corrigieron 6 (pistas en el enunciado o datos dudosos). Herramienta nueva `tools/replace-questions3.py`.
- Ajustes › Apariencia y accesibilidad: modo oscuro, claro o automático (sigue al iPhone), letra normal, grande o muy grande, y «modo sin reloj» (sin tiempo límite; no da bonus de rapidez; Contrarreloj, Duelo, Desafío y En línea siguen con reloj).
- Tutorial de bienvenida de 5 pasos la primera vez; se puede volver a ver desde Ajustes.
- Compartir resultados y logros como imagen (tarjeta de 1080 × 1350 con avatar, puntuación y enlace al juego). En el iPhone abre el menú Compartir; si no se puede, muestra la imagen para guardarla.
- Sin conexión y velocidad: la app abre al instante desde la caché, busca actualizaciones en segundo plano y avisa con «Hay una versión nueva · Actualizar» (nunca en mitad de una partida).
- +70 preguntas con imagen (de 70 a 140): 24 banderas y 16 siluetas de países nuevas, 7 de lógica (relojes, dados, series, fracciones), 8 casillas de la tabla periódica y 3 planetas, 7 de música (figuras y teclado) y 5 campos de deporte. Generadas con `tools/new-questions/v110_svgs.py`, `tools/silhouettes.py --extra` y `tools/add-image-questions.py`.
- +32 preguntas de texto nuevas tras descartar las que repetían temas ya incluidos. Total: 1.450 preguntas en cada idioma.

## Versión 1.10.1 — juego en línea activado

- `js/online/config.js` apunta a la base de datos de Firebase del proyecto (plan gratuito Spark, región europe-west1). El botón «Jugar en línea» aparece en Inicio.

## Versión 1.11 — lista para presentar

- Icono nuevo: una «Q» blanca con un rayo dorado como cola, sobre degradado violeta (`assets/icons/icon.svg` y PNG de 32, 180, 192 y 512 px, más versión «maskable»). El logo de la app y de las imágenes compartidas usa el mismo diseño.
- Pantalla de carga al abrir la app instalada en el iPhone (`assets/splash/`, 8 tamaños de iPhone).
- Vista previa al compartir el enlace (WhatsApp, Telegram, iMessage): imagen `assets/og-image.jpg` de 1200 × 630 y textos Open Graph.
- Pantalla «Acerca de» (Ajustes › Acerca de): creado por Joan, versión, número de preguntas, categorías e idiomas, botón para compartir la app y créditos.
- Animaciones: chispas al acertar, la puntuación da un pequeño salto y la racha «salta» cada 3 aciertos.
- Juego en línea más robusto: se reconecta solo si se pierde la conexión (con aviso «Reconectando…»), vuelve a la misma pregunta si se recarga la página, el asiento queda libre si el invitado sale de la sala antes de empezar, las salas de más de 12 horas se borran al intentar entrar y al crear una sala se borra la anterior del mismo móvil.
- Repaso de errores: se jugaron los 10 modos en los 3 idiomas y se revisaron todas las pantallas. Corregido: iconos enormes en las pantallas En línea, Duelo, Reto y Copia de seguridad, y el texto de bienvenida (decía «ocho categorías»).
