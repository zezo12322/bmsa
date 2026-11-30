import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('ar', 'alumni');

export default function Page() {
  return (
    <SiteShell locale="ar" current="alumni" path="/alumni">
      <FormPage locale="ar" formKey="alumni" />
    </SiteShell>
  );
}
