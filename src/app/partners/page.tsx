import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('en', 'partners');

export default function Page() {
  return (
    <SiteShell locale="en" current="partners" path="/partners">
      <FormPage locale="en" formKey="partner" />
    </SiteShell>
  );
}
