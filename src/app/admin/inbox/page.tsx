import Link from 'next/link';
import { requireAdminPage } from '@/app/admin/auth';
import { publicForms } from '@/lib/public-forms';

export const revalidate = 0;

type InboxRow = {
  id: string;
  kind: string;
  name: string;
  email: string;
  phone: string;
  organization: string | null;
  stage: string | null;
  topic: string | null;
  help: string[] | null;
  message: string | null;
  created_at: string;
};

const kinds: { value: string; label: string }[] = [
  { value: 'partner', label: 'Partners' },
  { value: 'mentee', label: 'Mentees' },
  { value: 'mentor', label: 'Mentors' },
  { value: 'alumni', label: 'Alumni' },
];

/** Option value → English label, e.g. sponsorship → "Sponsor an event or campaign". */
const optionLabels = new Map(
  Object.values(publicForms).flatMap((form) =>
    form.fields.flatMap((field) => ('options' in field && field.options ? field.options : []).map((o) => [o.value, o.label.en] as const)),
  ),
);

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind = 'partner' } = await searchParams;
  const context = await requireAdminPage();

  if (context.configError) {
    return (
      <section className="admin-card">
        <h1>Supabase setup required</h1>
        <p>{context.configError}</p>
      </section>
    );
  }
  if (!context.isAdmin) {
    return (
      <section className="admin-card">
        <h1>Admin access required</h1>
        <p>Your account is not listed in admin_users.</p>
      </section>
    );
  }

  const { data, error } = await context.supabase!.from('bmsa_inbox').select('*').order('created_at', { ascending: false });
  if (error) {
    return (
      <section className="admin-card">
        <h1>Inbox</h1>
        <p className="admin-error">
          {error.message} — if the table is missing, run <code>supabase/migrations/20261202_public_submissions.sql</code>.
        </p>
      </section>
    );
  }

  const all = (data || []) as InboxRow[];
  const rows = all.filter((row) => row.kind === kind);

  return (
    <section className="admin-card">
      <div className="admin-card-header">
        <div>
          <h1>Inbox</h1>
          <p>View-only. Sign-ups from the Partners, Mentoring and Alumni pages. Contact details are private.</p>
        </div>
      </div>
      <div className="table-actions" style={{ marginBottom: 16 }}>
        {kinds.map((item) => (
          <Link key={item.value} href={`/admin/inbox?kind=${item.value}`} className={item.value === kind ? 'admin-button' : 'admin-button secondary'}>
            {item.label} ({all.filter((row) => row.kind === item.value).length})
          </Link>
        ))}
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>{kind === 'partner' ? 'Organization / interest' : 'Year / field'}</th>
              <th>Message</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.name}</strong>
                    {kind === 'alumni' && row.organization ? (
                      <>
                        <br />
                        <small>{row.organization}</small>
                      </>
                    ) : null}
                  </td>
                  <td>
                    {row.email}
                    <br />
                    {row.phone}
                  </td>
                  <td style={{ maxWidth: '240px' }}>
                    {kind === 'partner' ? row.organization : row.stage}
                    {row.topic ? (
                      <>
                        <br />
                        <small>{optionLabels.get(row.topic) || row.topic}</small>
                      </>
                    ) : null}
                    {row.help?.length ? (
                      <>
                        <br />
                        <small>Can help: {row.help.map((value) => optionLabels.get(value) || value).join(', ')}</small>
                      </>
                    ) : null}
                  </td>
                  <td style={{ maxWidth: '320px', wordBreak: 'break-word', whiteSpace: 'pre-line' }}>{row.message || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(row.created_at).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      timeZone: 'Africa/Cairo',
                    })}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="empty-cell">
                  Nothing here yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
