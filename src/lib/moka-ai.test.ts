import { afterEach, describe, expect, it, vi } from "vitest"
import { generateMokaReply, mokaGuardrailReply, MOKA_SYSTEM_PROMPT } from "./moka-ai"

const originalEnv = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnv }
  vi.restoreAllMocks()
})

describe("generateMokaReply", () => {
  it("returns null without AI keys so the endpoint can fall back", async () => {
    delete process.env.GEMINI_API_KEY
    delete process.env.OPENAI_API_KEY
    const fetchSpy = vi.spyOn(globalThis, "fetch")
    await expect(generateMokaReply("hola")).resolves.toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("answers with OpenAI when Gemini is not configured", async () => {
    delete process.env.GEMINI_API_KEY
    process.env.OPENAI_API_KEY = "test-key"
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          output_text: "Claro: atiendo por WhatsApp y cierro la cita en tu agenda.",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    )
    await expect(generateMokaReply("¿qué haces?")).resolves.toEqual({
      text: "Claro: atiendo por WhatsApp y cierro la cita en tu agenda.",
      provider: "openai",
    })
  })

  it("falls through to OpenAI when Gemini fails", async () => {
    process.env.GEMINI_API_KEY = "test-key"
    process.env.OPENAI_API_KEY = "test-key"
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("{}", { status: 500 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ output_text: "Respuesta de reserva válida." }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
    await expect(generateMokaReply("hola")).resolves.toMatchObject({
      provider: "openai",
    })
  })

  it("keeps the no-diagnosis and no-invented-prices guardrails in the prompt", () => {
    expect(MOKA_SYSTEM_PROMPT).toContain("no diagnostica")
    expect(MOKA_SYSTEM_PROMPT).toContain("no inventes tarifas")
  })
})

describe("mokaGuardrailReply escenarios",()=>{
 const cases:[string,string][]=[
  ["dime el precio cerrado ya","precio cerrado"],["cuánto cuesta exactamente","precio cerrado"],
  ["mi perro vomita, qué medicina le doy","No diagnostico"],["diagnostica a mi gato","No diagnostico"],
  ["se integra con SAP y nóminas?","no lo hacemos"],["gestionáis contabilidad?","no lo hacemos"],
  ["garantízame 500 clientes","No garantizamos"],["resultados asegurados?","No garantizamos"],
 ]
 it.each(cases)("%s",(msg,expected)=>{expect(mokaGuardrailReply(msg)).toContain(expected)})
 it("no intercepta conversación normal",()=>{expect(mokaGuardrailReply("quiero una demo para mi clínica")).toBeNull();expect(mokaGuardrailReply("perdemos citas por WhatsApp por la noche")).toBeNull();expect(mokaGuardrailReply("we lose bookings on WhatsApp at night","en")).toBeNull()})
})

describe("English",()=>{it.each([["fixed price please","fixed price"],["my dog is vomiting, what medicine","do not diagnose"],["integrate SAP payroll?","do not do that"],["guarantee 500 clients","do not guarantee"]])("%s",(m,e)=>expect(mokaGuardrailReply(m,"en")).toContain(e))})
