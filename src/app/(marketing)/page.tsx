"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import Image from "next/image"
import {
  CalendarDays, Sparkles, Moon, Phone, Clock,
  Bell, Brain, Heart,
  CheckCircle2, MessageSquare, Calculator, AlertCircle,
  BookOpenText, Stethoscope, Workflow, Route, CircleHelp,
  FileStack, ClipboardList, Megaphone, MessageCircleMore,
  Syringe, ArrowRight, Funnel,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/ui/icon"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { CtaSection } from "@/components/marketing/cta-section"
import { SeoLinkCluster } from "@/components/marketing/seo-link-cluster"
import { MarketingCard } from "@/components/ui/marketing-card"
import { TranslatableText } from "@/components/providers/translation-skeleton"
import { VideoEmbed } from "@/components/marketing/video-embed"
import { productVideo } from "@/lib/videos"

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" }
} as const

const staggerContainer = {
  initial: {},
  animate: { transition: { staggerChildren: 0.12 } }
}

const PROBLEMA_CARDS = [
  { icon: Moon,  title: "Urgencias nocturnas perdidas", description: "Un dueño escribe a las 23h. Si tú no estás, alguien más la atiende." },
  { icon: Phone, title: "Recepción desbordada",         description: "Tu equipo atiende consultas... Cada interrupción suma minutos." },
  { icon: Clock, title: "Citas que se escapan",         description: "Si la respuesta tarda, la consulta se enfría y puede irse a otra clínica." },
  { icon: Bell,  title: "Recordatorios manuales",       description: "Todo requiere llamadas... depende de la memoria." }
] as const

const SOLUCION_FEATURES = [
  { title: "Vetia atiende en tu web", description: "Recoge síntomas, edad, raza y contexto en el chat" },
  { title: "Propone huecos de tu agenda",       description: "Calendario propio con los huecos disponibles" },
  { title: "Reserva tras el ROI",               description: "Primero la calculadora ROI; después, demo o cita" },
  { title: "Confirmación por correo",           description: "Correo con invitación .ics y recordatorio" }
] as const

const FLUJO_PASOS = [
  { n: "01", title: "Dueño consulta", description: "Chat de Vetia en la web" },
  { n: "02", title: "Vetia clasifica", description: "Triaje sin diagnóstico" },
  { n: "03", title: "Propone opciones", description: "Huecos disponibles" },
  { n: "04", title: "Confirma y recuerda", description: "Correo con .ics + recordatorio" }
] as const

const BENEFICIOS = [
  { icon: Brain, title: "Triaje que orienta", description: "Clasifica y deriva a tu equipo, sin diagnosticar", color: "primary" },
  { icon: Phone, title: "Menos llamadas repetitivas", description: "Vetia recoge lo esencial antes de la cita", color: "secondary" },
  { icon: Heart, title: "Dueños tranquilos", description: "Respuesta en el momento en la web", color: "primary" }
] as const

const ESCENARIOS = [
  { label: "Urgencias Nocturnas", color: "secondary" as const },
  { label: "Medicina Preventiva", color: "primary" as const },
  { label: "Tratamientos Crónicos", color: "secondary" as const },
  { label: "Múltiples Servicios", color: "primary" as const }
] as const

const ROI_DATOS = [
  { value: "Vetia", label: "atiende y clasifica en tu web", color: "primary" as const },
  { value: "ROI", label: "antes de reservar demo o cita", color: "secondary" as const },
  { value: ".ics", label: "confirmación y recordatorio por correo", color: "accent" as const }
] as const

const SEO_CLUSTER_ITEMS = [
  {
    href: "/precios",
    title: "Precios software veterinario con IA",
    description: "Piloto limitado 149 €/mes y Estándar completo 297 €/mes, sin permanencia. Compara planes.",
    icon: Calculator,
  },
  {
    href: "/recursos-ia-veterinaria",
    title: "Recursos de IA veterinaria",
    description: "Accede al hub completo con landings de operaciones, atención y marketing veterinario.",
    icon: BookOpenText,
  },
  {
    href: "/solucion",
    title: "Solución de IA veterinaria",
    description: "Entiende qué hace Clinvetia y cómo automatiza atención, triaje y agenda.",
    icon: Stethoscope,
  },
  {
    href: "/como-funciona",
    title: "Cómo funciona",
    description: "Revisa el flujo real desde la consulta del dueño hasta la cita confirmada.",
    icon: Workflow,
  },
  {
    href: "/escenarios",
    title: "Escenarios de uso",
    description: "Descubre casos reales para urgencias, vacunas y seguimiento clínico.",
    icon: Route,
  },
  {
    href: "/faqs",
    title: "Preguntas frecuentes",
    description: "Aclara dudas sobre implementación, tiempos, operación y retorno.",
    icon: CircleHelp,
  },
  {
    href: "/software-veterinario-con-ia",
    title: "Software veterinario con IA",
    description: "Página orientada a la búsqueda principal del cluster comercial.",
    icon: FileStack,
  },
  {
    href: "/gestion-de-citas-veterinarias",
    title: "Gestión de citas veterinarias",
    description: "Conecta la intención de agenda con la propuesta operativa de Clinvetia.",
    icon: ClipboardList,
  },
  {
    href: "/marketing-digital-para-veterinarios",
    title: "Marketing digital para veterinarios",
    description: "Aborda el crecimiento comercial desde leads, seguimiento y citas reales.",
    icon: Megaphone,
  },
  {
    href: "/whatsapp-para-clinicas-veterinarias",
    title: "WhatsApp para clínicas veterinarias",
    description: "Canal en activación: cómo encajará WhatsApp Business con Vetia.",
    icon: MessageCircleMore,
  },
  {
    href: "/automatizacion-de-leads-veterinarios",
    title: "Automatización de leads veterinarios",
    description: "Ordena respuesta, seguimiento y trazabilidad del funnel comercial de la clínica.",
    icon: Syringe,
  },
  {
    href: "/conversion-de-leads-veterinarios",
    title: "Conversión de leads veterinarios",
    description: "Enlaza marketing y respuesta rápida para convertir más consultas en agenda.",
    icon: ArrowRight,
  },
  {
    href: "/embudo-de-citas-veterinarias",
    title: "Embudo de citas veterinarias",
    description: "Conecta captación, conversación y agenda dentro de un mismo recorrido comercial.",
    icon: Funnel,
  },
] as const

const SOLUCION_MOCK_STEPS = [
  { label: "Triaje IA", value: "Dolor abdominal y falta de apetito. Prioridad alta: derivar a la clínica cuanto antes. Sin diagnóstico.", color: "text-secondary" },
  { label: "Agenda", value: "Primer hueco prioritario a las 16:30. ¿Te va bien?", color: "text-success" },
  { label: "", value: "✓ Cita reservada para las 16:30. Confirmación enviada por correo con .ics.", color: "text-primary font-bold" }
] as const

function Section({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("relative overflow-hidden px-4 py-20 sm:py-28", className)}>
      {children}
    </section>
  )
}

function SectionHeader({ badge, title, subtitle }: { badge?: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-12 max-w-2xl mx-auto text-center">
      {badge && (
        <Badge variant="secondary" className="mb-4">
          <TranslatableText text={badge} />
        </Badge>
      )}
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        <TranslatableText text={title} />
      </h2>
      {subtitle && (
        <p className="mt-4 text-lg text-muted-foreground">
          <TranslatableText text={subtitle} lines={2} />
        </p>
      )}
    </div>
  )
}

export default function MarketingPage() {
  return (
    <>
      {/* HERO */}
      <Section id="hero" className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-0">
                <motion.div initial="initial" animate="animate" variants={staggerContainer} className="relative z-10 mx-auto max-w-6xl px-4 text-center">
                  <motion.div 
                    variants={fadeUp}
                    className="mb-8 hidden sm:flex justify-center"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 blur-[40px] rounded-full animate-pulse" />
                      <Image
                        src="/logo.png"
                        alt="Clinvetia Logo"
                        width={128}
                        height={128}
                        priority
                        className="relative h-24 w-24 md:h-32 md:w-32 drop-shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]"
                      />
                    </div>
                  </motion.div>
        
                  <motion.div variants={fadeUp}>
                    <Badge variant="default" className="mb-6 gap-2 px-4 py-1.5">
                      <Icon icon={Sparkles} size="sm" variant="primary" className="hidden sm:block" />
                      <TranslatableText text="Nueva Generación de IA Veterinaria" />
                    </Badge>
                  </motion.div>
                  <motion.h1 variants={fadeUp} className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                    <span className="text-foreground">
                      <TranslatableText text="Atención inteligente para " />
                    </span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-neon-cyan to-neon-green">
                      <TranslatableText text="clínicas veterinarias" />
                    </span>
                  </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 text-lg text-muted-foreground sm:text-xl">
            <TranslatableText text="Vetia atiende en el chat de tu web, clasifica consultas sin diagnosticar," />
            <br className="hidden sm:block" />
            <TranslatableText text="propone huecos y reserva tras el ROI." />
          </motion.p>
          <motion.div variants={fadeUp} className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
            <Button size="lg" asChild>
              <Link href="/demo" className="flex items-center gap-2">
                <Icon icon={CalendarDays} size="sm" variant="primary" />
                <TranslatableText text="Reservar Demo" />
              </Link>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/calculadora" className="flex items-center gap-2">
                <Icon icon={Calculator} size="sm" variant="secondary" />
                <TranslatableText text="Ver ROI" />
              </Link>
            </Button>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-5 text-base text-muted-foreground">
            <Link
              href="/precios"
              className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              <TranslatableText text="Ver precios del software veterinario con IA: desde 149 €/mes, sin permanencia" /> →
            </Link>
          </motion.p>
        </motion.div>
      </Section>
      <Separator />

      {/* PROBLEMA */}
      <Section id="problema">
        <div className="mx-auto max-w-6xl">
          <SectionHeader badge="El problema" title="¿Te resulta familiar?" subtitle="Estas situaciones ocurren cada día en clínicas veterinarias." />
          <div className="grid gap-6 sm:grid-cols-2">
            {PROBLEMA_CARDS.map((card, idx) => (
              <MarketingCard
                key={card.title}
                icon={card.icon}
                title={<TranslatableText text={card.title} />}
                description={<TranslatableText text={card.description} lines={2} />}
                index={idx}
                iconClassName={idx % 2 === 0 ? "bg-secondary/10" : ""}
              />
            ))}
          </div>
        </div>
      </Section>
      <Separator />

      {/* SOLUCIÓN */}
      <Section id="solucion">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <motion.div {...fadeUp}>
            <Badge variant="default" className="mb-4">
              <TranslatableText text="La solución" />
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <TranslatableText text="Sistema de Atención Inteligente" />
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              <TranslatableText text="Vetia atiende en tu web, entiende el contexto, clasifica la consulta y propone hueco; tu equipo mantiene la decisión clínica." lines={2} />
            </p>
            <ul className="mt-8 space-y-4">
              {SOLUCION_FEATURES.map((feat) => (
                <li key={feat.title} className="flex items-start gap-3">
                  <Icon icon={CheckCircle2} size="sm" variant="primary" className="mt-0.5" />
                  <div>
                    <span className="font-medium"><TranslatableText text={feat.title} /></span>
                    <p className="text-sm text-muted-foreground"><TranslatableText text={feat.description} lines={2} /></p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl border border-primary/30 bg-primary/5 p-5 backdrop-blur-lg">
              <div className="flex items-center gap-3">
                <Icon icon={AlertCircle} size="sm" variant="primary" />
                <p className="text-sm">
                  <TranslatableText text="Fuera de horario, Vetia sigue atendiendo en tu web: clasifica la consulta y deja la cita propuesta para tu equipo. WhatsApp Business está en activación." />
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }} className="relative min-h-[34rem] sm:min-h-0 sm:aspect-square rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-primary/10 p-5 sm:p-8 backdrop-blur-xl overflow-hidden">
            {/* Background Decorator Icon */}
            <div className="absolute -top-10 -right-10 opacity-15 blur-3xl pointer-events-none">
              <Icon icon={MessageSquare} variant="primary" className="size-64" />
            </div>

            <div className="relative z-10 flex h-full flex-col items-center justify-start sm:justify-center text-center">
              <div className="mb-6 mt-4 sm:mb-10 sm:mt-0">
                <p className="text-base sm:text-xl font-medium italic leading-relaxed text-foreground/90">
                  <TranslatableText text="“Hola, Toby no quiere comer desde ayer y noto que tiene la tripa muy hinchada y dura al tacto. Me preocupa.”" />
                </p>
              </div>
              <div className="w-full max-w-sm space-y-3 sm:space-y-4">
                {SOLUCION_MOCK_STEPS.map((item, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + (i * 0.1) }}
                    className="rounded-2xl bg-white/5 border border-white/10 p-3 sm:p-4 shadow-sm backdrop-blur-md"
                  >
                    {item.label && (
                      <span className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                        <TranslatableText text={item.label} />
                      </span>
                    )}
                    <span className={cn("text-sm sm:text-base break-words", item.color)}>
                      <TranslatableText text={item.value} />
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </Section>
      <Separator />

      {/* VÍDEO DE PRODUCTO (permanente, no es un post del blog) */}
      <Section id="video" className="scroll-mt-24">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            badge="Clinvetia en vídeo"
            title="Así atiende Clinvetia una urgencia fuera de horario"
            subtitle="El caso de las 23 h, paso a paso: Vetia clasifica la urgencia, propone hueco y la cita queda confirmada por correo con .ics. WhatsApp Business está en activación."
          />
          <motion.div {...fadeUp} className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-lg sm:p-6">
            <VideoEmbed video={productVideo} />
          </motion.div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href="/demo">
                <TranslatableText text="Reservar demo" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild className="w-full sm:w-auto">
              <Link href="/precios">
                <TranslatableText text="Precios desde 149 €/mes" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
              <a href="https://instagram.com/clinvetia" target="_blank" rel="noopener noreferrer">
                <TranslatableText text="Síguenos en Instagram" />
              </a>
            </Button>
          </div>
        </div>
      </Section>
      <Separator />

      {/* FLUJO */}
      <Section id="flujo">
        <div className="mx-auto max-w-6xl">
          <SectionHeader badge="El flujo" title="Flujo sin fricciones" subtitle="Desde que el dueño contacta hasta que la cita está confirmada." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FLUJO_PASOS.map((step, idx) => (
              <motion.div key={step.n} {...fadeUp} transition={{ delay: idx * 0.1 }} className="relative">
                <div className="flex h-full items-center justify-start rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg transition-colors hover:border-white/20 sm:block">
                  <div className="flex items-center justify-start gap-4 text-left sm:block sm:text-left">
                    <span className={cn("block text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br sm:mb-4", idx % 2 === 0 ? "from-primary to-neon-cyan" : "from-secondary to-destructive")}>{step.n}</span>
                    <div className="text-center sm:text-left">
                      <h3 className="text-lg font-semibold"><TranslatableText text={step.title} /></h3>
                      <p className="text-sm text-muted-foreground"><TranslatableText text={step.description} lines={2} /></p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>
      <Separator />

      {/* BENEFICIOS */}
      <Section id="beneficios">
        <div className="mx-auto max-w-6xl text-center">
          <SectionHeader badge="Beneficios" title="Beneficios operativos" subtitle="Más tiempo para lo que importa: tus pacientes." />
          <div className="grid gap-6 sm:grid-cols-3 md:mx-auto md:max-w-3xl">
            {BENEFICIOS.map((ben, idx) => (
              <motion.div key={ben.title} {...fadeUp} transition={{ delay: idx * 0.1 }}>
                <div className={cn("mx-auto mb-4 inline-flex rounded-full bg-white/10 p-4", ben.color === "secondary" ? "bg-secondary/10" : "")}>
                  <Icon icon={ben.icon as LucideIcon} size="xl" variant={ben.color as "primary" | "secondary"} />
                </div>
                <h3 className="mb-2 text-lg font-semibold"><TranslatableText text={ben.title} /></h3>
                <p className="text-sm text-muted-foreground"><TranslatableText text={ben.description} lines={2} /></p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>
      <Separator />

      {/* ESCENARIOS */}
      <Section id="escenarios">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeader badge="Casos de uso" title="Escenarios de uso" subtitle="Clinvetia se adapta a todo tipo de clínicas y necesidades." />
          <div className="flex w-full flex-col gap-3 md:grid md:grid-cols-2 md:mx-auto md:max-w-2xl">
            {ESCENARIOS.map((esc, idx) => (
              <motion.div key={esc.label} {...fadeUp} transition={{ delay: idx * 0.05 }}>
                <div className={cn("w-full rounded-full border px-5 py-2.5 text-sm font-medium backdrop-blur-lg transition-all duration-300", esc.color === "secondary" ? "border-secondary/40 bg-secondary/10 text-secondary hover:bg-secondary/20" : "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20")}>
                  <TranslatableText text={esc.label} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>
      <Separator />

      {/* ROI */}
      <Section id="roi">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeader badge="Antes de reservar" title="Primero el ROI, después la demo" subtitle="Sin cifras inventadas: calcula el retorno con los datos de tu clínica." />
          <div className="mb-10 grid gap-6 sm:grid-cols-3">
            {ROI_DATOS.map((roi, idx) => (
              <motion.div key={roi.label} {...fadeUp} transition={{ delay: idx * 0.1 }} className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg p-8">
                <div className={cn("mb-2 text-5xl font-bold", roi.color === "primary" && "text-primary", roi.color === "secondary" && "text-secondary", roi.color === "accent" && "text-success")}><TranslatableText text={roi.value} /></div>
                <div className="text-sm text-muted-foreground"><TranslatableText text={roi.label} /></div>
              </motion.div>
            ))}
          </div>
          <motion.p {...fadeUp} className="mb-8 text-lg text-foreground">
            <TranslatableText text="Tu equipo se enfoca en las mascotas, no en el teléfono." />
          </motion.p>
          <div className="w-full mx-auto md:max-w-md">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/calculadora" className="flex items-center gap-2">
                <Icon icon={Calculator} size="sm" variant="secondary" />
                <TranslatableText text="Calcular mi ROI" />
              </Link>
            </Button>
          </div>
        </div>
      </Section>
      <Separator />

      <SeoLinkCluster
        badge="Explora Clinvetia"
        title="Empieza por la página que mejor encaja con tu búsqueda"
        description="Este bloque refuerza el recorrido entre páginas comerciales e informacionales para que encuentres la información clave más rápido."
        items={SEO_CLUSTER_ITEMS}
      />
      <Separator />

      {/* ═══════════════════════════════════════════════════════════════════════
          CTA FINAL
      ═══════════════════════════════════════════════════════════════════════ */}
      <CtaSection
        title="¿Listo para transformar la atención de tu clínica?"
        description="Reserva una demo personalizada y descubre cómo Clinvetia puede aumentar tu capacidad de atención."
        actions={[
          { label: "Agendar Demo", href: "/contacto", icon: "calendar" },
          { label: "Ver ROI", href: "/calculadora", variant: "secondary", icon: "calculator" },
        ]}
      />
    </>
  )
}
