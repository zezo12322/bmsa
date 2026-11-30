import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('ar', 'partners');

export default function Page() {
  return (
    <SiteShell locale="ar" current="partners" path="/partners">
      <FormPage locale="ar" formKey="partner" />
    </SiteShell>
  );
}
