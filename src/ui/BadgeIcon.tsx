/**
 * Sprint 10 — resolver from a serialisable BadgeIconName to a JSX icon.
 *
 * BadgeDef.icon is a string so the master data stays trivially comparable /
 * persistable / unit-testable. This single component is the only place that
 * has to know which JSX component renders each icon name. All callers
 * (BadgeCard, BadgeUnlockToast, LegendaryBadgeUnlockCelebration) go through
 * here.
 */

import type { BadgeIconName } from '../badges/master';
import {
  CheckCircleIcon,
  ClockIcon,
  FlameIcon,
  FootprintIcon,
  MoonIcon,
  MountainIcon,
  SparkleIcon,
  SunriseIcon,
} from './icons';

export type BadgeIconProps = {
  name: BadgeIconName;
};

export function BadgeIcon({ name }: BadgeIconProps) {
  switch (name) {
    case 'icon-flame':
      return <FlameIcon />;
    case 'icon-check-circle':
      return <CheckCircleIcon />;
    case 'icon-clock':
      return <ClockIcon />;
    case 'icon-sparkle':
      return <SparkleIcon />;
    case 'icon-mountain':
      return <MountainIcon />;
    case 'icon-sunrise':
      return <SunriseIcon />;
    case 'icon-moon':
      return <MoonIcon />;
    case 'icon-footprint':
      return <FootprintIcon />;
    default: {
      // Exhaustiveness guard: if a new BadgeIconName is added without a
      // case here, TS will catch it.
      const _exhaustive: never = name;
      void _exhaustive;
      return null;
    }
  }
}
