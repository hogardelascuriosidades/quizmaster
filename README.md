# QuizMaster

Juego de preguntas y respuestas de cultura general, hecho como aplicación web progresiva (PWA) para jugar en el iPhone desde Safari, también sin conexión.

- 9 categorías: Geografía, Deportes, Cine y televisión, Ciencia, Historia, Música, Matemáticas y lógica, Cultura general, y Lectura y libros.
- 8 modos de juego: Clásico, Contrarreloj, Supervivencia, Desafío diario, Experto, Maratón, Por categorías y Aleatorio.
- 1.450 preguntas originales con explicación (140 con imagen: banderas, mapas, relojes, elementos, planetas, notas musicales y campos de juego), en tres dificultades y en español, catalán e inglés.
- Accesibilidad: modo claro, oscuro o automático, tres tamaños de letra y modo sin reloj para jugar con calma.
- Progresión: XP, niveles, monedas virtuales, 28 logros, medallas por categoría, rachas diarias, récords y clasificación local.
- Personalización: avatares, marcos, temas de color e insignias que se desbloquean jugando.
- Sin anuncios, sin compras, sin servidores: el progreso se guarda solo en el dispositivo.

## Cómo instalarla en el iPhone

1. Abre la dirección de la app en Safari.
2. Pulsa el botón Compartir.
3. Elige «Añadir a pantalla de inicio».

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `index.html`, `manifest.webmanifest`, `sw.js` | Página principal, datos de instalación y modo sin conexión |
| `css/` | Estilos: `tokens.css` (colores y tipografía), componentes y pantallas |
| `js/engine/` | Motor del juego: preguntas, temporizador y puntuación |
| `js/modes/` | Definición de los 8 modos de juego |
| `js/progression/` | XP, niveles, recompensas, logros y estadísticas |
| `js/screens/` | Las 12 pantallas |
| `js/ui/` | Iconos, avatares y piezas de interfaz compartidas |
| `i18n/` | Textos de la interfaz por idioma (`es.json`) |
| `data/questions/<idioma>/` | Banco de preguntas, un archivo por categoría |
| `tests/` | Pruebas automáticas |
| `docs/PROGRESO.md` | Registro de fases, pendientes y problemas |

## Añadir preguntas

Cada archivo de `data/questions/es/` contiene una lista `questions`. Cada pregunta tiene:

```json
{
  "id": "geo-051",
  "category": "geography",
  "difficulty": "easy",
  "lang": "es",
  "question": "Texto de la pregunta",
  "answers": ["Respuesta 1", "Respuesta 2", "Respuesta 3", "Respuesta 4"],
  "correct": 0,
  "explanation": "Explicación que se muestra después de responder."
}
```

`correct` es la posición de la respuesta correcta (0 a 3). La app baraja las respuestas en cada partida.

## Añadir un idioma

1. Copia `i18n/es.json` como `i18n/ca.json` (o `en.json`) y traduce los textos.
2. Crea `data/questions/ca/` con los mismos archivos. Las preguntas sin traducir se muestran en español.
3. Marca el idioma como disponible en `js/i18n.js` (`ready: true`) y añade los archivos nuevos a `sw.js`.

## Pruebas

`npm test` comprueba el banco de preguntas, el motor de juego, los modos, la progresión, las traducciones y la lista de archivos para el modo sin conexión. GitHub ejecuta estas pruebas automáticamente en cada cambio.

## Publicar una versión nueva

Al cambiar cualquier archivo de la app, sube el número de `VERSION` en `sw.js` para que los iPhone descarguen la versión nueva.

## Licencias

Fuentes Sora y Manrope con licencia SIL Open Font License (`assets/fonts/LICENSE-OFL.txt`).
