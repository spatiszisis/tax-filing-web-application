import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { AlertTriangle, ChevronDown, ChevronUp, Clock, History } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface HistoryItem {
  id: string;
  created_at: string;
  request_data: Record<string, string>;
  response_text: string | null;
}

export function HistoryPage() {
  const { t } = useTranslation();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<HistoryItem[]>("/history")
      .then(setItems)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container py-10 max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">{t("history.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("history.subtitle")}</p>
      </div>

      {loading && <p className="text-muted-foreground text-sm">{t("history.loading")}</p>}

      {error && (
        <div className="flex gap-3 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          {t("history.error")}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-muted-foreground">
          <History className="h-10 w-10 opacity-30" />
          <p className="text-sm">{t("history.empty")}</p>
        </div>
      )}

      {items.map((item) => (
        <HistoryCard
          key={item.id}
          item={item}
          isExpanded={expanded === item.id}
          onToggle={() => setExpanded(expanded === item.id ? null : item.id)}
        />
      ))}
    </div>
  );
}

function HistoryCard({
  item,
  isExpanded,
  onToggle,
}: {
  item: HistoryItem;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const date = new Date(item.created_at).toLocaleString();
  const d = item.request_data;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="text-base">{t("history.item_title")}</CardTitle>
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Clock className="h-3.5 w-3.5" />
              {date}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onToggle} className="shrink-0">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex flex-wrap gap-3 pt-2 text-xs text-muted-foreground">
          <span>
            <span className="font-medium text-foreground">{t("history.income")}: </span>
            {d.salary_income_eur || d.employment_income || "0"} €
          </span>
          {d.car_engine_cc && d.car_engine_cc !== "0" && (
            <span>
              <span className="font-medium text-foreground">{t("history.car")}: </span>
              {d.car_engine_cc} cc
            </span>
          )}
          {(d.annual_loan_repayments_eur || d.loan_annual_repayment) &&
            (d.annual_loan_repayments_eur || d.loan_annual_repayment) !== "0" && (
              <span>
                <span className="font-medium text-foreground">{t("history.loan")}: </span>
                {d.annual_loan_repayments_eur || d.loan_annual_repayment} €
              </span>
            )}
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="border-t pt-4">
          {item.response_text ? (
            <article className="prose-advice">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.response_text}</ReactMarkdown>
            </article>
          ) : (
            <p className="text-sm text-muted-foreground">{t("history.no_response")}</p>
          )}
        </CardContent>
      )}
    </Card>
  );
}
