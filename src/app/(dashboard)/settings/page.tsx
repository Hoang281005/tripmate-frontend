import { ProfileSettings } from "@/features/auth/components/profile-settings";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Account settings
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Manage your profile and password.
        </p>
      </div>
      <ProfileSettings />
    </div>
  );
}
