/* Textos fijos de la invitación en cada idioma (lo que no sale de boda.json).
   - Chino: simplificado (zh-Hans), como los nombres de la lista de invitados.
   - En los textos con formato, **así** va en negrita y [así] es el enlace de WhatsApp (ver <Rico>). */

const es = {
  lang: 'es',
  nombreIdioma: 'Español',
  eligeIdioma: 'Idioma de la invitación',
  nav: {
    inicio: 'Inicio', nosotros: 'Nosotros', fecha: 'Fecha', lugares: 'Lugares',
    itinerario: 'Horario', vestimenta: 'Vestimenta', regalos: 'Regalos', fotos: 'Fotos', confirmar: 'Confirmar',
    menu: 'Menú', irA: 'Ir a…', secciones: 'Secciones'
  },
  general: {
    cerrar: 'Cerrar', fotoAnterior: 'Foto anterior', fotoSiguiente: 'Foto siguiente', foto: n => `Foto ${n}`,
    fotoNovios: 'Foto de los novios', espacioReservado: 'espacio reservado', verGrande: t => `Ver ${t.toLowerCase()} en grande`,
    pistaVarias: 'Desliza para ver más · pellizca para acercar', pistaUna: 'Pellizca o toca dos veces para acercar',
    deTotal: (a, n) => `${a} de ${n}`
  },
  portada: {
    sup: 'Nuestra boda', abrir: 'Abrir la invitación', toca: ['Toca el sello para abrir', 'la invitación'],
    reservado: 'Hemos reservado', paraTi: n => (n === 1 ? 'pase para ti' : 'pases para ti')
  },
  inicio: {
    pausar: 'Pausar canción', reproducir: 'Reproducir canción',
    bendicion: ['Con la bendición de Dios y nuestros padres', 'nosotros:'],
    honor: 'Tenemos el honor de invitarte a nuestra boda.', calendario: ['Añádelo', 'a tu', 'calendario'], tocar: 'Toca aquí'
  },
  nosotros: { titulo: 'Nosotros', ciruelo: 'La flor del ciruelo', conHanzi: true },
  fecha: {
    faltan: 'Faltan', unidades: d => [d === 1 ? 'Día' : 'Días', 'Horas', 'Minutos', 'Segundos'],
    calendario: f => `Calendario de ${f.mesAnio.replace(' ', ' de ')}`, agendar: 'Añadir a mi calendario',
    dias: ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'], granDia: 'El gran día'
  },
  lugares: {
    titulo: 'Ceremonia y recepción', comoLlegar: 'Cómo llegar', fotoDe: n => `Foto de ${n}`, fotosDe: n => `Fotos de ${n}`,
    fotoLugar: 'Foto del lugar',
    ruta: 'De la ceremonia a la recepción', rutaInfo: (km, min) => `${String(km).replace('.', ',')} km · unos ${min} minutos en auto`,
    abrirRuta: 'Ver la ruta en Google Maps', cargandoMapa: 'Cargando el mapa…'
  },
  itinerario: { titulo: 'Horario del día' },
  vestimenta: { evitar: 'Tonos que no recomendamos', ideas: 'Te dejamos algunas ideas aquí:', verIdeas: 'Ver ideas', placa: ['Código', 'de', 'vestimenta'] },
  regalos: {
    qr: 'Código QR', escanea: 'Escanéalo desde la aplicación de tu banco', qrAlt: 'Código QR para enviar tu regalo',
    descargar: 'Descargar el código QR', transferencia: 'Transferencia'
  },
  fotos: {
    titulo: 'Comparte tus fotos', texto: 'Queremos ver la boda a través de tus ojos. Sube aquí las fotos y los videos que tomes: solo nosotros los veremos.',
    subir: 'Subir fotos', pronto: 'Muy pronto podrás subir tus fotos aquí'
  },
  subir: {
    titulo: 'Comparte tus fotos', cargando: 'Cargando…',
    hola: n => `¡Hola, ${n}!`,
    intro: 'Sube las fotos y los videos que tomes. Solo los novios podrán verlos.',
    elegir: 'Elegir fotos y videos', arrastra: 'o arrástralos hasta aquí', limite: mb => `Fotos de cualquier tamaño · videos de hasta ${mb} MB`,
    espera: 'En espera', subiendo: 'Subiendo…', listo: 'Subido', reintentar: 'Reintentar', quitar: 'Quitar',
    errores: {
      tamano: mb => `Muy pesado: el máximo es ${mb} MB`, tipo: 'Solo se aceptan fotos y videos', red: 'No se pudo subir. Revisa tu conexión.',
      limite: 'Llegaste al máximo de archivos para tu invitación', cerrado: 'Ya no se reciben fotos', codigo: 'Tu código ya no es válido'
    },
    subidas: n => (n === 1 ? 'Has subido 1 archivo. ¡Gracias por compartir!' : `Has subido ${n} archivos. ¡Gracias por compartir!`),
    pendientes: (a, n) => `Subidos ${a} de ${n}… no cierres esta página.`,
    codigo: 'Escribe el código de tu invitación', codigoAyuda: 'Son las 5 letras y números del final del enlace que te enviamos por WhatsApp (…?i=K7P2Q).',
    continuar: 'Continuar', noExiste: 'No encontramos ese código. Revísalo o abre el enlace de tu invitación.',
    desde: d => `Podrás subir tus fotos desde el ${d}. ¡Te esperamos!`, cerrada: 'Ya no se reciben fotos. ¡Gracias por acompañarnos!',
    sinHoja: 'Muy pronto podrás subir tus fotos aquí.', volver: 'Volver a la invitación'
  },
  confirmar: {
    titulo: 'Confirmar asistencia',
    pases: n => (n === 1 ? '1 pase' : `${n} pases`),
    personas: n => (n === 1 ? '1 persona' : `${n} personas`),
    // Tarjeta de la invitación
    confirmaste: (personas, pases) => `¡Gracias! Confirmaste **${personas}**${pases ? ` de ${pases}` : ''}.`,
    noVienes: 'Nos avisaste que no podrás venir. ¡Te vamos a extrañar!',
    pendiente: (pases, lim) => `Agradecemos que confirmes ${pases ? `tus ${pases}` : 'tu asistencia'} antes del ${lim}`,
    soloLectura: 'Esta invitación es personal. Para confirmar tu asistencia, ábrela desde el enlace que te enviamos por WhatsApp.',
    escribenos: 'Escríbenos', cambiar: 'Cambiar mi respuesta', aqui: 'Confirmar aquí', verPase: 'Ver mi pase QR',
    pronto: 'Muy pronto podrás confirmar aquí',
    // Página /confirmar: bienvenida
    casamos: '¡Nos casamos!', invita: 'Con mucha alegría te invitamos a celebrar nuestra boda y compartir un día inolvidable.',
    fecha: 'Fecha', hora: 'Hora', lugar: 'Lugar',
    fechaLarga: f => `${f.diaSemana} ${f.dia} de ${f.mes} de ${f.anio}`,
    para: n => `Invitación para **${n}**`,
    confirmo: 'Confirmo mi asistencia', noPodre: 'No podré asistir',
    // Formulario
    valida: p => `Esta invitación es válida para un máximo de **${p}**.`,
    podras: '¿Podrás acompañarnos?', si: 'Sí, asistiré', no: 'No podré ir',
    cuantas: '¿Cuántos pases usarán?',
    usaTodos: 'Usarán todos los pases de la invitación.', sobran: n => (n === 1 ? 'Quedará 1 pase sin usar.' : `Quedarán ${n} pases sin usar.`),
    lado: '¿De parte de quién vienes?',
    titular: '¿A nombre de quién estará el pase?', titularEj: 'Nombre y apellido',
    titularAyuda: 'Es la persona que mostrará el código QR en la entrada. El pase es personal: no lo compartas.',
    error: wa => `No pudimos guardar tu respuesta. Revisa tu conexión e inténtalo otra vez${wa ? ', o [escríbenos por WhatsApp]' : ''}.`,
    cerrado: (lim, wa) => `La confirmación cerró el ${lim}.${wa ? ' Si necesitas algo, [escríbenos por WhatsApp].' : ''}`,
    yaIngreso: 'Este pase ya se usó en la entrada: la respuesta ya no se puede cambiar.',
    enviando: 'Guardando…', enviar: 'Enviar mi respuesta', generar: 'Guardar y generar mi pase QR',
    // Pase
    confirmada: 'Asistencia confirmada', tuPase: 'Tu pase de ingreso', teEsperamos: '¡Te esperamos!', paseImagen: 'Pase de ingreso',
    qrAlt: 'Código QR de tu pase',
    fInvitacion: 'Invitación', fTitular: 'A nombre de', fLado: 'De parte de', fCupo: 'Pases', fEstado: 'Estado',
    cupo: (a, p) => `${a} de ${p}`, porIngresar: 'Pendiente de ingreso', ingresaron: n => `Ingresaron ${n}`,
    paseAyuda: 'Guarda tu pase y muéstralo en la entrada. Vale solo para las personas confirmadas.',
    descargar: 'Descargar mi pase QR',
    graciasAvisar: '¡Gracias por avisarnos!', guardadaNo: 'Guardamos tu respuesta. Te llevaremos en el corazón ese día.',
    siCambia: lim => `Si algo cambia, puedes volver a esta página hasta el ${lim}.`,
    motivo: 'Si quieres, cuéntanos por WhatsApp por qué no podrás acompañarnos (es opcional).', motivoBoton: 'Escribirnos por WhatsApp',
    cargando: 'Cargando tu invitación…', red: 'No pudimos consultar tu invitación. Revisa tu conexión y vuelve a intentarlo.',
    reintentar: 'Reintentar', atras: 'Atrás'
  },
  cierre: {
    soloAdultos: 'Solo adultos',
    adultos: ['Queremos que esta noche sea para celebrar y bailar sin prisas. Por eso hemos decidido que esta celebración sea solo para adultos.', 'Gracias por tu comprensión.'],
    teEsperamos: '¡Te esperamos!', dudas: '¿Tienes dudas? Escríbenos por WhatsApp'
  }
};

const zh = {
  lang: 'zh-Hans',
  nombreIdioma: '中文',
  eligeIdioma: '请柬语言',
  nav: {
    inicio: '首页', nosotros: '我们', fecha: '日期', lugares: '地点',
    itinerario: '流程', vestimenta: '着装', regalos: '礼物', fotos: '照片', confirmar: '回复',
    menu: '菜单', irA: '前往…', secciones: '栏目'
  },
  general: {
    cerrar: '关闭', fotoAnterior: '上一张', fotoSiguiente: '下一张', foto: n => `第${n}张`,
    fotoNovios: '新人照片', espacioReservado: '预留位置', verGrande: t => `查看大图：${t}`,
    pistaVarias: '左右滑动查看更多 · 双指缩放', pistaUna: '双指或双击放大',
    deTotal: (a, n) => `${a} / ${n}`
  },
  portada: {
    sup: '我们的婚礼', abrir: '打开请柬', toca: ['轻触印章', '打开请柬'],
    reservado: '我们为您预留了', paraTi: () => '个席位'
  },
  inicio: {
    pausar: '暂停歌曲', reproducir: '播放歌曲',
    bendicion: ['承蒙上帝与双方父母的祝福', '我们'],
    honor: '诚挚地邀请您参加我们的婚礼。', calendario: ['添加', '到', '日历'], tocar: '点击这里'
  },
  nosotros: { titulo: '我们', ciruelo: '梅花', conHanzi: false },
  fecha: {
    faltan: '倒计时', unidades: () => ['天', '小时', '分钟', '秒'],
    calendario: f => `${f.mesAnio}日历`, agendar: '添加到我的日历',
    dias: ['一', '二', '三', '四', '五', '六', '日'], granDia: '大喜之日'
  },
  lugares: {
    titulo: '仪式与婚宴', comoLlegar: '导航前往', fotoDe: n => `${n}的照片`, fotosDe: n => `${n}的照片`,
    fotoLugar: '场地照片',
    ruta: '从仪式到婚宴', rutaInfo: (km, min) => `${km}公里 · 驾车约${min}分钟`,
    abrirRuta: '在Google地图中查看路线', cargandoMapa: '地图加载中…'
  },
  itinerario: { titulo: '当日流程' },
  vestimenta: { evitar: '请避免以下颜色', ideas: '这里有一些搭配灵感：', verIdeas: '查看灵感', placa: ['着装', '要求'] },
  regalos: {
    qr: '二维码', escanea: '请用您的银行App扫描', qrAlt: '用于赠送礼金的二维码',
    descargar: '下载二维码', transferencia: '转账'
  },
  fotos: {
    titulo: '分享您的照片', texto: '我们想透过您的眼睛看见这场婚礼。请在这里上传您拍摄的照片和视频，只有我们能看到。',
    subir: '上传照片', pronto: '很快就可以在这里上传照片'
  },
  subir: {
    titulo: '分享您的照片', cargando: '加载中…',
    hola: n => `${n}，您好！`,
    intro: '请上传您拍摄的照片和视频，只有新人能看到。',
    elegir: '选择照片和视频', arrastra: '或将文件拖到此处', limite: mb => `照片不限大小 · 视频最大${mb} MB`,
    espera: '等待中', subiendo: '上传中…', listo: '已上传', reintentar: '重试', quitar: '移除',
    errores: {
      tamano: mb => `文件太大：最大${mb} MB`, tipo: '只能上传照片和视频', red: '上传失败，请检查网络。',
      limite: '您的请柬已达到上传数量上限', cerrado: '已停止接收照片', codigo: '您的代码已失效'
    },
    subidas: n => `您已上传${n}个文件。感谢您的分享！`,
    pendientes: (a, n) => `已上传${a}个，共${n}个……请不要关闭此页面。`,
    codigo: '请输入您的请柬代码', codigoAyuda: '就是我们通过WhatsApp发给您的链接末尾的5个字母和数字（…?i=K7P2Q）。',
    continuar: '继续', noExiste: '找不到这个代码。请检查，或打开您的请柬链接。',
    desde: d => `${d}起即可上传照片。期待您的光临！`, cerrada: '已停止接收照片。感谢您的到来！',
    sinHoja: '很快就可以在这里上传照片。', volver: '返回请柬'
  },
  confirmar: {
    titulo: '确认出席',
    pases: n => `${n}个席位`,
    personas: n => `${n}位`,
    confirmaste: (personas, pases) => `谢谢！您已确认**${personas}**出席${pases ? `（共${pases}）` : ''}。`,
    noVienes: '您已告知无法出席，我们会想念您的！',
    pendiente: (pases, lim) => `请于${lim}前确认${pases ? `您的${pases}` : '是否出席'}，谢谢！`,
    soloLectura: '本请柬为专属请柬。请通过我们在WhatsApp上发给您的链接打开，以确认出席。',
    escribenos: '联系我们', cambiar: '修改我的回复', aqui: '在此确认', verPase: '查看我的入场二维码',
    pronto: '很快就可以在这里确认出席',
    casamos: '我们结婚啦！', invita: '我们怀着喜悦的心情，诚邀您参加我们的婚礼，共度难忘的一天。',
    fecha: '日期', hora: '时间', lugar: '地点',
    fechaLarga: f => `${f.anio}年${f.numMes}月${f.dia}日 ${f.diaSemana}`,
    para: n => `致 **${n}**`,
    confirmo: '确认出席', noPodre: '无法出席',
    valida: p => `本请柬最多可供**${p}**出席。`,
    podras: '您能出席吗？', si: '我会出席', no: '无法出席',
    cuantas: '将使用几个席位？',
    usaTodos: '将使用请柬上的全部席位。', sobran: n => `将有${n}个席位空出。`,
    lado: '您是哪一方的宾客？',
    titular: '入场券登记在谁的名下？', titularEj: '姓名',
    titularAyuda: '即在入口出示二维码的人。入场券仅限本人使用，请勿转发。',
    error: wa => `未能保存您的回复，请检查网络后重试${wa ? '，或[通过WhatsApp联系我们]' : ''}。`,
    cerrado: (lim, wa) => `回复已于${lim}截止。${wa ? '如有需要，请[通过WhatsApp联系我们]。' : ''}`,
    yaIngreso: '此入场券已在入口使用，回复不能再修改。',
    enviando: '保存中…', enviar: '提交回复', generar: '保存并生成入场二维码',
    confirmada: '已确认出席', tuPase: '您的入场券', teEsperamos: '期待您的光临！', paseImagen: '入场券',
    qrAlt: '您的入场二维码',
    fInvitacion: '请柬', fTitular: '登记姓名', fLado: '宾客方', fCupo: '席位', fEstado: '状态',
    cupo: (a, p) => `${a} / ${p}`, porIngresar: '尚未入场', ingresaron: n => `已入场${n}位`,
    paseAyuda: '请保存入场券，并在入口出示。仅限已确认的人数使用。',
    descargar: '下载我的入场二维码',
    graciasAvisar: '谢谢您告知我们！', guardadaNo: '已保存您的回复。那一天，我们会把您放在心上。',
    siCambia: lim => `如有变动，可在${lim}前回到本页面修改。`,
    motivo: '如果愿意，可以通过WhatsApp告诉我们无法出席的原因（选填）。', motivoBoton: '通过WhatsApp联系我们',
    cargando: '正在加载您的请柬…', red: '无法查询您的请柬，请检查网络后重试。',
    reintentar: '重试', atras: '返回'
  },
  cierre: {
    soloAdultos: '仅限成人',
    adultos: ['我们希望这一晚能尽情欢庆、尽兴起舞，因此本次婚宴仅限成人出席。', '感谢您的理解。'],
    teEsperamos: '期待您的光临！', dudas: '有任何疑问？请通过WhatsApp联系我们'
  }
};

export const TEXTOS = { es, zh };
