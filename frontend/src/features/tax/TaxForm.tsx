import { FieldSelect } from "@/components/shared/field-select/field-select";
import { FieldTextArea } from "@/components/shared/field-text-area/field-text-area";
import { FieldText } from "@/components/shared/field-text/field-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { type TaxFormValues, taxFormSchema } from "./tax-form.schema";

interface TaxFormProps {
  onSubmit: (values: TaxFormValues) => void;
  disabled?: boolean;
}

const DEFAULT_VALUES: TaxFormValues = {
  marital_status: "single",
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

export function TaxForm({ onSubmit, disabled = false }: TaxFormProps) {
  const { t } = useTranslation();
  const form = useForm<TaxFormValues>({
    resolver: zodResolver(taxFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("form.title")}</CardTitle>
        <CardDescription>{t("form.subtitle")}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <CardContent className="space-y-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <FieldSelect
                label={t("form.marital_status")}
                name="marital_status"
                defaultValue="single"
                items={[
                  { value: "single", label: t("form.marital.single") },
                  { value: "married_joint", label: t("form.marital.married_joint") },
                  { value: "married_separate", label: t("form.marital.married_separate") },
                  { value: "divorced", label: t("form.marital.divorced") },
                  { value: "widowed", label: t("form.marital.widowed") },
                ]}
                placeholder={t("form.marital_status")}
              />
              <FieldText
                name="dependent_children"
                label={t("form.dependent_children")}
                placeholder="0"
              />
            </div>

            <Section title={t("form.section_income")}>
              <FieldText
                name="salary_income_eur"
                label={t("form.salary_income_eur")}
                placeholder="0"
              />
              <FieldText
                name="pension_income_eur"
                label={t("form.pension_income_eur")}
                placeholder="0"
              />
              <FieldText
                name="tax_withheld_employment_eur"
                label={t("form.tax_withheld_employment_eur")}
                placeholder="0"
              />
              <FieldText
                name="freelance_net_profit_eur"
                label={t("form.freelance_net_profit_eur")}
                placeholder="0"
              />
              <FieldText
                name="rental_income_gross_eur"
                label={t("form.rental_income_gross_eur")}
                placeholder="0"
              />
            </Section>

            <Section title={t("form.section_tekmiria")}>
              <FieldText name="car_engine_cc" label={t("form.car_engine_cc")} placeholder="0" />
              <FieldText
                name="car_first_registration_year"
                label={t("form.car_first_registration_year")}
                placeholder="e.g. 2015"
              />
            </Section>

            <Section title={t("form.section_deductions")}>
              <FieldText
                name="electronic_payments_total_eur"
                label={t("form.electronic_payments_total_eur")}
                placeholder="0"
              />
            </Section>

            <FieldTextArea
              name="notes"
              label={t("form.notes")}
              placeholder={t("form.notes_placeholder")}
              className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-y"
            />

            <Button
              type="submit"
              size="lg"
              variant="accent"
              className="w-full sm:w-auto"
              disabled={disabled || form.formState.isSubmitting}
            >
              {disabled ? t("form.submit_loading") : t("form.submit")}
            </Button>
          </CardContent>
        </form>
      </Form>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
        <div className="h-px flex-1 bg-border" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}
