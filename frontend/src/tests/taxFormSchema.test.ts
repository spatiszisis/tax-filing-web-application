import { taxFormSchema } from "@/features/tax/tax-form.schema";
import { describe, expect, it } from "vitest";

const BASE = {
  marital_status: "single" as const,
  dependent_children: "",
  salary_income_eur: "",
  pension_income_eur: "",
  tax_withheld_employment_eur: "",
  freelance_net_profit_eur: "",
  rental_income_gross_eur: "",
  car_engine_cc: "",
  car_first_registration_year: "",
  electronic_payments_total_eur: "",
  notes: "",
};

describe("taxFormSchema", () => {
  it("accepts a valid form with string values", () => {
    const result = taxFormSchema.safeParse({
      ...BASE,
      salary_income_eur: "25000",
      tax_withheld_employment_eur: "4000",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.salary_income_eur).toBe("25000");
      expect(result.data.tax_withheld_employment_eur).toBe("4000");
    }
  });

  it("coerces empty strings to '0' for numeric fields", () => {
    const result = taxFormSchema.safeParse(BASE);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.salary_income_eur).toBe("0");
      expect(result.data.dependent_children).toBe("0");
    }
  });

  it("rejects unknown marital status", () => {
    const result = taxFormSchema.safeParse({
      ...BASE,
      marital_status: "polyamorous",
    });
    expect(result.success).toBe(false);
  });

  it("passes non-empty string values through unchanged", () => {
    const result = taxFormSchema.safeParse({
      ...BASE,
      dependent_children: "2",
      salary_income_eur: "30000",
      tax_withheld_employment_eur: "5000",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dependent_children).toBe("2");
      expect(result.data.salary_income_eur).toBe("30000");
    }
  });

  it("passes formatted money strings through unchanged", () => {
    const result = taxFormSchema.safeParse({ ...BASE, salary_income_eur: "10,000.50" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.salary_income_eur).toBe("10,000.50");
  });

  it("passes '20.000' through unchanged", () => {
    const result = taxFormSchema.safeParse({ ...BASE, salary_income_eur: "20.000" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.salary_income_eur).toBe("20.000");
  });
});
