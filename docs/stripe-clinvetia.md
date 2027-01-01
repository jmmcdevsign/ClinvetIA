# Cobro Stripe Clinvetia

Listo en código, desactivado hasta poner claves. Planes: Piloto 149 €/mes, Estándar 297 €/mes, IVA no incluido, sin permanencia.

## Qué hace
- `/contratar?plan=piloto|estandar`: formulario clínica/correo/NIF -> Stripe Checkout suscripción mensual.
- `/api/billing/checkout`: 503 `billing_not_configured` sin `STRIPE_SECRET_KEY`.
- `/api/billing/webhook`: verifica firma; `checkout.session.completed` da de alta la clínica activa en MongoDB (`Clinic`), `customer.subscription.updated/deleted` actualiza estado/plan/periodo.
- Límites backend en `src/lib/plans.ts`: Piloto 1 sede/1 agenda/3 usuarios (aplicado al crear usuarios del dashboard si el actor pertenece a una clínica), estadísticas esenciales; Estándar completo.
- Facturación: datos fiscales en el alta, dirección de facturación requerida en Checkout, precios `tax_behavior=exclusive`. Stripe Tax solo con `STRIPE_AUTOMATIC_TAX=true` tras activarlo en la cuenta.

## Paso mínimo del usuario (página segura, nunca por chat)
1. Crear/confirmar cuenta Stripe de Clinvetia y completar datos fiscales/bancarios en Stripe.
2. En Vercel > clinvet-ia > Settings > Environment Variables (Production): `STRIPE_SECRET_KEY` (clave secreta live) y, tras crear el webhook, `STRIPE_WEBHOOK_SECRET`.
3. En Stripe > Developers > Webhooks: endpoint `https://www.clinvetia.com/api/billing/webhook`, eventos `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
4. Opcional: activar Stripe Tax y poner `STRIPE_AUTOMATIC_TAX=true`; o crear precios y rellenar `STRIPE_PRICE_PILOTO`/`STRIPE_PRICE_ESTANDAR`.
5. Probar primero con claves test y tarjeta 4242… antes de pasar a live.
