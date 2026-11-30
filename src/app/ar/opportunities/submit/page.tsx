import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('ar', 'shareOpportunity');

export default function Page() {
  return (
    <SiteShell locale="ar" current="opportunities" path="/opportunities/submit">
      <FormPage locale="ar" formKey="opportunity" />
    </SiteShell>
  );
}
