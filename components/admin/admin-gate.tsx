"use client";

import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { logout, useAuth } from "@/lib/hooks/use-auth";

/** Client-side gate: admin-ness is a Firebase Auth custom claim, checked via
 * the ID token on every auth state change. There's no server-rendered admin
 * data here to protect at the request layer -- every admin panel below reads
 * from Firestore via the same public-read rules the rest of the app uses, so
 * this gate's job is UI access control, not data protection. */
function AdminGate({ children }: { children: ReactNode }) {
  const t = useTranslations("adminGate");
  const { user, isAdmin, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-panel" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <GlassCard>
        <EmptyState
          icon={<ShieldAlert className="size-5" aria-hidden="true" />}
          title={user ? t("notAdminTitle") : t("signInRequiredTitle")}
          description={
            user ? t("notAdminDescription", { email: user.email ?? "" }) : t("signInRequiredDescription")
          }
          action={
            <div className="flex gap-2">
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href={`/login?next=${encodeURIComponent(pathname)}`} />}
              >
                {user ? t("switchAccount") : t("signIn")}
              </Button>
              {user && (
                <Button variant="secondary" size="sm" onClick={() => logout()}>
                  {t("signOut")}
                </Button>
              )}
            </div>
          }
        />
      </GlassCard>
    );
  }

  return <>{children}</>;
}

export { AdminGate };
