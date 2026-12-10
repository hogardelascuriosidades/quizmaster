# Juego en línea — cómo activarlo

El juego en línea usa **Firebase Realtime Database** con el plan gratuito **Spark**
(no pide tarjeta: 100 conexiones a la vez, 1 GB guardado y 10 GB/mes de descarga, más que de sobra para jugar en pareja).
La app habla con la base de datos por su API REST (sin librerías). Mientras `js/online/config.js` esté vacío,
el botón «Jugar en línea» no aparece y la app funciona igual que siempre.

## Pasos (desde el iPhone, con Safari)

1. Abre https://console.firebase.google.com e inicia sesión con una cuenta de Google.
   Si algún menú no aparece, pulsa «aA» en la barra de direcciones → «Solicitar sitio web de escritorio».
2. Pulsa **Crear un proyecto** (o «Empezar con un proyecto de Firebase»), ponle de nombre `quizmaster`,
   acepta las condiciones y, cuando lo pregunte, **desactiva Google Analytics** (no hace falta). Pulsa **Crear proyecto**.
3. En el menú de la izquierda: **Compilación** (Build) → **Realtime Database** → **Crear base de datos**.
4. Ubicación: **Bélgica (europe-west1)**. Modo: **Empezar en modo bloqueado**. Pulsa **Habilitar**.
5. Abre la pestaña **Reglas**, borra lo que haya y pega esto. Después pulsa **Publicar**:

```json
{
  "rules": {
    "rooms": {
      "$code": {
        ".read": "$code.matches(/^[A-Z2-9]{5}$/)",
        ".write": "$code.matches(/^[A-Z2-9]{5}$/)"
      }
    }
  }
}
```

6. Vuelve a la pestaña **Datos**. Arriba aparece una dirección parecida a
   `https://quizmaster-xxxxx-default-rtdb.europe-west1.firebasedatabase.app`. Cópiala y envíamela.

Con esa dirección la pongo en `js/online/config.js`, publico, y aparece el botón «Jugar en línea en tiempo real» en Inicio.

## Cómo se juega

Una persona pulsa **Crear sala** y envía el enlace (o el código de 5 letras). La otra lo abre y entra.
Quien creó la sala pulsa **Empezar**: las dos ven las mismas 10 preguntas a la vez (cada una en su idioma),
se ve quién ha respondido y, al final, quién gana. Se puede pedir **revancha**.

## Para desarrollo

`node tools/fake-rtdb.mjs 8790` levanta un servidor de prueba que imita la API de Firebase;
en el navegador, `localStorage.setItem('quizmaster:db', 'http://localhost:8790')` lo activa solo en ese dispositivo.
