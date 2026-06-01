import { Badge } from '@/components/ui/Badge';
import type { UserProfile } from '@/types';

interface DashboardNavbarProps {
  title: string;
  description?: string;
  profile: UserProfile;
  breadcrumb?: string;
}

export function DashboardNavbar({ title, description, profile, breadcrumb }: DashboardNavbarProps) {
  return (
    <div className="border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          {breadcrumb ? <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">{breadcrumb}</p> : null}
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          {profile.is_premium ? <Badge className="bg-amber-50 text-amber-500">Premium</Badge> : null}
          {profile.role === 'admin' ? <Badge className="bg-brand-50 text-brand-500">Admin</Badge> : null}
          <div className="hidden rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 md:block">{profile.full_name}</div>
        </div>
      </div>
    </div>
  );
}