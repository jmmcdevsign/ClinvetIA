import nodemailer from "nodemailer"
type BrevoAttachment = {
  name: string
  content: string
  contentType?: string
}

export async function sendBrevoEmail(params: {
  to: { email: string; name?: string }[]
  subject: string
  htmlContent: string
  attachments?: BrevoAttachment[]
  replyTo?: { email: string; name?: string }
  sender?: { email: string; name?: string }
}) {
  const apiKey = process.env.BREVO_API_KEY
  const senderEmail = process.env.BREVO_SENDER_EMAIL
  const senderName = process.env.BREVO_SENDER_NAME || "Clinvetia"

  if (!senderEmail) return { ok: false, error: "Sender email not configured" }
  if (!apiKey) {
    const fb = await sendFallbackEmail(params, { email: params.sender?.email || senderEmail, name: params.sender?.name || senderName })
    return fb.ok ? fb : { ok: false, error: `Brevo not configured; fallback: ${fb.error}` }
  }

  const body = {
    sender: {
      email: params.sender?.email || senderEmail,
      name: params.sender?.name || senderName,
    },
    to: params.to,
    subject: params.subject,
    htmlContent: params.htmlContent,
    attachment: params.attachments,
    replyTo: params.replyTo,
  }

  let lastError = "Brevo error"
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { accept: "application/json", "content-type": "application/json", "api-key": apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      })
      if (res.ok) return { ok: true }
      lastError = `Brevo ${res.status}: ${(await res.text()).slice(0, 300)}`
      if (res.status < 500 && res.status !== 429) break
    } catch (e) { lastError = e instanceof Error ? e.message : "Brevo network error" }
  }
  console.error("Brevo delivery failed, trying fallback", { error: lastError.slice(0, 200) })
  const fallback = await sendFallbackEmail(params, body.sender)
  return fallback.ok ? fallback : { ok: false, error: `${lastError}; fallback: ${fallback.error}` }
}

async function sendFallbackEmail(params:{to:{email:string;name?:string}[];subject:string;htmlContent:string;attachments?:BrevoAttachment[];replyTo?:{email:string}},sender:{email:string;name:string}){
 const resendKey=process.env.RESEND_API_KEY?.trim()
 if(resendKey){
  try{const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${resendKey}`,"Content-Type":"application/json"},body:JSON.stringify({from:`${sender.name} <${process.env.RESEND_FROM_EMAIL||sender.email}>`,to:params.to.map(x=>x.email),subject:params.subject,html:params.htmlContent,reply_to:params.replyTo?.email,attachments:params.attachments?.map(a=>({filename:a.name,content:a.content}))}),signal:AbortSignal.timeout(10_000)})
  if(r.ok)return{ok:true};console.error("Resend delivery failed, trying SMTP",{status:r.status})}catch(e){console.error("Resend delivery failed, trying SMTP",{error:e instanceof Error?e.message:"Resend error"})}
 }
 const host=process.env.MAIL_SMTP_HOST||process.env.MAIL_SHARED_SMTP_HOST
 const user=process.env.MAIL_SMTP_USER||process.env.MAIL_SHARED_SMTP_USER
 const pass=process.env.MAIL_SMTP_PASS||process.env.MAIL_SHARED_SMTP_PASS
 if(host&&user&&pass){
  try{const port=Number(process.env.MAIL_SMTP_PORT||465);const tx=nodemailer.createTransport({host,port,secure:port===465,auth:{user,pass}});await tx.sendMail({from:`"${sender.name}" <${sender.email}>`,to:params.to.map(x=>x.email),subject:params.subject,html:params.htmlContent,replyTo:params.replyTo?.email,attachments:params.attachments?.map(a=>({filename:a.name,content:Buffer.from(a.content,"base64"),contentType:a.contentType}))});return{ok:true}}catch(e){return{ok:false,error:e instanceof Error?e.message:"SMTP error"}}
 }
 return{ok:false,error:"no fallback configured (RESEND_API_KEY or MAIL_SMTP_*)"}
}
