import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('ar', 'mentoring');

export default function Page() {
  return (
    <SiteShell locale="ar" current="mentoring" path="/mentoring">
      <FormPage locale="ar" formKey="mentoring" />
    </SiteShell>
  );
}
