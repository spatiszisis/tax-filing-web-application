import z from "zod";

const numericString = z.string().transform((v) => v.trim() || "0");

export const taxFormSchema = z.object({
  marital_status: z.enum(["single", "married_joint", "married_separate", "divorced", "widowed"]),
  dependent_children: numericString,
  salary_income_eur: numericString,
  pension_income_eur: numericString,
  tax_withheld_employment_eur: numericString,
  freelance_net_profit_eur: numericString,
  rental_income_gross_eur: numericString,
  car_engine_cc: numericString,
  car_first_registration_year: numericString,
  electronic_payments_total_eur: numericString,
  notes: z.string().max(1000).optional().default(""),
});

export type TaxFormValues = z.infer<typeof taxFormSchema>;
