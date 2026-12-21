/* Textos fijos de la invitación en cada idioma (lo que no sale de boda.json).
   - Chino: simplificado (zh-Hans), como los nombres de la lista de invitados.
   - En los textos con formato, **así** va en negrita y [así] es el enlace de WhatsApp (ver <Rico>). */

const es = {
  lang: 'es',
  nombreIdioma: 'Español',
  eligeIdioma: 'Idioma de la invitación',
  nav: {
    inicio: 'Inicio', nosotros: 'Nosotros', historia: 'Historia', fecha: 'Fecha', lugares: 'Lugares',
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
    honor: 'Tenemos el honor de invitarte a nuestra boda.', calendario: ['Añádelo', 'a tu', 'calendario']
  },
  nosotros: { titulo: 'Nosotros', ciruelo: 'La flor del ciruelo', conHanzi: true },
  historia: { titulo: 'Nuestra historia', verGrande: t => `Ver en grande: ${t}` },
  fecha: {
    faltan: 'Faltan', unidades: d => [d === 1 ? 'Día' : 'Días', 'Horas', 'Minutos', 'Segundos'],
    calendario: f => `Calendario de ${f.mesAnio.replace(' ', ' de ')}`,
    dias: ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'], granDia: 'El gran día'
  },
  lugares: {
    titulo: 'Ceremonia y recepción', comoLlegar: 'Cómo llegar', fotoDe: n => `Foto de ${n}`, fotosDe: n => `Fotos de ${n}`,
    fotoLugar: 'Foto del lugar'
  },
  itinerario: { titulo: 'Horario del día' },
  vestimenta: { evitar: 'Tonos que no recomendamos', ideas: 'Te dejamos algunas ideas aquí:', verIdeas: 'Ver ideas', placa: ['Código', 'de', 'vestimenta'] },
  regalos: {
    qr: 'Código QR', escanea: 'Escanéalo desde la aplicación de tu banco', qrAlt: 'Código QR para enviar tu regalo',
    descargar: 'Descargar el código QR', transferencia: 'Transferencia'
  },
  fotos: {
    titulo: 'Comparte tus fotos', texto: 'Queremos ver la boda a través de tus ojos. Sube aquí las fotos y los videos que tomes ese día.',
    subir: 'Subir fotos', pronto: 'Pronto habilitaremos la carpeta para subir fotos'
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
    inicio: '首页', nosotros: '我们', historia: '故事', fecha: '日期', lugares: '地点',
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
    honor: '诚挚地邀请您参加我们的婚礼。', calendario: ['添加', '到', '日历']
  },
  nosotros: { titulo: '我们', ciruelo: '梅花', conHanzi: false },
  historia: { titulo: '我们的故事', verGrande: t => `查看大图：${t}` },
  fecha: {
    faltan: '倒计时', unidades: () => ['天', '小时', '分钟', '秒'],
    calendario: f => `${f.mesAnio}日历`,
    dias: ['一', '二', '三', '四', '五', '六', '日'], granDia: '大喜之日'
  },
  lugares: {
    titulo: '仪式与婚宴', comoLlegar: '导航前往', fotoDe: n => `${n}的照片`, fotosDe: n => `${n}的照片`,
    fotoLugar: '场地照片'
  },
  itinerario: { titulo: '当日流程' },
  vestimenta: { evitar: '请避免以下颜色', ideas: '这里有一些搭配灵感：', verIdeas: '查看灵感', placa: ['着装', '要求'] },
  regalos: {
    qr: '二维码', escanea: '请用您的银行App扫描', qrAlt: '用于赠送礼金的二维码',
    descargar: '下载二维码', transferencia: '转账'
  },
  fotos: {
    titulo: '分享您的照片', texto: '我们想透过您的眼睛看见这场婚礼。请在这里上传您当天拍摄的照片和视频。',
    subir: '上传照片', pronto: '上传照片的文件夹即将开放'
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
