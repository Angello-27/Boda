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
    elegir: 'Elegir fotos y videos', limite: mb => `Fotos de cualquier tamaño · videos de hasta ${mb} MB`,
    espera: 'En espera', subiendo: 'Subiendo…', listo: 'Subido', reintentar: 'Reintentar', quitar: 'Quitar',
    errores: {
      tamano: mb => `Muy pesado: el máximo es ${mb} MB`, tipo: 'Solo se aceptan fotos y videos', red: 'No se pudo subir. Revisa tu conexión.',
      limite: 'Llegaste al máximo de archivos para tu invitación', cerrado: 'Ya no se reciben fotos', codigo: 'Tu código ya no es válido'
    },
    subidas: n => (n === 1 ? 'Has subido 1 archivo. ¡Gracias por compartir!' : `Has subido ${n} archivos. ¡Gracias por compartir!`),
    pendientes: (a, n) => `Subiendo ${a} de ${n}… no cierres esta página.`,
    codigo: 'Escribe el código de tu invitación', codigoAyuda: 'Son las 5 letras y números del final del enlace que te enviamos por WhatsApp (…?i=K7P2Q).',
    continuar: 'Continuar', noExiste: 'No encontramos ese código. Revísalo o abre el enlace de tu invitación.',
    desde: d => `Podrás subir tus fotos desde el ${d}. ¡Te esperamos!`, cerrada: 'Ya no se reciben fotos. ¡Gracias por acompañarnos!',
    sinHoja: 'Muy pronto podrás subir tus fotos aquí.', volver: 'Volver a la invitación'
  },
  confirmar: {
    titulo: 'Confirmar asistencia',
    pases: n => (n === 1 ? '1 pase' : `${n} pases`),
    personas: n => (n === 1 ? '1 persona' : `${n} personas`),
    tuNombre: 'Tu nombre y apellido',
    podras: '¿Podrás acompañarnos?', si: 'Sí, asistiré', no: 'No podré ir',
    cuantas: '¿Cuántas personas vendrán?', tuInvitacion: p => `Tu invitación es para ${p}.`,
    mensaje: 'Un mensaje para los novios', opcional: '(opcional)',
    error: wa => `No pudimos guardar tu respuesta. Revisa tu conexión e inténtalo otra vez${wa ? ', o [escríbenos por WhatsApp]' : ''}.`,
    cerrado: (lim, wa) => `La confirmación cerró el ${lim}.${wa ? ' Si necesitas algo, [escríbenos por WhatsApp].' : ''}`,
    enviando: 'Enviando…', enviar: 'Enviar mi respuesta',
    confirmaste: (personas, pases) => `¡Gracias! Confirmaste **${personas}**${pases ? ` de ${pases}` : ''}.`,
    confirmasteNombre: (nombre, personas) => `¡Gracias, ${nombre}! Confirmaste **${personas}**.`,
    noVienes: 'Nos avisaste que no podrás venir. ¡Te vamos a extrañar!',
    pendiente: (pases, lim) => `Agradecemos que confirmes ${pases ? `tus ${pases}` : 'tu asistencia'} antes del ${lim}`,
    escribenos: 'Escríbenos', cambiar: 'Cambiar mi respuesta', aqui: 'Confirmar aquí',
    teEsperamos: '¡Te esperamos!', graciasAvisar: '¡Gracias por avisarnos!',
    guardadaSi: p => `Guardamos tu respuesta: ${p}.`, guardadaNo: 'Guardamos tu respuesta. Te llevaremos en el corazón ese día.',
    siCambia: lim => `Si algo cambia, puedes volver a esta invitación hasta el ${lim}.`,
    listo: 'Listo', para: n => `Invitación para **${n}**`, pronto: 'Muy pronto podrás confirmar aquí'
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
    elegir: '选择照片和视频', limite: mb => `照片不限大小 · 视频最大${mb} MB`,
    espera: '等待中', subiendo: '上传中…', listo: '已上传', reintentar: '重试', quitar: '移除',
    errores: {
      tamano: mb => `文件太大：最大${mb} MB`, tipo: '只能上传照片和视频', red: '上传失败，请检查网络。',
      limite: '您的请柬已达到上传数量上限', cerrado: '已停止接收照片', codigo: '您的代码已失效'
    },
    subidas: n => `您已上传${n}个文件。感谢您的分享！`,
    pendientes: (a, n) => `正在上传第${a}个，共${n}个……请不要关闭此页面。`,
    codigo: '请输入您的请柬代码', codigoAyuda: '就是我们通过WhatsApp发给您的链接末尾的5个字母和数字（…?i=K7P2Q）。',
    continuar: '继续', noExiste: '找不到这个代码。请检查，或打开您的请柬链接。',
    desde: d => `${d}起即可上传照片。期待您的光临！`, cerrada: '已停止接收照片。感谢您的到来！',
    sinHoja: '很快就可以在这里上传照片。', volver: '返回请柬'
  },
  confirmar: {
    titulo: '确认出席',
    pases: n => `${n}个席位`,
    personas: n => `${n}位`,
    tuNombre: '您的姓名',
    podras: '您能出席吗？', si: '我会出席', no: '无法出席',
    cuantas: '将有几位出席？', tuInvitacion: p => `您的请柬可供${p}出席。`,
    mensaje: '给新人的祝福', opcional: '（选填）',
    error: wa => `未能保存您的回复，请检查网络后重试${wa ? '，或[通过WhatsApp联系我们]' : ''}。`,
    cerrado: (lim, wa) => `回复已于${lim}截止。${wa ? '如有需要，请[通过WhatsApp联系我们]。' : ''}`,
    enviando: '发送中…', enviar: '提交回复',
    confirmaste: (personas, pases) => `谢谢！您已确认**${personas}**出席${pases ? `（共${pases}）` : ''}。`,
    confirmasteNombre: (nombre, personas) => `谢谢您，${nombre}！您已确认**${personas}**出席。`,
    noVienes: '您已告知无法出席，我们会想念您的！',
    pendiente: (pases, lim) => `请于${lim}前确认${pases ? `您的${pases}` : '是否出席'}，谢谢！`,
    escribenos: '联系我们', cambiar: '修改我的回复', aqui: '在此确认',
    teEsperamos: '期待您的光临！', graciasAvisar: '谢谢您告知我们！',
    guardadaSi: p => `已保存您的回复：${p}出席。`, guardadaNo: '已保存您的回复。那一天，我们会把您放在心上。',
    siCambia: lim => `如有变动，可在${lim}前回到本请柬修改。`,
    listo: '好的', para: n => `致 **${n}**`, pronto: '很快就可以在这里确认出席'
  },
  cierre: {
    soloAdultos: '仅限成人',
    adultos: ['我们希望这一晚能尽情欢庆、尽兴起舞，因此本次婚宴仅限成人出席。', '感谢您的理解。'],
    teEsperamos: '期待您的光临！', dudas: '有任何疑问？请通过WhatsApp联系我们'
  }
};

export const TEXTOS = { es, zh };
