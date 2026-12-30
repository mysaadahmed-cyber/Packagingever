import { SettingsManager } from "@/components/admin/SettingsManager";
import { getSiteSettings } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          Brand &amp; Security Settings
        </h1>
        <p className="mt-1 text-sm text-[#525753]">
          Customize your brand name, domain, US/Canada contact details, logo, and admin password.
        </p>
      </div>
      <SettingsManager initialSettings={settings} />
    </div>
  );
}
