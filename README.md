# Flores bonitas :3

Un taller para armar ramos y mandarlos dentro de una carta. React y Vite. Las cartas y sus fotos se guardan en Netlify (Functions y Blobs) y cada una tiene un enlace corto.

    npm install
    npm run dev      # probar en tu computadora
    npm run build    # genera la carpeta dist

## Subirlo a Netlify

Importa este repositorio desde Netlify. `netlify.toml` ya trae la configuración y no hay que crear ninguna clave.
Arrastrar solo la carpeta `dist` no alcanza: así no se suben las funciones que guardan las cartas.

Para borrar una carta: en Netlify, abre el sitio, entra a Blobs, almacén `cartas`, y borra la clave que aparece al final de su enlace.

En tu computadora, `npm run dev` guarda las cartas de prueba en la carpeta `.netlify`, que no se sube.

## Dónde está cada cosa

- `src/arte/flores.js`: las 45 flores, y sus colores
- `src/arte/paisajes.js`: los paisajes del fondo
- `src/arte/ramo.js`: envoltorios, cintas y colores lisos
- `src/arte/correo.js`: estampillas y sellos de lacre
- `src/datos.js`: letras, papeles, sobres, colores de lacre y nombres de las estampillas
- `netlify/functions`: guardar y leer cartas
