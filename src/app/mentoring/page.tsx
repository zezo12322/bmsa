import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('en', 'mentoring');

export default function Page() {
  return (
    <SiteShell locale="en" current="mentoring" path="/mentoring">
      <FormPage locale="en" formKey="mentoring" />
    </SiteShell>
  );
}
