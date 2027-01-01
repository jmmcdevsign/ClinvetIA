"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/GlassCard"
import { PLAN_LIMITS, isPlanId } from "@/lib/plans"

function ContratarForm() {
  const params = useSearchParams()
  const planParam = params.get("plan")
  const plan = isPlanId(planParam) ? planParam : "piloto"
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, clinicName: form.get("clinicName"), email: form.get("email"), taxId: form.get("taxId") }),
    })
    const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string }
    if (data.url) {
      window.location.href = data.url
      return
    }
    setLoading(false)
    setError(data.message || "No se pudo iniciar el pago. Escríbenos a info@clinvetia.com.")
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <GlassCard className="mx-auto max-w-xl p-8">
        <h1 className="text-3xl font-bold text-foreground">Contratar Clinvetia {plan === "piloto" ? "Piloto" : "Estándar"}</h1>
        <p className="mt-2 text-muted-foreground">
          {PLAN_LIMITS[plan].priceEurPerMonth} €/mes, IVA no incluido, sin permanencia. Pago seguro con Stripe; la factura se emite con los datos fiscales de tu clínica.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm text-foreground">
            Nombre de la clínica
            <input name="clinicName" required minLength={2} className="rounded-lg border border-border bg-background px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-foreground">
            Correo de facturación
            <input name="email" type="email" required className="rounded-lg border border-border bg-background px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-foreground">
            NIF/CIF
            <input name="taxId" required minLength={5} className="rounded-lg border border-border bg-background px-3 py-2" />
          </label>
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" size="lg" disabled={loading} className="cursor-pointer">
            {loading ? "Redirigiendo a Stripe…" : "Pagar con Stripe"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Al contratar aceptas los <a href="/terms" className="underline">términos B2B</a>. Puedes cancelar cuando quieras; el acceso sigue hasta el fin del periodo pagado.
          </p>
        </form>
      </GlassCard>
    </div>
  )
}

export default function ContratarPage() {
  return (
    <Suspense>
      <ContratarForm />
    </Suspense>
  )
}
