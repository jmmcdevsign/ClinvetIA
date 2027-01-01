import { Schema, model, models } from "mongoose"

const ClinicSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    taxId: { type: String, default: "" },
    plan: { type: String, enum: ["piloto", "estandar"], required: true },
    status: { type: String, enum: ["pending", "active", "past_due", "canceled"], default: "pending" },
    stripeCustomerId: { type: String, default: "" },
    stripeSubscriptionId: { type: String, default: "" },
    currentPeriodEnd: { type: Date },
  },
  { timestamps: true }
)

export const Clinic = models.Clinic || model("Clinic", ClinicSchema)
