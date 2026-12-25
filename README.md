# Carta en flor

Un taller para armar ramos y mandarlos dentro de una carta. React y Vite, sin servidor ni base de datos: el ramo y la carta viajan dentro del enlace.

    npm install
    npm run dev      # probar en tu computadora
    npm run build    # genera la carpeta dist

## Subirlo a Netlify

- Desde GitHub: importa el repositorio en Netlify. `netlify.toml` ya trae la configuración.
- A mano: arrastra la carpeta `dist` a https://app.netlify.com/drop

## Que la página abra directo en tu carta

1. En el taller, paso Enviar, descarga `regalo.json`.
2. Ponlo en `public/` (o en `dist/`, si la subes a mano) en lugar del que ya está.
3. Vuelve a publicar. Para entrar al taller usa `tu-direccion/?taller`.

Si el repositorio es público, cualquiera puede leer la carta guardada en `regalo.json`.

## Dónde está cada cosa

- `src/arte/flores.js`: las 45 flores, sus colores y lo que dice cada una (la frase está en `di: '...'`)
- `src/arte/paisajes.js`: los paisajes del fondo
- `src/arte/ramo.js`: envoltorios, cintas y colores lisos
- `src/datos.js`: letras, papeles, sobres e ideas para la carta
