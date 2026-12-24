# Invitación de boda digital

Invitación web para la boda de **Zhou & Abigail** (16 de enero de 2027, Santa Cruz, Bolivia), hecha con
React + Vite y publicada en Netlify. Se adapta a celulares, tabletas y computadoras.

Pensada para ser fácil de usar por invitados mayores: todo ocurre dentro de la invitación (fotos
y confirmación se abren en ventanas internas; «Cómo llegar» abre Google Maps). Cada invitado recibe un enlace personal con su
nombre y número de pases, y confirma ahí mismo: la respuesta se guarda en una hoja de Google que no acepta
más personas que los pases de cada invitación.

Todo el contenido se edita en **`src/config/boda.json`**, por lo que sirve como plantilla para otras bodas.

## Comandos

```bash
npm install       # instalar dependencias (la primera vez)
npm run dev       # servidor local en http://localhost:4173
npm run build     # versión final en dist/
npm run preview   # probar la versión final
```

Opciones en la dirección: `?i=K7P2Q` (enlace personal: solo el código; nombre y pases salen de la hoja), `/confirmar` (confirmación y pase QR), `/control` (panel de la entrada), `?abierta` (sin animación del sobre),
`?fuentes` (comparar fuentes de texto).

## Estructura

```
src/config/      boda.json: todos los datos y textos de la invitación
src/lib/         cálculos a partir de la configuración (fechas, invitado, enlaces)
src/components/  piezas reutilizables (sobre, carrusel, ventanas, menú…)
src/sections/    cada sección de la invitación (inicio, lugares, confirmar…)
src/pages/       páginas auxiliares (comparación de fuentes)
src/styles/      estilos globales
public/assets/   ilustraciones, texturas y la fuente Oliver Blush
public/fotos/    fotos de los novios, de los lugares y el QR de regalos
docs/            guías y la versión HTML original
```

## Documentación

- [Configuración, pruebas y publicación en Netlify](docs/configuracion.md)
- [Lista de invitados, pases y confirmaciones en Google Sheets](docs/confirmaciones-y-hoja.md)
- [Lista de invitados para importar](docs/invitados.csv) y [script de la hoja](docs/apps-script/Codigo.gs)
