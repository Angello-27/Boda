# Lista de invitados, pases y confirmaciones (Google Sheets)

Todo se hace con la cuenta de la boda: **zhouabiqunsaire@gmail.com** (la de `contacto.correo` en
`src/config/boda.json`). Así la lista, el script y las respuestas quedan en un solo lugar. No hace falta saber programar.

## Cómo funciona

- Cada **invitación** es una fila de la hoja: normalmente una persona, con **1 pase** o **2 pases** si viene con acompañante.
- La hoja le da a cada invitación un **código** (p. ej. `K7P2Q`) y arma su **enlace personal**, que solo lleva
  ese código: `https://SITIO.netlify.app/?i=K7P2Q`. El nombre y los pases **salen siempre de la hoja**: aunque
  alguien escriba otra cosa en la dirección (`&p=10`, otro nombre), la invitación no lo toma en cuenta.
- El invitado abre su enlace, pulsa **Confirmar aquí** y pasa a la página `/confirmar`:
  **¿Podrás acompañarnos?** (Sí / No) → **¿Cuántos pases usarán?** (de 1 hasta sus pases; no puede agregar
  acompañantes) → **de parte de quién** es su invitación (novia o novio). El pase queda a nombre de la invitación.
- Al guardar recibe su **pase con código QR**, que puede descargar como imagen. El QR está firmado con una clave
  secreta que solo conoce el script: no se puede inventar ni adivinar, y no lleva datos personales.
- Si avisa que **no irá**, la página le ofrece (opcional) escribir por WhatsApp para contar el motivo.
- La respuesta se guarda sola en la hoja. **Control de pases**: la hoja no acepta más personas que los pases de esa fila.
- Si vuelve a abrir su enlace ve su pase y puede cambiar la respuesta hasta la fecha límite (y mientras no haya
  ingresado nadie con ese pase). Vale la última respuesta; todas quedan en el historial.
- Quien abre la invitación **sin código** (o con uno que no existe) la ve en **solo lectura**: no puede confirmar,
  agendar, abrir los mapas ni subir fotos.
- El día de la boda, el **panel de control** (`/control`, parte G) escanea los pases en la entrada.

---

## A. Crear la hoja con la lista

1. Entra a [sheets.google.com](https://sheets.google.com) con **zhouabiqunsaire@gmail.com** y crea una hoja en blanco.
2. Ponle de nombre **Boda – Invitados**.
3. **Archivo → Importar → Subir** y elige el archivo de la lista (`Boda - Invitados.xlsx`).
   En «Ubicación de importación» elige **Reemplazar hoja de cálculo** y pulsa **Importar datos**.
4. Cambia el nombre de la pestaña de abajo a **Invitados** (doble clic sobre el nombre). Tiene que llamarse exactamente así.
5. La fila 1 solo necesita estas columnas (el orden es libre; no cambien los títulos):

   | Columna | Quién la llena |
   |---------|----------------|
   | **Código** | La hoja (menú Boda → Generar códigos y enlaces). |
   | **Invitación** | Ustedes: el nombre que verá el invitado («Jorge López», «Familia Saire Guarachi»). |
   | **Pases** | Ustedes: cuántas personas pueden venir con esa invitación. |
   | **Grupo** | Ustedes: Familiares, Amigos o Iglesia (lista desplegable; se puede escribir otro). |
   | **De parte de** | El invitado al confirmar (Novia / Novio). Si ya la escribieron ustedes, viene marcada y él puede corregirla. |
   | **Asistirán** | La hoja: cuántos pases confirmó. |
   | **Estado** | La hoja: Pendiente / Sí / No. |
   | **Respondió el** | La hoja. |
   | **Enlace** | La hoja. |

   **Para dejar la hoja así de una vez:** menú **Boda → Ordenar la hoja y quitar lo que ya no se usa**. Ordena las
   columnas (Código · Invitación · Pases · Grupo · De parte de · Estado · Asistirán · Titular del pase · Ingresaron ·
   Respondió el · Enlace), **borra** WhatsApp, Mensaje y Notas y la pestaña **Sin enlace** (ya no aplica), y
   da formato a todas las pestañas. Códigos, enlaces y respuestas se conservan. Pide confirmación antes.

   El script agrega solo, al final, **Titular del pase** (el nombre de la invitación) e **Ingresaron** (lo que
   registra el panel en la entrada). Las columnas WhatsApp, Mensaje y Notas ya no se usan: se pueden borrar.
   Opcionales: **WhatsApp** (si existe, el número se vuelve un botón que abre el chat con la invitación escrita) e
   **Idioma** (`Español` o `Chino`; sin ella, la hoja usa chino cuando el nombre está en caracteres chinos).

## B. Pegar el script (una sola vez)

1. En la hoja: **Extensiones → Apps Script**. Se abre una pestaña nueva con un archivo `Código.gs`.
2. Borra lo que trae y pega **todo** el contenido de `docs/apps-script/Codigo.gs`.
3. Arriba del todo cambia `SITIO` por la dirección real de la invitación en Netlify
   (p. ej. `const SITIO = 'https://zhou-y-abigail.netlify.app';`). Revisa también `FECHA_LIMITE`.
4. Pulsa el ícono de disquete (**Guardar**). Ponle de nombre al proyecto **Boda confirmaciones**.

## C. Publicarlo como aplicación web

1. En Apps Script: botón azul **Implementar → Nueva implementación**.
2. En el engranaje de «Seleccionar tipo» elige **Aplicación web**.
3. Completa:
   - Descripción: `Confirmaciones`
   - **Ejecutar como: Yo** (zhouabiqunsaire@gmail.com)
   - **Quién tiene acceso: Cualquier persona**
4. Pulsa **Implementar**. Google pide permiso la primera vez:
   **Autorizar acceso** → elige zhouabiqunsaire@gmail.com → si aparece «Google no verificó esta app», pulsa
   **Configuración avanzada → Ir a Boda confirmaciones (no seguro)** → **Permitir**.
   Es normal: la app es tuya y solo toca esta hoja.
5. Copia la **URL de la aplicación web** (termina en `/exec`) y pégala en `src/config/boda.json`:

   ```json
   "confirmacion": {
     "scriptUrl": "https://script.google.com/macros/s/AKfy…/exec",
     "fechaLimite": "2027-01-10"
   }
   ```

   Después hay que volver a publicar la invitación en Netlify (subir el cambio a GitHub).

> **«Cualquier persona»** solo permite usar la app web (consultar una invitación por su código y guardar su respuesta);
> no da acceso a la hoja. La hoja **no** se comparte con nadie más que los novios (parte E).

**Si cambias el script más adelante:** **Implementar → Gestionar implementaciones** → lápiz → Versión: **Nueva versión** → **Implementar**.
Así la URL `/exec` sigue siendo la misma y no hay que tocar la invitación.

## D. Generar códigos y enviar las invitaciones

1. Vuelve a la hoja y recárgala (F5). Aparece el menú **Boda** junto a «Ayuda».
2. **Boda → Generar códigos y enlaces**. La primera vez Google vuelve a pedir permiso (igual que arriba).
3. Se llenan **Código**, **Enlace** y **Estado** = Pendiente. Aparece la pestaña **Resumen**.
   La hoja queda con formato: encabezado rojo suave fijo, filas en gris alternado, la invitación en vino (novia)
   o azul (novio), el Estado en verde/rojo/ámbar, y filtro. Si se desordena, **Boda → Dar formato a las pestañas**.
   Las invitaciones en chino llevan `&l=zh` en el enlace (la invitación abre en chino simplificado) y su
   mensaje de WhatsApp va en chino (si usan la columna WhatsApp). En la portada cada invitado puede cambiar entre **Español** y **中文**.
4. Para enviar: copia el **Enlace** de la fila y mándalo al invitado (o, con la columna opcional WhatsApp, toca su número).
5. Si agregas invitados o cambias pases o nombres, vuelve a usar **Boda → Generar códigos y enlaces**:
   los códigos ya creados **no cambian** (los enlaces enviados siguen sirviendo) y las respuestas se conservan.
   Si a alguien le cambias los pases después de enviarle el enlace, el enlace viejo sigue funcionando: la hoja usa los pases nuevos.

## E. Seguir las confirmaciones

- Pestaña **Invitados**: **Estado** (Pendiente / Sí / No), **Asistirán** (cuántos pases usará), **De parte de**,
  **Titular del pase** y **Respondió el**.
- Pestaña **Lista por grupo**: las invitaciones por grupo, con subtotales. **Se arma sola** con cada cambio en
  **Invitados** (nombre, pases o **Grupo**); no se escribe en ella. Una invitación nueva sale en «Sin grupo» hasta que
  se elige su grupo. Si se elimina una fila entera, se pone al día con el siguiente cambio o al volver a abrir la hoja.
  La primera vez, el script crea la columna **Grupo** y la llena con lo que decía la lista anterior: revísenla.
- Pestaña **Resumen** (se actualiza con cada cambio, respuesta e ingreso): personas invitadas, **Vienen**,
  **No vienen** (incluye los pases que sobran) y **Sin responder**; en total, por grupo y por novia/novio, con una
  gráfica al lado de cada tabla. Para el salón y el catering, la cifra es **Vienen**.
  Si algo se desordena: **Boda → Actualizar lista por grupo y resumen**.
- Pestaña **Historial**: cada respuesta con fecha y hora, incluso las que luego se cambiaron.
- Pestaña **Ingresos**: cada registro de la entrada. Pestaña **Fotos**: cada archivo subido.
  Todas llevan el mismo formato que **Invitados** (**Boda → Dar formato a las pestañas** lo repone).
- Para recordar a los que faltan: filtra Estado = Pendiente y vuelve a enviarles su enlace.

**Compartir con los novios:** botón **Compartir** → correo de cada novio → **Lector** (o **Editor** si van a agregar invitados).
**No** la compartas con «Cualquier persona con el enlace»: tiene teléfonos.

## F. Fotos y videos de los invitados

El botón **Subir fotos** de la invitación abre la página `/subir`. Cada invitado entra con **su código** (el de su enlace
personal; si llega sin él, la página se lo pide) y sube fotos y videos. Nadie ve lo que suben los demás.

- Las fotos se achican en el teléfono antes de subirse (2400 px). Los videos pueden pesar **hasta 30 MB**
  (de 20 a 40 segundos de celular); los más pesados se rechazan con un aviso.
- Todo se guarda en la carpeta de Drive indicada en `CARPETA_FOTOS` (arriba del script: el texto que sigue a
  `/folders/` en la dirección de la carpeta; vacío = crea **Boda – Fotos de invitados**). Debe ser de la cuenta de la boda. Lleva una
  subcarpeta por invitación («Jorge López (K7P2Q)»). La pestaña **Fotos** de la hoja anota cada archivo: quién, cuándo y el enlace.
- **Boda → Carpeta de fotos de los invitados** abre la carpeta (y la crea la primera vez).

**Activarlo (una vez, después de pegar el script nuevo):**
1. En la hoja: **Boda → Carpeta de fotos de los invitados**. Google pide permiso para usar Drive: acéptalo (igual que en la parte C).
2. En Apps Script: **Implementar → Gestionar implementaciones** → lápiz → **Nueva versión** → **Implementar**.

> Si la página dice «Muy pronto podrás subir tus fotos aquí» aunque el script ya esté pegado, falta el paso 2:
> la aplicación web sigue publicada con la versión anterior.

**Fechas** (arriba del script):
- `FOTOS_DESDE = ''` → abierta ya (para probar). Para la boda, ciérrala hasta un día antes: `FOTOS_DESDE = '2027-01-16'`.
  Antes de esa fecha la página dice «Podrás subir tus fotos desde el 16 de enero».
- `FOTOS_HASTA` → último día para subir (vacío = sin cierre).
- Después de cambiar fechas: **Nueva versión** de la implementación (como arriba).

> Las fotos de prueba quedan en la carpeta y en la pestaña Fotos: bórralas antes de la boda.

## G. Panel de control de pases (el día de la boda)

1. En la hoja: **Boda → Enlace del panel de control de pases**. Muestra un enlace secreto
   (`…/control#k=…`). Envíalo a cada persona que estará en la entrada: quien lo abre entra **sin contraseña**.
   El teléfono lo recuerda; después basta abrir `/control`.
2. En el panel: **Escanear pase QR** (pide permiso para la cámara) y apunta al QR del invitado. Muestra:
   - si el pase es válido (un QR inventado o de otra boda sale como **no válido**);
   - **a nombre de quién** está (es el nombre de la invitación);
   - si **confirmó**, cuántos pases usará y si **usa todos** o deja libres;
   - cuántas personas de esa invitación **ya ingresaron**.
3. Elige cuántas personas ingresan y pulsa **Registrar ingreso**. Se anota en la columna **Ingresaron** y en la
   pestaña **Ingresos** (con fecha y hora). Nunca deja pasar más personas que los pases de la invitación, y avisa
   si entran más de las confirmadas. **Deshacer 1 ingreso** corrige un error.
4. Si alguien no trae su QR: búscalo en la lista por nombre, titular o código y registra el ingreso a mano.
   En la computadora la lista se ve como tabla (invitación, titular, de parte de, confirmó, ingresaron, código):
   sirve para revisar las confirmaciones después de la fiesta.
5. Si el enlace llega a quien no debe: **Boda → Renovar el enlace del panel** (el anterior deja de servir).

> El panel necesita internet (consulta la hoja en cada escaneo). Pruébenlo antes con los teléfonos que usarán.

## Problemas frecuentes

| Qué pasa | Qué hacer |
|----------|-----------|
| No aparece el menú **Boda** | Recarga la hoja. Revisa que el script esté guardado en esta misma hoja (Extensiones → Apps Script). |
| «Falta la columna …» | Algún título de la fila 1 de **Invitados** cambió. Deben estar exactamente: Código, Invitación, Pases, Estado, Asistirán, Respondió el y Enlace. |
| El invitado ve «No pudimos guardar tu respuesta» | Revisa que `scriptUrl` termine en `/exec`, que la implementación diga **Cualquier persona** y que la pestaña se llame **Invitados**. |
| La invitación no deja confirmar, agendar ni abrir mapas | El enlace no tiene `?i=CÓDIGO` o el código no existe en la hoja: sin código válido es de solo lectura. |
| El panel dice «Este enlace ya no es válido» | Se renovó el enlace: Boda → Enlace del panel de control de pases y envía el nuevo. |
| Alguien confirmó por error | Que vuelva a abrir su enlace y pulse **Cambiar mi respuesta**, o corrige la fila a mano (Estado y Asistirán). |
