# Confirmaciones con Google Forms y lista de invitados en Google Sheets

Esta guía es para la persona que administra la boda desde la cuenta de Gmail organizadora
(la que aparece en `contacto.correo` de `src/config/boda.json`). No hace falta saber programar.

Al final tendrás:

- Un **formulario de confirmación** que se abre dentro de la invitación, con el nombre y los pases del invitado ya escritos.
- Una **hoja de cálculo** con la lista de invitados, el enlace personal de cada uno, un botón para enviarlo por WhatsApp y una columna que dice sola quién ya confirmó.

> Hazlo todo con la cuenta organizadora. Así el formulario, las respuestas y la lista quedan en un solo lugar.

---

## A. Crear la hoja de cálculo y el formulario

1. Entra a [sheets.google.com](https://sheets.google.com) con la cuenta organizadora y crea una hoja en blanco.
2. Ponle de nombre **Boda – Invitados**.
3. Cambia el nombre de la pestaña de abajo («Hoja 1») a **Invitados** (doble clic sobre el nombre).
4. Entra a [forms.google.com](https://forms.google.com) y crea un formulario en blanco.
5. Título: **Confirmación de asistencia**. Descripción sugerida: «Por favor, confírmanos antes del 10 de enero».
6. Agrega estas preguntas, en este orden (el orden importa para las fórmulas de la parte C):

   | # | Pregunta | Tipo | ¿Obligatoria? |
   |---|----------|------|---------------|
   | 1 | Nombre | Respuesta corta | Sí |
   | 2 | ¿Asistirás? | Opción múltiple: **Sí** / **No** | Sí |
   | 3 | Número de pases que usarás | Respuesta corta (en «⋮» → Validación de respuesta → Número) | No |
   | 4 | Restricciones alimentarias | Respuesta corta | No |
   | 5 | Mensaje para los novios | Párrafo | No |

7. Abre **Configuración** (pestaña de arriba) → **Respuestas** y revisa que:
   - «Recopilar direcciones de correo electrónico» esté en **No recopilar**.
   - «Limitar a 1 respuesta» esté **desactivado**.

   Así los invitados mayores no tendrán que iniciar sesión en Google para confirmar.
8. Ve a la pestaña **Respuestas** → botón verde **Vincular a Hojas de cálculo** → **Seleccionar hoja de cálculo existente** → elige **Boda – Invitados**.
9. En la hoja aparecerá una pestaña nueva llamada **Respuestas de formulario 1**. No le cambies el nombre ni el orden de sus columnas:
   A = Marca temporal, B = Nombre, C = ¿Asistirás?, D = Número de pases, E = Restricciones, F = Mensaje.

---

## B. Enlace prellenado y códigos `entry.XXXX`

La invitación escribe sola el nombre y los pases del invitado en el formulario. Para eso necesita
dos códigos que Google asigna a cada pregunta.

1. En el editor del formulario, pulsa el menú **⋮** (arriba a la derecha) → **Obtener enlace prellenado**.
2. Se abre una vista previa. Escribe:
   - en **Nombre**: `NOMBRE`
   - en **Número de pases que usarás**: `2`
3. Pulsa **Obtener enlace** → **Copiar enlace**. Pégalo en un bloc de notas. Se verá así:

   ```
   https://docs.google.com/forms/d/e/1FAIpQLSe_EJEMPLO/viewform?usp=pp_url&entry.1234567890=NOMBRE&entry.987654321=2
   ```

4. De ese enlace saca tres datos:
   - **Dirección del formulario**: todo lo que va antes del `?` → `https://docs.google.com/forms/d/e/1FAIpQLSe_EJEMPLO/viewform`
   - **Código del nombre**: el `entry.` que está junto a `=NOMBRE` → `entry.1234567890`
   - **Código de los pases**: el `entry.` que está junto a `=2` → `entry.987654321`
5. Pásale esos tres datos a quien mantiene la invitación (o edítalos tú) en `src/config/boda.json`:

   ```json
   "confirmacion": {
     "formularioUrl": "https://docs.google.com/forms/d/e/1FAIpQLSe_EJEMPLO/viewform",
     "campoNombre": "entry.1234567890",
     "campoPases": "entry.987654321",
     "fechaLimite": "2027-01-10"
   }
   ```

6. Si `formularioUrl` se deja vacío, el botón «Confirmar» abre un correo ya redactado dirigido a `contacto.correo`.

---

## C. Pestaña «Invitados» con fórmulas

### C.1 Columnas

En la fila 1 de la pestaña **Invitados** escribe estos encabezados:

| A | B | C | D | E | F |
|---|---|---|---|---|---|
| Nombre | Pases | Teléfono | Enlace | Mensaje WhatsApp | ¿Confirmó? |

- **Nombre**: tal como quieres que aparezca en la invitación (p. ej. «Familia Rojas»).
- **Pases**: número de lugares reservados.
- **Teléfono**: con código de país, sin el «+» (Bolivia: `591` + número, p. ej. `59171234567`).

Puedes empezar importando `docs/plantilla-invitados.csv` (**Archivo → Importar → Subir**, y elige «Reemplazar la hoja actual»). La plantilla solo trae datos: **las fórmulas se pegan después**, como se explica abajo.

### C.2 Antes de pegar: ¿coma o punto y coma?

Google Sheets separa los argumentos de una fórmula según la **configuración regional** de la hoja
(**Archivo → Configuración → Configuración regional**):

- **Bolivia, España, México, Argentina y casi todo Latinoamérica** → se usa **punto y coma `;`**
- **Estados Unidos / Reino Unido** → se usa **coma `,`**

Abajo van las dos versiones de cada fórmula. Si pegas la equivocada, Sheets marca `#ERROR!`; usa la otra.
Los nombres de función en inglés (`IF`, `COUNTIF`, `XLOOKUP`…) funcionan en cualquier idioma: Sheets los traduce solo (`SI`, `CONTAR.SI`, `BUSCARX`…).

Reemplaza `SITIO` por el nombre real del sitio en Netlify (p. ej. `zhou-y-abigail`).

### C.3 Enlace personal (columna D) — pegar en D2

La fórmula no lleva separadores de argumentos, así que es igual en ambas configuraciones:

```
="https://SITIO.netlify.app/?n="&ENCODEURL(A2)&"&p="&B2
```

### C.4 Mensaje de WhatsApp (columna E) — pegar en E2

Crea un enlace que abre WhatsApp con el mensaje ya escrito para ese invitado.

Con **punto y coma** (configuración en español):

```
=IF(C2="";"";HYPERLINK("https://wa.me/"&REGEXREPLACE(TO_TEXT(C2);"[^0-9]";"")&"?text="&ENCODEURL("¡Hola, "&A2&"! Con mucho cariño te invitamos a nuestra boda. Abre tu invitación aquí: "&D2);"Enviar por WhatsApp"))
```

Con **coma**:

```
=IF(C2="","",HYPERLINK("https://wa.me/"&REGEXREPLACE(TO_TEXT(C2),"[^0-9]","")&"?text="&ENCODEURL("¡Hola, "&A2&"! Con mucho cariño te invitamos a nuestra boda. Abre tu invitación aquí: "&D2),"Enviar por WhatsApp"))
```

`REGEXREPLACE` quita espacios, guiones o «+» del teléfono. Puedes cambiar el texto entre comillas a tu gusto.

### C.5 ¿Confirmó? (columna F) — pegar en F2

Busca el nombre en la pestaña de respuestas y muestra la **última** respuesta a «¿Asistirás?»
(«Sí» o «No»). Si todavía no respondió, muestra «Pendiente».

Con **punto y coma**:

```
=IF(A2="";"";XLOOKUP(TRIM(A2);'Respuestas de formulario 1'!B:B;'Respuestas de formulario 1'!C:C;"Pendiente";0;-1))
```

Con **coma**:

```
=IF(A2="","",XLOOKUP(TRIM(A2),'Respuestas de formulario 1'!B:B,'Respuestas de formulario 1'!C:C,"Pendiente",0,-1))
```

Alternativa más simple (solo dice si respondió, sin importar Sí/No):

```
Con punto y coma:  =IF(COUNTIF('Respuestas de formulario 1'!B:B;A2)>0;"Respondió";"Pendiente")
Con coma:          =IF(COUNTIF('Respuestas de formulario 1'!B:B,A2)>0,"Respondió","Pendiente")
```

> La búsqueda funciona porque el enlace personal escribe el nombre exacto en el formulario. Si un invitado
> lo borra y escribe otro, ese caso aparecerá como «Pendiente»: revísalo a mano en la pestaña de respuestas.

### C.6 Copiar las fórmulas al resto de la lista

1. Selecciona las celdas **D2:F2**.
2. Pulsa dos veces el cuadradito azul de la esquina inferior derecha de la selección: se copian hacia abajo hasta el último invitado.
3. Si agregas invitados después, repite el paso 2.

Consejo: **Formato → Formato condicional** sobre la columna F, para pintar de verde «Sí», de rojo «No» y de amarillo «Pendiente».

---

## D. Compartir la hoja con los novios

1. En la hoja, pulsa **Compartir** (arriba a la derecha).
2. Escribe el correo de cada novio.
3. Elige el permiso:
   - **Lector**: pueden ver la lista y las confirmaciones, pero no cambiar nada (recomendado).
   - **Editor**: si también van a agregar invitados.
4. Pulsa **Enviar**.
5. **No** compartas la hoja con «Cualquier persona con el enlace»: contiene teléfonos de los invitados.
