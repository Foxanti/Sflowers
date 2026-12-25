# Carta en flor

Un taller para armar ramos y mandarlos dentro de una carta. React y Vite, sin servidor ni base de datos: el ramo y la carta viajan dentro del enlace.

    npm install
    npm run dev      # probar en tu computadora
    npm run build    # genera la carpeta dist

## Subirlo a Netlify

- Desde GitHub: importa el repositorio en Netlify. `netlify.toml` ya trae la configuración.
- A mano: arrastra la carpeta `dist` a https://app.netlify.com/drop

## Dónde está cada cosa

- `src/arte/flores.js`: las 45 flores, y sus colores
- `src/arte/paisajes.js`: los paisajes del fondo
- `src/arte/ramo.js`: envoltorios, cintas y colores lisos
- `src/arte/correo.js`: estampillas y sellos de lacre
- `src/datos.js`: letras, papeles, sobres, colores de lacre y nombres de las estampillas
