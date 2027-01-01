import { describe, expect, it } from "vitest"
import { allowedStatisticsDays, canAddUser, PLAN_LIMITS } from "./plans"

describe("plan limits", () => {
  it("piloto limita sede, agenda y usuarios", () => {
    expect(PLAN_LIMITS.piloto).toMatchObject({ maxSites: 1, maxAgendas: 1, maxUsers: 3, reminder: false, statistics: "essential", priceEurPerMonth: 149 })
    expect(canAddUser("piloto", 2)).toBe(true)
    expect(canAddUser("piloto", 3)).toBe(false)
  })
  it("estandar es completo", () => {
    expect(PLAN_LIMITS.estandar).toMatchObject({ maxUsers: null, reminder: true, advancedManagement: true, statistics: "complete", priceEurPerMonth: 297 })
    expect(canAddUser("estandar", 50)).toBe(true)
  })
  it("estadisticas esenciales acotan el rango", () => {
    expect(allowedStatisticsDays("piloto", 90)).toBe(30)
    expect(allowedStatisticsDays("estandar", 90)).toBe(90)
  })
})
