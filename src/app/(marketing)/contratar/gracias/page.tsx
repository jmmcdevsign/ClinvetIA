import Link from "next/link"
import { GlassCard } from "@/components/ui/GlassCard"

export default function GraciasPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <GlassCard className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-3xl font-bold text-foreground">Pago recibido</h1>
        <p className="mt-3 text-muted-foreground">
          Tu clínica queda dada de alta en Clinvetia. Te escribimos a tu correo de facturación para configurar Vetia, tu agenda y tus usuarios.
        </p>
        <Link href="/" className="mt-6 inline-block underline">Volver a Clinvetia</Link>
      </GlassCard>
    </div>
  )
}
