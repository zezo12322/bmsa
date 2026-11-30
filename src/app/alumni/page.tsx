import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('en', 'alumni');

export default function Page() {
  return (
    <SiteShell locale="en" current="alumni" path="/alumni">
      <FormPage locale="en" formKey="alumni" />
    </SiteShell>
  );
}
