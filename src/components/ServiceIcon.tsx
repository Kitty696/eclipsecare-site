import { Bus, CalendarCheck, HandHeart, Home, KeyRound, Sprout, Users } from 'lucide-react';
import type { Service } from '../data/services';

const icons = {
  personal: HandHeart,
  home: Home,
  community: Users,
  transport: Bus,
  living: KeyRound,
  skills: Sprout,
  plan: CalendarCheck,
} as const;

/** The pictogram for a service, always decorative: the service name sits beside it. */
export default function ServiceIcon({ icon, className = 'h-6 w-6' }: { icon: Service['icon']; className?: string }) {
  const Icon = icons[icon];
  return <Icon className={className} aria-hidden="true" strokeWidth={1.75} />;
}
