import {afterEach,describe,expect,it,vi} from "vitest"
import {sendBrevoEmail} from "./brevo"
afterEach(()=>{vi.restoreAllMocks();delete process.env.RESEND_API_KEY})
describe("sendBrevoEmail fallback",()=>{
 it("usa Resend si Brevo falla",async()=>{
  process.env.BREVO_API_KEY="x";process.env.BREVO_SENDER_EMAIL="info@clinvetia.com";process.env.RESEND_API_KEY="y"
  vi.spyOn(console,"error").mockImplementation(()=>{})
  const f=vi.spyOn(globalThis,"fetch").mockResolvedValueOnce(new Response("inactive",{status:401})).mockResolvedValueOnce(new Response("{}",{status:200}))
  await expect(sendBrevoEmail({to:[{email:"a@b.com"}],subject:"Cita",htmlContent:"<p>ok</p>",attachments:[{name:"c.ics",content:"eA=="}]})).resolves.toEqual({ok:true})
  expect(f).toHaveBeenCalledTimes(2);expect(String(f.mock.calls[1][0])).toContain("resend")
 })
 it("informa causa si no hay fallback",async()=>{
  process.env.BREVO_API_KEY="x";process.env.BREVO_SENDER_EMAIL="info@clinvetia.com";delete process.env.MAIL_SMTP_HOST
  vi.spyOn(console,"error").mockImplementation(()=>{});vi.spyOn(globalThis,"fetch").mockResolvedValue(new Response("inactive",{status:401}))
  const r=await sendBrevoEmail({to:[{email:"a@b.com"}],subject:"Cita",htmlContent:"ok"});expect(r.ok).toBe(false);expect(r.error).toContain("401")
 })
})
