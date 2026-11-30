import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('ar', 'shareStory');

export default function Page() {
  return (
    <SiteShell locale="ar" current="exchange" path="/exchange/story">
      <FormPage locale="ar" formKey="story" />
    </SiteShell>
  );
}
