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
- Si alguien abre la invitación **sin código** (un enlace genérico), confirma por WhatsApp con el mensaje ya escrito.

---

## A. Crear la hoja con la lista

1. Entra a [sheets.google.com](https://sheets.google.com) con **zhouabiqunsaire@gmail.com** y crea una hoja en blanco.
2. Ponle de nombre **Boda – Invitados**.
3. **Archivo → Importar → Subir** y elige `docs/invitados.csv` de este repositorio.
   En «Ubicación de importación» elige **Reemplazar hoja actual** y pulsa **Importar datos**.
4. Cambia el nombre de la pestaña de abajo a **Invitados** (doble clic sobre el nombre). Tiene que llamarse exactamente así.
5. Revisa la lista (sale del cuaderno; las filas con algo en **Notas** son las que hay que confirmar) y completa:

   | Columna | Qué poner |
   |---------|-----------|
   | **Invitación** | El nombre que verá el invitado en la portada: «Jorge López», «Eliseo y Jacoba». |
   | **Personas** | Solo para ustedes: «Jorge López y pareja». |
   | **Pases** | Cuántas personas pueden venir con esa invitación (1 o 2, casi siempre). |
   | **Grupo** | Familia, Amigos, Iglesia, Trabajo… (para ordenar y contar). |
   | **Teléfono** | Con código de país: `591 71234567`. Espacios o «+» no molestan. |
   | **Notas** | Lo que quieran recordar. |

   **No escriban nada** en Código, Enlace, WhatsApp, Estado, Asistirán, Mensaje ni Respondió el: eso lo llena la hoja.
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
3. Se llenan **Código**, **Enlace**, **WhatsApp** («Enviar por WhatsApp», o «Falta teléfono») y **Estado** = Pendiente.
   Aparece la pestaña **Resumen**.
   La hoja queda con formato: encabezado vino fijo, colores por **Estado** (verde Sí, rojo No, amarillo Pendiente)
   y por **De parte de** (rosa novia, celeste novio), y filtro. Si se desordena, **Boda → Dar formato a la hoja**.
4. Para enviar: toca **Enviar por WhatsApp** en la fila. Se abre WhatsApp con el mensaje y el enlace ya escritos; solo hay que pulsar enviar.
5. Si agregas invitados o cambias pases o nombres, vuelve a usar **Boda → Generar códigos y enlaces**:
   los códigos ya creados **no cambian** (los enlaces enviados siguen sirviendo) y las respuestas se conservan.
   Si a alguien le cambias los pases después de enviarle el enlace, el enlace viejo sigue funcionando: la hoja usa los pases nuevos.

## E. Seguir las confirmaciones

- Pestaña **Invitados**: **Estado** (Pendiente / Sí / No), **Asistirán** (cuántas personas), **Mensaje** y **Respondió el**.
  Consejo: **Formato → Formato condicional** sobre la columna Estado: verde «Sí», rojo «No», amarillo «Pendiente».
- Pestaña **Resumen** (se actualiza con cada respuesta): invitaciones y personas en total, cuántas vienen, pases que no
  se usarán, quiénes no vienen y quiénes faltan por responder. Para el salón y el catering, la cifra es **Confirmaron que vienen → Personas**.
- Pestaña **Historial**: cada respuesta con fecha y hora, incluso las que luego se cambiaron.
- Para recordar a los que faltan: filtra Estado = Pendiente y usa otra vez **Enviar por WhatsApp**.

**Compartir con los novios:** botón **Compartir** → correo de cada novio → **Lector** (o **Editor** si van a agregar invitados).
**No** la compartas con «Cualquier persona con el enlace»: tiene teléfonos.

## Problemas frecuentes

| Qué pasa | Qué hacer |
|----------|-----------|
| No aparece el menú **Boda** | Recarga la hoja. Revisa que el script esté guardado en esta misma hoja (Extensiones → Apps Script). |
| «Falta la columna …» | Algún título de la fila 1 de **Invitados** cambió. Debe ser exactamente: Código, Invitación, Personas, Pases, Grupo, Teléfono, Notas, Enlace, WhatsApp, Estado, Asistirán, Mensaje, Respondió el. |
| El invitado ve «No pudimos guardar tu respuesta» | Revisa que `scriptUrl` termine en `/exec`, que la implementación diga **Cualquier persona** y que la pestaña se llame **Invitados**. |
| La invitación pide confirmar por WhatsApp en vez de mostrar el formulario | El enlace no tiene `?i=CÓDIGO` o `scriptUrl` está vacío. |
| Alguien confirmó por error | Que vuelva a abrir su enlace y pulse **Cambiar mi respuesta**, o corrige la fila a mano (Estado y Asistirán). |
