import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contratar Clinvetia",
  description: "Alta de tu clínica en Clinvetia: Piloto 149 €/mes o Estándar 297 €/mes, IVA no incluido, sin permanencia.",
  robots: { index: false, follow: true },
}

export default function ContratarLayout({ children }: { children: React.ReactNode }) {
  return children
}
