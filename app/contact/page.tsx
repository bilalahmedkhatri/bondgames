import { ContactPageContent } from '@/components/ContactPageContent';
import { resolveContactDepartment } from '@/lib/contact-departments';
import { getCreators } from '@/lib/db/creators';
import type { Creator } from '@/lib/types';

const CORE_TEAM_GROUPS: Creator['teamGroup'][] = ['management', 'engineer', 'developer', 'marketer', 'analyst'];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ dept?: string | string[] }> }) {
  const { dept } = await searchParams;
  const department = resolveContactDepartment(dept);
  const creators = await getCreators();
  const coreTeam = creators.filter((creator) => CORE_TEAM_GROUPS.includes(creator.teamGroup));
  return <ContactPageContent key={department} initialDepartment={department} creators={coreTeam} />;
}
