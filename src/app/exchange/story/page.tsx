import SiteShell from '@/components/site/SiteShell';
import { FormPage } from '@/components/site/ResourcePages';
import { pageMetadata } from '@/lib/routes';

export const metadata = pageMetadata('en', 'shareStory');

export default function Page() {
  return (
    <SiteShell locale="en" current="exchange" path="/exchange/story">
      <FormPage locale="en" formKey="story" />
    </SiteShell>
  );
}
