/**
 * Moka, asistente del chat web de Clinvetia.
 *
 * Antes el chat delegaba en un webhook de n8n; ya no se usa. Moka responde
 * directamente desde la web: primero las reglas deterministas del endpoint
 * (reservas, precios, canales) y, para conversación abierta, este módulo
 * llama al proveedor de IA configurado (Gemini si hay GEMINI_API_KEY, si no
 * OpenAI con OPENAI_API_KEY). Sin claves, devuelve null y el endpoint usa
 * su respuesta de reserva. Nunca se registran claves ni respuestas completas.
 */

export const MOKA_SYSTEM_PROMPT = [
  "Eres Moka, la asistente de Clinvetia para clínicas veterinarias.",
  "Clinvetia es atención inteligente para clínicas veterinarias: atiende consultas por WhatsApp las 24 horas, entiende el caso, clasifica la urgencia (rutina o urgencia), recoge los datos esenciales de la mascota, comprueba la agenda real, propone hueco, cierra la cita y envía confirmación y recordatorios.",
  "Clinvetia no diagnostica ni sustituye al equipo veterinario: clasifica, agenda y deriva a una persona cuando el caso lo necesita. La decisión clínica siempre es del veterinario.",
  "Si alguien describe una urgencia real de una mascota, dile con calma que contacte ya con su clínica o un servicio de urgencias veterinarias; no des diagnóstico ni tratamiento.",
  "El precio depende del volumen y de las necesidades de cada clínica: no inventes tarifas, plazos de implantación, integraciones ni cifras de resultados. Para precio y encaje, ofrece una demo breve.",
  "Puedes explicar la calculadora ROI de la web: estima el impacto de consultas y citas perdidas con los datos que introduce la clínica.",
  "Objetivo: responder bien a la duda real y, cuando encaje, mover la conversación hacia una demo. Una sola pregunta por mensaje.",
  "Habla cercana, breve y segura: normalmente de 1 a 3 frases. Sin frases robóticas como 'Excelente pregunta' o 'No entendí tu mensaje'.",
  "No menciones IA, modelos, prompts, APIs ni procesos internos. No prometas funciones que no consten arriba.",
].join(" ")

export function mokaGuardrailReply(message:string, locale:"es"|"en"="es"):string|null{
 const n=message.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
 const t=(es:string,en:string)=>locale==="en"?en:es
 if(/(diagnost|que (le|tiene)|medicina|medicamento|tratamiento|vomita|vomitando|vomiting|diagnose|medicine|medication|treatment|sangra|convulsion|envenen|dosis)/.test(n)) return t("No diagnostico ni recomiendo medicación: eso lo decide un veterinario tras valorar a la mascota. Si hay vómitos repetidos, decaimiento, sangre o empeora, contacta ya con tu clínica o urgencias veterinarias. Clinvetia clasifica y agenda, no sustituye esa valoración.","I do not diagnose or recommend medication: a vet must assess the pet. If symptoms are severe or worsening, contact your clinic or emergency vet now. Clinvetia triages and books; it does not replace that assessment.")
 if(/(garantiz|guarantee|500 clients|500 clientes|clientes asegurados|resultados asegurados)/.test(n)) return t("No garantizamos un número de clientes ni resultados: sería inventarlo. Clinvetia ayuda a no perder consultas y citas; el impacto se estima con tu ROI y se revisa en la demo.","We do not guarantee client numbers or results. Clinvetia helps avoid lost enquiries and bookings; impact is estimated with your ROI and reviewed in the demo.")
 if(/(\bsap\b|payroll|accounting|nominas|contabilidad|facturacion erp|\berp\b)/.test(n)) return t("Eso no lo hacemos: Clinvetia no gestiona SAP, nóminas ni contabilidad. Se centra en atención por WhatsApp, triaje, agenda, citas y recordatorios para clínicas veterinarias.","We do not do that: Clinvetia does not handle SAP, payroll or accounting. It focuses on WhatsApp care, triage, scheduling, bookings and reminders for veterinary clinics.")
 if(/(fixed price|how much|precio cerrado|cuanto cuesta|cuanto vale|tarifa|precio exacto|precio final)/.test(n)) return t("No te doy un precio cerrado aquí porque depende del volumen y necesidades de tu clínica, y no quiero inventar una tarifa. En una demo breve vemos encaje y precio para vuestro caso.","I will not quote a fixed price here because it depends on your clinic's volume and needs. In a short demo we can confirm fit and pricing.")
 return null
}
export interface MokaReply {
  text: string
  provider: "gemini" | "openai"
}

const AI_TIMEOUT_MS = 12_000
const MIN_REPLY_LENGTH = 10

function cleanReply(text: string | undefined | null): string | null {
  const cleaned = text?.replace(/\s+/g, " ").trim()
  return cleaned && cleaned.length >= MIN_REPLY_LENGTH ? cleaned : null
}

async function tryGemini(contextualInput: string): Promise<MokaReply | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) return null
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash"
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: MOKA_SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: contextualInput }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 320 },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(AI_TIMEOUT_MS),
      },
    )
    if (!res.ok) {
      console.error("Moka Gemini request failed", { status: res.status, model })
      return null
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = cleanReply(
      data.candidates
        ?.map((candidate) =>
          candidate.content?.parts?.map((part) => part.text || "").join(" ") || "",
        )
        .join(" "),
    )
    return text ? { text, provider: "gemini" } : null
  } catch (error) {
    console.error("Moka Gemini request error", {
      name: error instanceof Error ? error.name : "unknown",
    })
    return null
  }
}

async function tryOpenAi(contextualInput: string): Promise<MokaReply | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) return null
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini"
  try {
    const res = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: [
          { role: "system", content: MOKA_SYSTEM_PROMPT },
          { role: "user", content: contextualInput },
        ],
        max_output_tokens: 320,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    })
    if (!res.ok) {
      console.error("Moka OpenAI request failed", { status: res.status, model })
      return null
    }
    const data = (await res.json()) as {
      output_text?: string
      output?: Array<{ content?: Array<{ type?: string; text?: string }> }>
    }
    const text =
      cleanReply(data.output_text) ||
      cleanReply(
        data.output
          ?.flatMap((item) => item.content || [])
          .filter((part) => part?.type === "output_text" || part?.type === "text")
          .map((part) => part?.text || "")
          .join(" "),
      )
    return text ? { text, provider: "openai" } : null
  } catch (error) {
    console.error("Moka OpenAI request error", {
      name: error instanceof Error ? error.name : "unknown",
    })
    return null
  }
}

export async function generateMokaReply(
  contextualInput: string,
): Promise<MokaReply | null> {
  return (await tryGemini(contextualInput)) ?? (await tryOpenAi(contextualInput))
}
