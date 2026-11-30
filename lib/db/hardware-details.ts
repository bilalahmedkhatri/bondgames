import hardwareDetails from '@/lib/data/hardware-details.json';
import type { HardwareDetail } from '@/lib/types';

const DETAILS = hardwareDetails as unknown as Record<string, HardwareDetail>;

export function getHardwareDetailSlugs(): string[] {
  return Object.keys(DETAILS);
}

export function getHardwareDetail(slug: string): HardwareDetail | undefined {
  return DETAILS[slug];
}
