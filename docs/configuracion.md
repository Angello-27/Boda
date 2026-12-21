# Configuración de la invitación

Todo el contenido de la invitación sale de un solo archivo: **`src/config/boda.json`**.
Para cambiar textos, fechas, lugares o fotos no hace falta tocar código.

> Es un archivo JSON: respeta las comillas dobles `"`, las comas entre elementos y no dejes una coma después del último.
> Si algo falla al compilar, casi siempre es una coma de más o de menos.

---

## Campos

### Novios y fecha

| Campo | Qué es | Ejemplo |
|-------|--------|---------|
| `novios.el`, `novios.ella` | Nombres que se muestran en grande | `"Zhou"`, `"Abigail"` |
| `novios.apellidoEl`, `novios.apellidoElla` | Apellidos (aparecen en el texto formal) | `"Qun Min"` |
| `fecha` | Fecha y hora de inicio, formato `AAAA-MM-DDTHH:MM` | `"2027-01-17T16:00"` |
| `zonaHoraria` | Diferencia con UTC del lugar de la boda (Bolivia: `-04:00`) | `"-04:00"` |
| `duracionHoras` | Duración del evento para «Agregar al calendario» | `9` |

La cuenta regresiva, el día de la semana y el mes en español se calculan solos a partir de `fecha`.

### Tema

| Campo | Qué es |
|-------|--------|
| `tema.nombre` | Nombre del tema visual (`"ciruelo"`). |
| `tema.fuenteTexto` | Fuente de los párrafos: `"cormorant"` (Cormorant Garamond), `"ebgaramond"` (EB Garamond) o `"lora"` (Lora). Los títulos siempre usan Oliver Blush. Para comparar las tres, abre la invitación con `?fuentes` al final (p. ej. `http://localhost:4173/?fuentes`). |
| `tema.caracterSello` | Carácter chino del sello de lacre del sobre. `"囍"` (doble felicidad) es el tradicional de bodas. Déjalo vacío `""` para no mostrar ninguno. |

### Secciones

`secciones` es la lista de bloques de la invitación, **en el orden en que aparecen**. Para ocultar uno, bórralo de la lista; para reordenar, cambia su posición.

Valores posibles: `inicio`, `nosotros`, `historia`, `fecha`, `lugares`, `itinerario`, `vestimenta`, `regalos`, `fotos`, `confirmar`, `cierre`.

```json
"secciones": ["inicio", "fecha", "lugares", "confirmar", "cierre"]
```

La sección `regalos` además se oculta si `regalos.mostrar` es `false`.

### Eventos (lugares)

`eventos` es una lista; normalmente ceremonia y recepción. Cada uno tiene:

| Campo | Qué es |
|-------|--------|
| `id` | Identificador interno (`"ceremonia"`, `"recepcion"`). |
| `titulo`, `hora` | Lo que se muestra: «Ceremonia religiosa», «4:00 p.m.». |
| `icono` | Ícono de la tarjeta (`"iglesia"`, `"copas"`). |
| `nombre`, `direccion`, `ciudad` | Nombre del lugar y dirección. |
| `mapsUrl` | Enlace de Google Maps (en Maps: **Compartir → Copiar enlace**). |
| `lat`, `lng` | Coordenadas para el mapa interactivo y los botones «Cómo llegar» y Waze. |
| `fotos` | Lista de fotos del lugar, guardadas en `public/fotos/`. Ej.: `["fotos/templo-1.jpg", "fotos/templo-2.jpg"]`. Vacía `[]` si no hay. |

**Coordenadas exactas.** Las del salón de recepción están puestas de forma **aproximada**. Para sacarlas exactas:

1. Abre [Google Maps](https://maps.google.com) en la computadora y busca el lugar.
2. Haz **clic derecho** justo sobre la entrada del lugar.
3. El primer renglón del menú son las coordenadas (p. ej. `-17.71250, -63.15170`). Haz clic en él: se copian.
4. Pega el primer número en `lat` y el segundo en `lng` (sin comillas).

### Contacto y confirmación

| Campo | Qué es |
|-------|--------|
| `contacto.correo` | Correo organizador: recibe consultas y es la cuenta dueña del formulario y de la lista de invitados. |
| `confirmacion.formularioUrl` | Dirección del Google Form (sin nada después del `?`). |
| `confirmacion.campoNombre`, `confirmacion.campoPases` | Códigos `entry.XXXX` para prellenar nombre y pases. |
| `confirmacion.fechaLimite` | Fecha límite para confirmar, `AAAA-MM-DD`. |

Cómo obtener estos datos: ver [google-forms-y-hoja.md](google-forms-y-hoja.md). Si `formularioUrl` está vacío, se confirma por correo.

**Enlaces personales.** Cada invitado recibe su propio enlace: `https://SITIO.netlify.app/?n=Nombre&p=2`
(`n` = nombre, `p` = pases). La hoja de Google los genera sola. Otras opciones del enlace:
`?abierta` abre la invitación sin la animación del sobre; `?fuentes` muestra la página de comparación de fuentes.

### Textos

| Campo | Qué es |
|-------|--------|
| `frase.texto`, `frase.autor` | Cita principal. |
| `frase2` | Frase secundaria. |
| `ciruelo` | Párrafo sobre la flor del ciruelo y su significado. |
| `lema` | Frase de cierre. |
| `versiculo.parte1`, `versiculo.parte2`, `versiculo.cita` | Versículo bíblico en dos columnas, una línea por elemento. |
| `frasesChinas` | Lista de frases chinas cortas sobre el amor. Cada una con `hanzi` (caracteres), `pinyin` (pronunciación), `es` (traducción) y, opcional, `fuente` (autor u obra). Se muestran como adornos a lo largo de la invitación. |

### Itinerario, vestimenta y regalos

- `itinerario`: lista de `{ "hora", "titulo", "icono" }`. Íconos disponibles: `arco`, `copas`, `brindis`, `cena`, `fiesta`, `cafe`.
- `vestimenta.tipo`, `vestimenta.detalle`, `vestimenta.nota`; `vestimenta.ideasUrl` (opcional) muestra un botón «Ver ideas» (p. ej. un tablero de Pinterest).
- `regalos.mostrar` (`true`/`false`), `regalos.mensaje`, `regalos.qr` (imagen en `public/fotos/`), `regalos.cuenta` (líneas con datos bancarios, p. ej. `["Banco …", "Cuenta: …"]`).

### Fotos, música y otros

- `fotos.sobre`: foto recortada (fondo transparente, `.webp` o `.png`) de los novios que sale del sobre.
- `fotos.novios`: lista de fotos para la sección «Nosotros».
- `fotos.carta`: foto de los novios que sale del sobre de la portada al abrirlo: `{ "src": "fotos/historia-1.webp", "enfoque": "50% 30%" }`.
  `enfoque` (opcional) es el punto de la foto que queda a la vista (horizontal y vertical, en %); ponlo sobre las caras.
  Con `src` vacío se muestra un espacio reservado.
- `fotos.historia`: fotos de la sección «Nuestra historia» (marco tipo polaroid con pie escrito a mano). Cada elemento:

  | Campo | Qué es |
  |-------|--------|
  | `src` | Ruta de la foto en `public/`, p. ej. `"fotos/historia-1.webp"`. **Vacío `""` = espacio reservado**: se ve un marco «Foto de los novios — espacio reservado» con la ruta sugerida, para saber dónde va cada foto. |
  | `pie` | Texto corto escrito a mano debajo de la foto (p. ej. `"Donde todo empezó"`). |
  | `enfoque` | Opcional. Punto de la foto que queda en el centro del recorte, p. ej. `"57% 52%"`. |
  | `zoom` | Opcional. Acerca la foto dentro del marco (p. ej. `2.1`), útil en fotos de cuerpo entero donde la pareja sale pequeña. En grande (al tocarla) siempre se ve la foto completa. |

  ```json
  "historia": [
    { "src": "fotos/historia-1.webp", "pie": "Donde todo empezó" },
    { "src": "", "pie": "Nuestras noches" }
  ]
  ```

  Recomendado: `.webp` de unos 1400 px en el lado mayor.
- `drive.url`: carpeta de Google Drive para que los invitados suban sus fotos. Vacío = botón «Pronto».
- `musica.src`: canción (p. ej. `"musica/cancion.mp3"` dentro de `public/`); `musica.titulo`: texto junto al botón. Vacío = sin música.
- `soloAdultos`: `true` muestra el aviso de evento solo para adultos.

Todas las rutas de imágenes y audio son relativas a la carpeta `public/` y se escriben sin `/` inicial.

---

## Probar en la computadora

Requisito: [Node.js](https://nodejs.org) 22 o superior.

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:4173
```

Los cambios en `boda.json` se ven al instante en el navegador. Para probar un enlace personal:
`http://localhost:4173/?n=Familia%20Rojas&p=4`.

Para revisar la versión final antes de publicar: `npm run build` y luego `npm run preview`.

---

## Mapa de Google

La sección **Lugares** muestra un mapa de Google con los dos lugares numerados, una línea punteada entre ambos y una ficha con «Abrir en Google Maps». Si no hay clave, o si Google rechaza la clave (clave inválida, sin facturación, API no activada, dominio no autorizado), la invitación muestra sola el mapa de respaldo de OpenStreetMap, sin que el invitado vea ningún error.

**La clave nunca se sube a GitHub** (el repositorio es público). Va en una variable de entorno:

- **En la computadora**: crea el archivo `.env.local` en la raíz del proyecto (ya está en `.gitignore`; usa `.env.example` como modelo):

  ```
  VITE_GOOGLE_MAPS_KEY=tu-clave
  ```

  Si el servidor (`npm run dev`) ya estaba abierto, ciérralo y vuelve a abrirlo para que lea la clave.
- **En Netlify**: **Site configuration → Environment variables → Add a variable**, nombre `VITE_GOOGLE_MAPS_KEY` y la clave como valor. Luego **Deploys → Trigger deploy → Deploy site** para volver a desplegar (la clave se incorpora al compilar).

**Restringir la clave es obligatorio.** Una clave de navegador siempre queda visible en el código que descarga cualquier visitante, así que hay que limitar dónde y para qué se puede usar. En [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Credenciales** → la clave:

1. **Restricciones de aplicaciones → Sitios web**, y agrega:
   - `https://*.netlify.app/*` (o mejor el sitio exacto, p. ej. `https://zhou-y-abigail.netlify.app/*`) y el dominio final si lo hay;
   - `http://localhost:4173/*` para probar en la computadora.
2. **Restricciones de API → Restringir clave** → solo **Maps JavaScript API**.
3. Guarda. Los cambios pueden tardar unos minutos.

El proyecto de Google Cloud necesita **la facturación activada** (Google da un crédito mensual gratuito que alcanza de sobra para una invitación) y la **Maps JavaScript API** habilitada.

**Map ID (opcional, recomendado).** Sin Map ID el mapa usa un estilo crema/vino definido en el código y marcadores clásicos (Google avisa en la consola que están obsoletos, pero siguen funcionando). Para usar los marcadores modernos, crea un Map ID en **Google Maps Platform → Map management → Create Map ID** (tipo JavaScript, vector), dale el estilo en **Map styles** y agrégalo como `VITE_GOOGLE_MAPS_MAP_ID` en `.env.local` y en Netlify. Con Map ID el estilo del código se ignora y manda el de Google Cloud.

---

## Publicar en Netlify

El repositorio ya trae `netlify.toml` con todo configurado.

1. Sube los cambios a GitHub.
2. Entra a [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** y elige el repositorio.
3. Revisa que Netlify muestre:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Pulsa **Deploy**. En uno o dos minutos el sitio queda en línea.
5. En **Site configuration → Change site name** elige un nombre fácil (p. ej. `zhou-y-abigail`) → la dirección será `https://zhou-y-abigail.netlify.app`. Usa ese nombre en lugar de `SITIO` en las fórmulas de la hoja.
6. Desde entonces, cada cambio que se suba a la rama configurada en Netlify se publica solo.

---

## Usarla como plantilla para otra boda

1. Copia el repositorio (en GitHub: **Use this template** o haz un fork) con un nombre nuevo.
2. Reemplaza las fotos de `public/fotos/` por las de la nueva pareja.
3. Edita `src/config/boda.json`: novios, fecha, eventos (con sus coordenadas), textos, vestimenta, regalos y contacto.
4. Ajusta `secciones` para quitar lo que esa pareja no necesite, y elige `tema.fuenteTexto` con `?fuentes`.
5. Si la pareja no tiene vínculo con China, deja `frasesChinas` como lista vacía `[]` y `tema.caracterSello` en `""`.
6. Crea un formulario y una hoja nuevos desde la cuenta de la nueva pareja ([google-forms-y-hoja.md](google-forms-y-hoja.md)) y pega los datos en `confirmacion`.
7. Publica como un sitio nuevo en Netlify.
