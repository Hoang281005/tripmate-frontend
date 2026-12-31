import { ProfileSettings } from "@/features/auth/components/profile-settings";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Cài đặt tài khoản
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Quản lý thông tin hồ sơ cá nhân và bảo mật mật khẩu của bạn.
        </p>
      </div>
      <ProfileSettings />
    </div>
  );
}
