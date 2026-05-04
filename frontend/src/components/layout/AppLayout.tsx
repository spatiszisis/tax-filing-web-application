import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/features/auth/AuthContext";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { History, LogOut, Menu, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";

export function AppLayout({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const changeLanguage = (lng: string) => {
    if (SUPPORTED_LANGUAGES.includes(lng as SupportedLanguage)) {
      i18n.changeLanguage(lng);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col paper-grain">
      <header className="border-b border-border/70 bg-background/80 backdrop-blur sticky top-0 z-20">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center font-display text-lg">
              €
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">
              {t("app.name")}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 md:gap-2">
            {user && (
              <>
                <NavLink
                  to="/advice"
                  className={({ isActive }) =>
                    cn(
                      "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/70 hover:text-foreground hover:bg-secondary",
                    )
                  }
                >
                  <Sparkles className="inline h-4 w-4 mr-1.5 -mt-0.5" />
                  {t("nav.advice")}
                </NavLink>
                <NavLink
                  to="/history"
                  className={({ isActive }) =>
                    cn(
                      "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/70 hover:text-foreground hover:bg-secondary",
                    )
                  }
                >
                  <History className="inline h-4 w-4 mr-1.5 -mt-0.5" />
                  {t("nav.history")}
                </NavLink>
              </>
            )}

            <Select value={i18n.language.split("-")[0]} onValueChange={changeLanguage}>
              <SelectTrigger className="w-[120px] h-9" aria-label={t("language.switch")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{t("language.en")}</SelectItem>
                <SelectItem value="el">{t("language.el")}</SelectItem>
              </SelectContent>
            </Select>

            {user ? (
              <Button variant="ghost" size="sm" onClick={() => logout()} className="ml-1">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">{t("nav.logout")}</span>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">{t("nav.login")}</Link>
                </Button>
                <Button variant="accent" size="sm" asChild>
                  <Link to="/register">{t("nav.register")}</Link>
                </Button>
              </>
            )}
          </nav>

          {/* Mobile/tablet hamburger */}
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" aria-label="Toggle menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 bg-white/90 backdrop-blur">
                {user && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuItem onSelect={() => navigate("/advice")}>
                        <Sparkles className="h-4 w-4" />
                        {t("nav.advice")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate("/history")}>
                        <History className="h-4 w-4" />
                        {t("nav.history")}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                  </>
                )}

                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-muted-foreground font-normal pb-1">
                    {t("language.switch")}
                  </DropdownMenuLabel>
                  <div className="px-2 pb-1">
                    <Select value={i18n.language.split("-")[0]} onValueChange={changeLanguage}>
                      <SelectTrigger className="w-full h-8" aria-label={t("language.switch")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">{t("language.en")}</SelectItem>
                        <SelectItem value="el">{t("language.el")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                {user ? (
                  <DropdownMenuItem onSelect={() => logout()} variant="destructive">
                    <LogOut className="h-4 w-4" />
                    {t("nav.logout")}
                  </DropdownMenuItem>
                ) : (
                  <>
                    <DropdownMenuItem onSelect={() => navigate("/login")}>
                      {t("nav.login")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => navigate("/register")}>
                      {t("nav.register")}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/70 mt-12 py-6">
        <div className="container text-xs text-muted-foreground flex flex-wrap items-center gap-2">
          <span>
            © {new Date().getFullYear()} {t("app.name")}
          </span>
        </div>
      </footer>
    </div>
  );
}
