export interface RoiData {
  monthlyPatients?: number | null
  averageTicket?: number | null
  conversionLoss?: number | null
  roi?: number | null
}

/** Sin ROI completo no se crea ninguna cita nueva. */
export function hasCompleteRoi(
  source?: { roi?: RoiData | null } | RoiData | null,
): boolean {
  if (!source) return false
  const roi = "roi" in source && source.roi && typeof source.roi === "object"
    ? source.roi
    : (source as RoiData)
  return (
    typeof roi.monthlyPatients === "number" &&
    roi.monthlyPatients > 0 &&
    typeof roi.averageTicket === "number" &&
    roi.averageTicket > 0 &&
    typeof roi.conversionLoss === "number" &&
    roi.conversionLoss >= 0 &&
    typeof roi.roi === "number"
  )
}
