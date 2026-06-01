import { Card } from '@/components/ui/Card';
import type { UserProfile } from '@/types';

interface WelcomeCardProps {
  profile: UserProfile;
}

export function WelcomeCard({ profile }: WelcomeCardProps) {
  const today = new Intl.DateTimeFormat('ne-NP', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date());

  return (
    <Card className="bg-gradient-to-br from-brand-500 to-brand-600 text-white">
      <p className="text-sm font-medium text-brand-50">आज</p>
      <h2 className="mt-2 text-3xl font-bold">Namaste, {profile.full_name}! 👋</h2>
      <p className="mt-3 text-brand-50">{today}</p>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-brand-50">तपाईंको current class: {profile.class}{profile.stream ? ` · ${profile.stream}` : ''}. आजको study plan बाट start गरौं।</p>
    </Card>
  );
}