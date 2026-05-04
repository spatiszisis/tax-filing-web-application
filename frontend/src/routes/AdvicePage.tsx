import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaxForm } from "@/features/tax/TaxForm";
import type { TaxFormValues } from "@/features/tax/tax-form.schema";
import { useTaxAdviceStream } from "@/features/tax/useTaxAdviceStream";
import { AlertTriangle, ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function AdvicePage() {
  const { t, i18n } = useTranslation();
  const stream = useTaxAdviceStream();
  const [lastValues, setLastValues] = useState<TaxFormValues | null>(null);

  const submit = (values: TaxFormValues) => {
    const language = (i18n.language.split("-")[0] || "en") as "en" | "el";
    const payload = { ...values, language };
    setLastValues(values);
    void stream.start(payload);
  };

  const showOutput = stream.status !== "idle" || stream.text.length > 0;

  return (
    <div className="container py-10 max-w-4xl">
      {!showOutput && <TaxForm onSubmit={submit} />}

      {showOutput && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>{t("advice.title")}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    stream.reset();
                    setLastValues(null);
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("advice.back_to_form")}
                </Button>
                {lastValues && stream.status !== "streaming" && (
                  <Button variant="outline" size="sm" onClick={() => submit(lastValues)}>
                    <RefreshCw className="h-4 w-4" />
                    {t("advice.regenerate")}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <DisclaimerBanner />

              {stream.status === "streaming" && stream.text.length === 0 && (
                <div className="flex items-center gap-2 text-muted-foreground py-8">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">{t("advice.waiting")}</span>
                </div>
              )}

              {stream.error && (
                <div className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {t("advice.stream_error")} ({stream.error})
                </div>
              )}

              {stream.text && (
                <article className="prose-advice mt-4">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{stream.text}</ReactMarkdown>
                  {stream.status === "streaming" && (
                    <span className="inline-block w-2 h-4 bg-accent animate-pulse align-middle ml-1" />
                  )}
                </article>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function DisclaimerBanner() {
  const { t } = useTranslation();
  return (
    <div className="flex gap-3 rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
      <AlertTriangle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-foreground">{t("advice.disclaimer_title")}</p>
        <p className="text-muted-foreground mt-0.5">{t("advice.disclaimer_body")}</p>
      </div>
    </div>
  );
}
