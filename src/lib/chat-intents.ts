function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
}

function hasPositiveBookingIntent(normalized: string) {
  if (/\b(vamos a reservar|voy a reservar|queremos reservar|prefiero reservar|mejor reservar|reservemos|lets book|let's book|we want to book)\b/i.test(normalized)) {
    return true
  }

  if (/\bquiero reservar\b/i.test(normalized) && !/\bno quiero reservar\b/i.test(normalized)) {
    return true
  }

  if (/\bi want to book\b/i.test(normalized) && !/\bi do not want to book\b/i.test(normalized) && !/\bi don't want to book\b/i.test(normalized)) {
    return true
  }

  return false
}

const ROI_NOUN = "(?:calculadora(?:\\s+roi)?|calculator|roi)"
const ROI_LOST_BEFORE =
  "(?:(?:he|hemos|se me ha|se me|la he|lo he)\\s+(?:perdido|extraviado|cerrado)|perdi|perdimos|cerre|se me cerro|no\\s+(?:la\\s+|lo\\s+)?(?:encuentro|veo)|donde\\s+esta|no\\s+se\\s+donde\\s+esta|i\\s+(?:lost|closed)|i\\s+(?:can'?t|cannot)\\s+find|where\\s+is)"
const ROI_LOST_AFTER =
  "(?:(?:esta|se ha|se me ha)\\s+(?:perdid[ao]|extraviad[ao]|cerrad[ao])|desaparec\\w*|se\\s+(?:me\\s+)?(?:ha\\s+)?(?:cerrado|cerro)|no\\s+(?:aparece|se ve|esta|sale)|is\\s+(?:lost|gone|missing)|disappeared|closed)"

export function lostRoiCalculator(text: string) {
  const normalized = normalizeText(text)
  if (/\b(cuanto|cuanta|how much)\b[^.!?]{0,40}\b(pierdo|perdemos|perdida|lost|lose|losing)\b/i.test(normalized)) {
    return false
  }
  const lostBefore = new RegExp(`\\b${ROI_LOST_BEFORE}\\b[^.!?]{0,40}?\\b${ROI_NOUN}\\b`, "i")
  const lostAfter = new RegExp(`\\b${ROI_NOUN}\\b[^.!?]{0,40}?\\b${ROI_LOST_AFTER}\\b`, "i")
  return lostBefore.test(normalized) || lostAfter.test(normalized)
}

export function lostRoiReference(text: string) {
  const normalized = normalizeText(text)
  return /\b(la he perdido|lo he perdido|se me ha perdido|se me ha cerrado|la cerre|la he cerrado|no la encuentro|no la veo|donde esta|i lost it|i closed it|it disappeared|it closed|can't find it|cannot find it)\b/i.test(
    normalized,
  )
}

export function completedRoiCalculator(text: string) {
  const normalized = normalizeText(text)
  return (
    new RegExp(
      `\\b(?:ya\\s+)?(?:hice|he hecho|complete|he completado|termine|he terminado|rellene|he rellenado|i\\s+(?:did|completed|finished))\\b[^.!?]{0,30}?\\b${ROI_NOUN}\\b`,
      "i",
    ).test(normalized) ||
    new RegExp(`\\b${ROI_NOUN}\\b[^.!?]{0,20}?\\b(?:hecho|listo|completado|terminado|done|completed|finished)\\b`, "i").test(normalized)
  )
}

export function wantsRoiCalculator(text: string) {
  const normalized = normalizeText(text)
  if (/\b(explica|explicame|como funciona|what is|how does)\b/i.test(normalized)) {
    return false
  }
  if (lostRoiCalculator(text)) {
    return true
  }
  const asksToOpen =
    /\b(abre|abrir|abrirme|abreme|reabre|reabrir|vuelve a abrir|open|reopen|show)\b/i.test(normalized) ||
    /\b(de nuevo|otra vez|again|back)\b/i.test(normalized)
  const mentionsCalculator = /\b(calculadora|calculator|roi)\b/i.test(normalized)

  return mentionsCalculator && asksToOpen
}

export function detectChatIntents(text: string) {
  const normalized = normalizeText(text)
  const deniesCancel = /\b(no|dont|don't|do not)\b.{0,20}\b(cancelar|cancel)\b/i.test(normalized)
  const deniesReschedule = /\b(no|dont|don't|do not)\b.{0,25}\b(reagend\w*|reprogram\w*|reschedule|change appointment)\b/i.test(normalized)
  const deniesBook =
    !hasPositiveBookingIntent(normalized) &&
    /\b(no|dont|don't|do not)\b.{0,20}\b(reservar|book|agendar|appointment)\b/i.test(normalized)
  const hasMoveToDayPhrase =
    /\b(pasala al|pasala para|moverla a|moverla para|mover la de|cambiar la de|mueveme la del|muéveme la del)\b.{0,20}\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo|manana|pasado manana)\b/i.test(normalized)

  const wantsCancel =
    !deniesCancel &&
    /\b(cancelar|cancelarla|cancelarlo|canceladme|cancela|anular|anula|anulala|dar de baja|borra mi demo|borra la demo|borra mi cita|borra la de mi companero|borrar la de mi companero|elimina mi cita|quita mi cita|quitamela|quitame la|quítame la|quitamela ya|canceladme eso|cancel|cancellation)\b/i.test(normalized)
  const wantsReschedule =
    !deniesReschedule &&
    (/\b(reagend\w*|reprogram\w*|cambiar hora|cambiar cita|cambiar una cita|cambiar la de otra persona|cambiamela|cambiamela|otro horario|mover cita|mover mi cita|mover la cita|mover la demo|mover la de|mover la del|muevemela|muevela|mueveme la|muéveme la|move it|cambiar la demo de hora|cambiar la hora de la demo|aplazar|aplazarla|aplazar mi cita|pasarla a otro dia|pasarla a otro día|reschedule|change time|change appointment|another slot)\b/i.test(normalized) ||
      hasMoveToDayPhrase)
  const wantsBooking =
    !deniesBook && /\b(reservar|reserva|cita|agendar|agenda|book|booking|appointment|schedule|calendario|calendar|horario|horarios|slot|slots|demo|demostracion|demostración)\b/i.test(normalized)

  return { wantsBooking, wantsReschedule, wantsCancel }
}
