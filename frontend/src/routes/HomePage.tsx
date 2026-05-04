import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthContext";
import { ArrowRight, FileText, Languages, MessageSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function HomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="container py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.05] tracking-tight">
              {t("home.headline")}
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              {t("home.lede")}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" asChild>
                <Link to={user ? "/advice" : "/register"}>
                  {t("home.cta")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-20">
        <div className="grid sm:grid-cols-3 gap-6">
          <Feature
            icon={<FileText className="h-5 w-5" />}
            title={t("home.feature_one_title")}
            body={t("home.feature_one_body")}
          />
          <Feature
            icon={<MessageSquare className="h-5 w-5" />}
            title={t("home.feature_two_title")}
            body={t("home.feature_two_body")}
          />
          <Feature
            icon={<Languages className="h-5 w-5" />}
            title={t("home.feature_three_title")}
            body={t("home.feature_three_body")}
          />
        </div>
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="space-y-3 p-6 rounded-lg border border-border bg-card/50">
      <div className="h-10 w-10 rounded-md bg-primary/10 text-primary grid place-items-center">
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}
