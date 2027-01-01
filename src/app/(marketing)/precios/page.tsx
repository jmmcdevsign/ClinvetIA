import Link from "next/link"
import { ArrowRight, CheckCircle2, Crown, Heart, Languages, PawPrint, ShieldCheck, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/GlassCard"
import { Icon } from "@/components/ui/icon"
import { TranslatableText } from "@/components/providers/translation-skeleton"
import { pricingBreadcrumbSchema, pricingFaqSchema, pricingFaqs, pricingPlans, pricingSchema, type PricingPlan } from "@/lib/pricing"
import { cn } from "@/lib/utils"

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Sin permanencia",
    description: "Cancela cuando quieras",
  },
  {
    icon: Languages,
    title: "Soporte en español",
    description: "Te atendemos en tu idioma",
  },
  {
    icon: PawPrint,
    title: "Pensado para clínicas",
    description: "Hecho para clínicas veterinarias",
  },
] as const

function PlanCard({ plan }: { plan: PricingPlan }) {
  const card = (
    <GlassCard
      variant={plan.featured ? "secondary" : "default"}
      className={cn("flex h-full flex-col p-8", plan.featured && "pricing-featured-card rounded-[calc(1rem-2px)]")}
    >
      <div className="flex items-center justify-between gap-3">
        <Badge
          variant={plan.featured ? "featured" : "primary"}
          className={cn("text-sm uppercase", plan.featured && "font-bold")}
        >
          {plan.featured ? <Icon icon={Crown} size="sm" aria-hidden /> : null}
          <TranslatableText text={plan.badge} />
        </Badge>
        {plan.featured ? <Icon icon={Heart} size="lg" variant="secondary" className="pricing-featured-heart" aria-hidden /> : null}
      </div>

      <h2 className="mt-6 text-4xl font-bold tracking-tight text-foreground">
        <TranslatableText text={plan.name} />
      </h2>
      <p className="mt-3 min-h-12 text-base leading-relaxed text-muted-foreground">
        <TranslatableText text={plan.description} />
      </p>

      <dl className="mt-5 flex flex-col gap-3 rounded-xl border border-border/60 p-4 text-sm leading-relaxed">
        <div>
          <dt className="font-semibold uppercase tracking-wide text-foreground">
            <TranslatableText text="Para quién" />
          </dt>
          <dd className="mt-1 text-muted-foreground">
            <TranslatableText text={plan.forWho} />
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wide text-foreground">
            <TranslatableText text="La diferencia" />
          </dt>
          <dd className="mt-1 text-muted-foreground">
            <TranslatableText text={plan.difference} />
          </dd>
        </div>
      </dl>

      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="text-5xl font-bold tracking-tight text-foreground">
          {plan.priceEurPerMonth}€
        </span>
        <span className="text-base text-muted-foreground">
          /<TranslatableText text="mes" />
        </span>
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground">
        <TranslatableText text="IVA no incluido. Sin permanencia." />
      </p>

      <ul className="mt-7 flex flex-col gap-3.5 border-t border-border/60 pt-7">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-base text-foreground/90">
            <Icon
              icon={CheckCircle2}
              size="default"
              variant={plan.featured ? "secondary" : "primary"}
              className={cn("mt-0.5 shrink-0", plan.featured && "pricing-featured-check")}
              aria-hidden
            />
            <TranslatableText text={feature} />
          </li>
        ))}
      </ul>
      {plan.excluded.length > 0 ? (
        <ul className="mt-3.5 flex flex-col gap-3.5">
          {plan.excluded.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-base text-muted-foreground">
              <Icon icon={XCircle} size="default" variant="muted" className="mt-0.5 shrink-0" aria-hidden />
              <TranslatableText text={item} />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto flex flex-col gap-3 pt-9">
        <Button
          variant={plan.featured ? "secondary" : "default"}
          size="lg"
          className={cn("w-full", plan.featured && "pricing-featured-cta")}
          asChild
        >
          <Link href="/demo" aria-label={`Reservar demo del plan ${plan.name}`}>
            <TranslatableText text="Reservar demo" />
            <Icon icon={ArrowRight} size="sm" aria-hidden />
          </Link>
        </Button>
        <Button variant="outline" size="lg" className="w-full cursor-pointer" asChild>
          <Link href={`/contratar?plan=${plan.id}`} aria-label={`Contratar plan ${plan.name}`}>
            <TranslatableText text="Contratar" />
          </Link>
        </Button>
      </div>
    </GlassCard>
  )

  if (!plan.featured) return card

  return (
    <div className="pricing-featured-frame rounded-2xl p-[2px]">
      {card}
    </div>
  )
}

export default function PreciosPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingBreadcrumbSchema()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingFaqSchema()) }}
      />

      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <Badge variant="secondary" className="text-sm">
            <Icon icon={Heart} size="sm" variant="secondary" aria-hidden />
            <TranslatableText text="Para clínicas que quieren crecer" />
          </Badge>
          <h1 className="mt-5 text-5xl font-bold tracking-tight text-foreground md:text-6xl">
            <TranslatableText text="Precios del software veterinario con IA" />
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            <TranslatableText text="Piloto es limitado, para validar. Estándar es completo, para el día a día. Sin permanencia." />
          </p>
          <div
            aria-hidden
            className="mx-auto mt-6 h-1 w-56 rounded-full bg-gradient-to-r from-secondary via-accent to-primary"
          />
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 md:items-stretch">
          {pricingPlans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

        <section aria-labelledby="diferencia-planes" className="mt-12">
          <h2 id="diferencia-planes" className="text-center text-3xl font-bold tracking-tight text-foreground">
            <TranslatableText text="¿En qué se diferencian Piloto y Estándar?" />
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">
            <TranslatableText text="Ambos planes incluyen estadísticas. Piloto las deja en lo esencial y limita sede, agenda y usuarios; Estándar suma estadísticas completas, recordatorio y gestión avanzada." />
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Comparación" /></th>
                  <th scope="col" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Piloto · 149 €/mes" /></th>
                  <th scope="col" className="py-3 font-semibold text-foreground"><TranslatableText text="Estándar · 297 €/mes" /></th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border/60">
                  <th scope="row" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Usuarios del dashboard" /></th>
                  <td className="py-3 pr-4"><TranslatableText text="Hasta 3 usuarios" /></td>
                  <td className="py-3"><TranslatableText text="Sin límite de usuarios" /></td>
                </tr>
                <tr className="border-b border-border/60">
                  <th scope="row" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Sede y agenda" /></th>
                  <td className="py-3 pr-4"><TranslatableText text="1 sede y 1 agenda" /></td>
                  <td className="py-3"><TranslatableText text="Agenda completa para tu clínica" /></td>
                </tr>
                <tr className="border-b border-border/60">
                  <th scope="row" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Recordatorio previo" /></th>
                  <td className="py-3 pr-4"><TranslatableText text="No incluido" /></td>
                  <td className="py-3"><TranslatableText text="Incluido por correo" /></td>
                </tr>
                <tr className="border-b border-border/60">
                  <th scope="row" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Estadísticas" /></th>
                  <td className="py-3 pr-4"><TranslatableText text="Esenciales: visitas y clics" /></td>
                  <td className="py-3"><TranslatableText text="Completas: 7, 30 y 90 días con comparación" /></td>
                </tr>
                <tr className="border-b border-border/60">
                  <th scope="row" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Gestión avanzada" /></th>
                  <td className="py-3 pr-4"><TranslatableText text="No incluida" /></td>
                  <td className="py-3"><TranslatableText text="Citas, contactos, correos y auditoría" /></td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 pr-4 font-semibold text-foreground"><TranslatableText text="Para qué" /></th>
                  <td className="py-3 pr-4"><TranslatableText text="Validar el encaje" /></td>
                  <td className="py-3"><TranslatableText text="Uso completo del día a día" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-8 text-center text-base text-muted-foreground">
          <TranslatableText text="Hoy la confirmación y el recordatorio salen por correo, con invitación .ics. WhatsApp Business está en activación y se anunciará cuando esté probado en un teléfono real." />
        </p>

        <GlassCard className="mt-8 p-6">
          <ul className="grid gap-6 sm:grid-cols-3">
            {TRUST_ITEMS.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <Icon icon={item.icon} size="lg" variant="primary" className="shrink-0" aria-hidden />
                <span>
                  <span className="block font-semibold text-foreground">
                    <TranslatableText text={item.title} />
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    <TranslatableText text={item.description} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <section aria-labelledby="precios-faq" className="mt-14 text-left">
          <h2 id="precios-faq" className="text-center text-3xl font-bold tracking-tight text-foreground">
            <TranslatableText text="Preguntas frecuentes sobre precios y planes" />
          </h2>
          <div className="mt-8 flex flex-col gap-3">
            {pricingFaqs.map((item) => (
              <GlassCard key={item.question} className="p-0">
                <details className="group">
                  <summary className="cursor-pointer list-none px-6 py-4 text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl">
                    <TranslatableText text={item.question} />
                  </summary>
                  <p className="px-6 pb-5 text-base leading-relaxed text-muted-foreground">
                    <TranslatableText text={item.answer} />
                  </p>
                </details>
              </GlassCard>
            ))}
          </div>
          <p className="mt-8 text-center text-base leading-relaxed text-muted-foreground">
            <TranslatableText text="Antes de elegir plan, comprueba el retorno con tus datos en la" />{" "}
            <Link href="/calculadora" className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              <TranslatableText text="calculadora ROI para clínicas veterinarias" />
            </Link>
            <TranslatableText text=", o revisa cómo funciona el" />{" "}
            <Link href="/software-veterinario-con-ia" className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              <TranslatableText text="software veterinario con IA" />
            </Link>
            <TranslatableText text=", la" />{" "}
            <Link href="/recepcion-veterinaria-con-ia" className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              <TranslatableText text="recepción veterinaria con IA" />
            </Link>
            <TranslatableText text=" y la" />{" "}
            <Link href="/gestion-de-citas-veterinarias" className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              <TranslatableText text="gestión de citas veterinarias" />
            </Link>
            .
          </p>
        </section>

        <p className="mt-10 text-center text-base text-muted-foreground">
          <TranslatableText text="¿No sabes qué plan elegir?" />{" "}
          <Link
            href="/contacto"
            className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            <TranslatableText text="Escríbenos y te recomendamos el ideal" /> →
          </Link>
        </p>
      </div>
    </div>
  )
}
