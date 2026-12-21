# Lista de invitados, pases y confirmaciones (Google Sheets)

Todo se hace con la cuenta de la boda: **zhouabiqunsaire@gmail.com** (la de `contacto.correo` en
`src/config/boda.json`). Así la lista, el script y las respuestas quedan en un solo lugar. No hace falta saber programar.

## Cómo funciona

- Cada **invitación** es una fila de la hoja: normalmente una persona, con **1 pase** o **2 pases** si viene con acompañante.
- La hoja le da a cada invitación un **código** (p. ej. `K7P2Q`) y arma su **enlace personal**:
  `https://SITIO.netlify.app/?i=K7P2Q&n=Jorge%20L%C3%B3pez&p=2`.
- El invitado abre su enlace, pulsa **Confirmar aquí** y responde dentro de la invitación:
  **¿Podrás acompañarnos?** (Sí / No) → **¿Cuántas personas vendrán?** (de 1 hasta sus pases) → un mensaje opcional.
- La respuesta se guarda sola en la hoja. **Control de pases**: la hoja no acepta más personas que los pases de esa fila.
  Aunque alguien cambie el `p=2` del enlace por `p=10`, la invitación consulta la hoja y solo ofrece sus 2 pases.
- Si el invitado vuelve a abrir su enlace, ve lo que respondió («Confirmaste 2 personas de 2 pases») y puede cambiarlo hasta la fecha límite. Vale la última respuesta; todas quedan en el historial.
- Después de la fecha límite ya no se aceptan respuestas y la invitación ofrece escribir por WhatsApp.
- Si alguien abre la invitación **sin código** (un enlace genérico), escribe su nombre en el mismo formulario y su
  respuesta va a la pestaña **Sin enlace** para que la revisen.

---

## A. Crear la hoja con la lista

1. Entra a [sheets.google.com](https://sheets.google.com) con **zhouabiqunsaire@gmail.com** y crea una hoja en blanco.
2. Ponle de nombre **Boda – Invitados**.
3. **Archivo → Importar → Subir** y elige el archivo de la lista (`Boda - Invitados.xlsx`).
   En «Ubicación de importación» elige **Reemplazar hoja de cálculo** y pulsa **Importar datos**.
4. Cambia el nombre de la pestaña de abajo a **Invitados** (doble clic sobre el nombre). Tiene que llamarse exactamente así.
5. Revisa la lista (las filas con algo en **Notas** son las que hay que confirmar) y completa:

   | Columna | Qué poner |
   |---------|-----------|
   | **Invitación** | El nombre que verá el invitado en la portada: «Jorge López», «Eliseo y Jacoba». |
   | **Pases** | Cuántas personas pueden venir con esa invitación. |
   | **De parte de** | Novia o Novio (opcional: colorea el nombre). |
   | **Grupo** | Familia, Amigos, Iglesia, Trabajo… (opcional, para ordenar). |
   | **WhatsApp** | El número con código de país: `591 71234567`. Espacios o «+» no molestan. La hoja lo convierte en enlace para enviar la invitación. |
   | **Notas** | Lo que quieran recordar (opcional). |
   | **Idioma** | Columna opcional: `Español` o `Chino`. Si no existe o está vacía, la hoja usa chino cuando el nombre está escrito en caracteres chinos (王伟). |

   **No escriban nada** en Estado, Asistirán, Mensaje, Respondió el, Código ni Enlace: eso lo llena la hoja.
   No cambien los títulos de la fila 1 (el script busca las columnas por su nombre; el orden sí se puede cambiar).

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
3. Se llenan **Código**, **Enlace** y **Estado** = Pendiente, y cada número de **WhatsApp** se vuelve un enlace.
   Aparece la pestaña **Resumen**.
   La hoja queda con formato: encabezado verde pistacho fijo, filas en gris alternado, la invitación en vino (novia)
   o azul (novio), el Estado en verde/rojo/ámbar, y filtro. Si se desordena, **Boda → Dar formato a la hoja**.
   Las invitaciones en chino llevan `&l=zh` en el enlace (la invitación abre en chino simplificado) y su
   mensaje de WhatsApp va en chino. En la portada cada invitado puede cambiar entre **Español** y **中文**.
4. Para enviar: toca el **número de WhatsApp** de la fila. Se abre WhatsApp con el mensaje y el enlace ya escritos; solo hay que pulsar enviar.
5. Si agregas invitados o cambias pases o nombres, vuelve a usar **Boda → Generar códigos y enlaces**:
   los códigos ya creados **no cambian** (los enlaces enviados siguen sirviendo) y las respuestas se conservan.
   Si a alguien le cambias los pases después de enviarle el enlace, el enlace viejo sigue funcionando: la hoja usa los pases nuevos.

## E. Seguir las confirmaciones

- Pestaña **Invitados**: **Estado** (Pendiente / Sí / No), **Asistirán** (cuántas personas), **Mensaje** y **Respondió el**.
  Consejo: **Formato → Formato condicional** sobre la columna Estado: verde «Sí», rojo «No», amarillo «Pendiente».
- Pestaña **Resumen** (se actualiza con cada respuesta): invitaciones y personas en total, cuántas vienen, pases que no
  se usarán, quiénes no vienen y quiénes faltan por responder. Para el salón y el catering, la cifra es **Confirmaron que vienen → Personas**.
- Pestaña **Historial**: cada respuesta con fecha y hora, incluso las que luego se cambiaron.
- Para recordar a los que faltan: filtra Estado = Pendiente y toca otra vez su número de WhatsApp.

**Compartir con los novios:** botón **Compartir** → correo de cada novio → **Lector** (o **Editor** si van a agregar invitados).
**No** la compartas con «Cualquier persona con el enlace»: tiene teléfonos.

## F. Fotos y videos de los invitados

El botón **Subir fotos** de la invitación abre la página `/subir`. Cada invitado entra con **su código** (el de su enlace
personal; si llega sin él, la página se lo pide) y sube fotos y videos. Nadie ve lo que suben los demás.

- Las fotos se achican en el teléfono antes de subirse (2400 px). Los videos pueden pesar **hasta 30 MB**
  (de 20 a 40 segundos de celular); los más pesados se rechazan con un aviso.
- Todo se guarda en la carpeta privada **Boda – Fotos de invitados** del Drive de la cuenta de la boda, con una
  subcarpeta por invitación («Jorge López (K7P2Q)»). La pestaña **Fotos** de la hoja anota cada archivo: quién, cuándo y el enlace.
- **Boda → Carpeta de fotos de los invitados** abre la carpeta (y la crea la primera vez).

**Activarlo (una vez, después de pegar el script nuevo):**
1. En la hoja: **Boda → Carpeta de fotos de los invitados**. Google pide permiso para usar Drive: acéptalo (igual que en la parte C).
2. En Apps Script: **Implementar → Gestionar implementaciones** → lápiz → **Nueva versión** → **Implementar**.

**Fechas** (arriba del script):
- `FOTOS_DESDE = ''` → abierta ya (para probar). Para la boda, ciérrala hasta un día antes: `FOTOS_DESDE = '2027-01-16'`.
  Antes de esa fecha la página dice «Podrás subir tus fotos desde el 16 de enero».
- `FOTOS_HASTA` → último día para subir (vacío = sin cierre).
- Después de cambiar fechas: **Nueva versión** de la implementación (como arriba).

> Las fotos de prueba quedan en la carpeta y en la pestaña Fotos: bórralas antes de la boda.

## Problemas frecuentes

| Qué pasa | Qué hacer |
|----------|-----------|
| No aparece el menú **Boda** | Recarga la hoja. Revisa que el script esté guardado en esta misma hoja (Extensiones → Apps Script). |
| «Falta la columna …» | Algún título de la fila 1 de **Invitados** cambió. Deben estar exactamente: Invitación, Pases, WhatsApp, Estado, Asistirán, Mensaje, Respondió el, Código y Enlace. |
| El invitado ve «No pudimos guardar tu respuesta» | Revisa que `scriptUrl` termine en `/exec`, que la implementación diga **Cualquier persona** y que la pestaña se llame **Invitados**. |
| La invitación pide confirmar por WhatsApp en vez de mostrar el formulario | El enlace no tiene `?i=CÓDIGO` o `scriptUrl` está vacío. |
| Alguien confirmó por error | Que vuelva a abrir su enlace y pulse **Cambiar mi respuesta**, o corrige la fila a mano (Estado y Asistirán). |
