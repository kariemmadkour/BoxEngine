import { ShieldCheck } from "lucide-react";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default function AdministrationPage() {
  return (
    <PlaceholderPage
      title="Administration"
      icon={ShieldCheck}
      description="User roles, permissions, and platform-wide configuration."
    />
  );
}
