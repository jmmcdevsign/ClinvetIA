export type PlanId = "piloto" | "estandar"

export interface PlanLimits {
  maxSites: number | null
  maxAgendas: number | null
  maxUsers: number | null
  reminder: boolean
  advancedManagement: boolean
  statistics: "essential" | "complete"
  priceEurPerMonth: number
}

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  piloto: { maxSites: 1, maxAgendas: 1, maxUsers: 3, reminder: false, advancedManagement: false, statistics: "essential", priceEurPerMonth: 149 },
  estandar: { maxSites: null, maxAgendas: null, maxUsers: null, reminder: true, advancedManagement: true, statistics: "complete", priceEurPerMonth: 297 },
}

export function isPlanId(v: unknown): v is PlanId {
  return v === "piloto" || v === "estandar"
}

export function canAddUser(plan: PlanId, currentUsers: number): boolean {
  const max = PLAN_LIMITS[plan].maxUsers
  return max === null || currentUsers < max
}

export function allowedStatisticsDays(plan: PlanId, requested: number): number {
  if (PLAN_LIMITS[plan].statistics === "complete") return requested
  return Math.min(requested, 30)
}
