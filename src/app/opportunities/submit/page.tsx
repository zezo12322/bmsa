import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('en', 'shareOpportunity');

export default function Page() {
  return (
    <SiteShell locale="en" current="opportunities" path="/opportunities/submit">
      <FormPage locale="en" formKey="opportunity" />
    </SiteShell>
  );
}
