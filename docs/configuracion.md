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
| `lat`, `lng` | Coordenadas para el botón «Cómo llegar». |
| `fotos` | Lista de fotos del lugar, guardadas en `public/fotos/`. Ej.: `["fotos/ceremonia-1.webp", "fotos/ceremonia-2.webp"]` (se ven en 4:3; mejor horizontales). Vacía `[]` si no hay. |

**Coordenadas exactas.** Las del salón de recepción están puestas de forma **aproximada**. Para sacarlas exactas:

1. Abre [Google Maps](https://maps.google.com) en la computadora y busca el lugar.
2. Haz **clic derecho** justo sobre la entrada del lugar.
3. El primer renglón del menú son las coordenadas (p. ej. `-17.71250, -63.15170`). Haz clic en él: se copian.
4. Pega el primer número en `lat` y el segundo en `lng` (sin comillas).

### Contacto y confirmación

| Campo | Qué es |
|-------|--------|
| `contacto.whatsapp` | Número de WhatsApp para dudas y para confirmar cuando el enlace no tiene código (p. ej. `"+591 78154729"`). |
| `contacto.correo` | Cuenta de la boda: dueña de la hoja de invitados y del script (se usa para confirmar solo si no hay hoja ni WhatsApp). |
| `confirmacion.scriptUrl` | URL `/exec` de la aplicación web de la hoja de confirmaciones. Vacía = se confirma por WhatsApp. |
| `confirmacion.fechaLimite` | Fecha límite para confirmar, `AAAA-MM-DD`. |

Cómo crear la hoja y obtener `scriptUrl`: ver [confirmaciones-y-hoja.md](confirmaciones-y-hoja.md). La fecha límite también va en el script (`FECHA_LIMITE`).

**Enlaces personales.** Cada invitado recibe su propio enlace: `https://SITIO.netlify.app/?i=K7P2Q&n=Nombre&p=2`
(`i` = código de la invitación en la hoja, `n` = nombre, `p` = pases). La hoja los genera sola (menú **Boda**);
al confirmar manda lo que diga la hoja, no lo que venga escrito en el enlace. Otras opciones del enlace:
`?abierta` abre la invitación sin la animación del sobre; `?fuentes` muestra la página de comparación de fuentes.

### Textos

| Campo | Qué es |
|-------|--------|
| `frase.texto`, `frase.autor` | Cita principal. |
| `frase2` | Frase secundaria. |
| `ciruelo` | Párrafo sobre la flor del ciruelo y su significado. |
| `lema` | Frase de cierre. |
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
`http://localhost:4173/?n=Jorge%20L%C3%B3pez&p=2` (sin `i=` se confirma por WhatsApp; con `i=` y `scriptUrl` usa la hoja).

Para revisar la versión final antes de publicar: `npm run build` y luego `npm run preview`.

---

## Publicar en Netlify

El repositorio ya trae `netlify.toml` con todo configurado.

1. Entra a [app.netlify.com](https://app.netlify.com) (puedes registrarte con **GitHub**, cuenta `Angello-27`).
2. **Add new site → Import an existing project → GitHub**. Autoriza a Netlify y elige el repositorio **Angello-27/Boda**.
3. Revisa lo que muestra Netlify (lo lee de `netlify.toml`):
   - **Branch to deploy**: `master` (la invitación publicada es siempre lo que hay en `master`).
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - No hace falta agregar variables de entorno.
4. Pulsa **Deploy**. En uno o dos minutos el sitio queda en línea.
5. En **Site configuration → Change site name** elige un nombre fácil (p. ej. `zhou-y-abigail`) → la dirección será `https://zhou-y-abigail.netlify.app`.
   Después pulsa **Deploys → Trigger deploy → Deploy site** una vez, para que la vista previa de WhatsApp use el nombre nuevo.
   Usa esa misma dirección en `SITIO`, al principio del script de la hoja.
6. Desde entonces, cada PR que se fusione en `master` se publica solo.
7. Prueba la vista previa: pega la dirección en un chat de WhatsApp contigo mismo; debe salir la foto de los novios.
   (Si se guardó una vista previa vieja, prueba con `https://…netlify.app/?v=2`.)

Si en un sitio ya creado quedó la variable `VITE_GOOGLE_MAPS_KEY`, bórrala en **Site configuration → Environment variables**: ya no se usa.

---

## Usarla como plantilla para otra boda

1. Copia el repositorio (en GitHub: **Use this template** o haz un fork) con un nombre nuevo.
2. Reemplaza las fotos de `public/fotos/` por las de la nueva pareja.
3. Edita `src/config/boda.json`: novios, fecha, eventos (con sus coordenadas), textos, vestimenta, regalos y contacto.
4. Ajusta `secciones` para quitar lo que esa pareja no necesite, y elige `tema.fuenteTexto` con `?fuentes`.
5. Si la pareja no tiene vínculo con China, deja `frasesChinas` como lista vacía `[]` y `tema.caracterSello` en `""`.
6. Crea una hoja de invitados nueva con su script desde la cuenta de la nueva pareja ([confirmaciones-y-hoja.md](confirmaciones-y-hoja.md)) y pega la URL en `confirmacion.scriptUrl`.
7. Publica como un sitio nuevo en Netlify.
