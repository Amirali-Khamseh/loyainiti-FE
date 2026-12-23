import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, Mail, Plus, UserPlus } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { CountrySelect } from '../../components/CountrySelect';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/Select';
import { useToast } from '../../components/Toast';

type AdminBusiness = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  isPublished: boolean;
  ownerEmail: string | null;
  createdAt: string;
};

type Invite = 'sent' | 'failed' | 'not_needed';

export function ConsoleBusinessesPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const businesses = useQuery({
    queryKey: ['admin-businesses'],
    queryFn: () => api<AdminBusiness[]>('/api/admin/businesses'),
  });

  const filtered = (businesses.data ?? []).filter(
    (b) => b.name.toLowerCase().includes(search.toLowerCase()) ||
           (b.ownerEmail ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <span className="label">Console</span>
        <h1 className="display-2" style={{ marginTop: 8 }}>Businesses</h1>
        <p className="body-lg" style={{ color: 'var(--fg-2)', marginTop: 8 }}>
          Create business accounts, invite their owners and assign staff.
        </p>
      </header>

      <CreateBusinessForm />

      <input
        type="search"
        placeholder="Search by name or owner email…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: '100%', maxWidth: 400, padding: '10px 14px',
          borderRadius: 10, border: '1px solid var(--border-default)',
          font: 'var(--t-body)', background: 'var(--bg-card)', color: 'var(--fg-1)',
        }}
      />

      <Card padding={0}>
        {businesses.isLoading ? (
          <p className="body" style={{ padding: 24 }}>Loading…</p>
        ) : (
          <div>
            {filtered.map((b, i) => (
              <div key={b.id}>
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px',
                    borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                  onClick={() => setExpanded(expanded === b.id ? null : b.id)}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <p style={{ font: 'var(--t-body)', fontWeight: 600, margin: 0 }}>{b.name}</p>
                      <span className="caption" style={{
                        padding: '2px 8px', borderRadius: 10,
                        background: b.isPublished ? 'var(--success-bg)' : 'var(--bg-muted)',
                        color: b.isPublished ? 'var(--success)' : 'var(--fg-3)',
                      }}>
                        {b.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="caption" style={{ color: 'var(--fg-3)' }}>
                      /{b.slug} · {b.ownerEmail ?? 'no owner'}
                    </p>
                  </div>
                  <span className="caption" style={{ color: 'var(--fg-3)' }}>
                    {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                  {expanded === b.id ? <ChevronUp size={16} color="var(--fg-3)" /> : <ChevronDown size={16} color="var(--fg-3)" />}
                </div>

                {expanded === b.id && (
                  <div style={{ padding: '12px 20px 20px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-muted)' }}>
                    <AssignStaffForm businessId={b.id} toast={toast} qc={qc} />
                    <ResendInvite business={b} />
                  </div>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="body" style={{ padding: 24, color: 'var(--fg-3)' }}>No businesses found.</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

const EMPTY = { name: '', address: '', country: '', city: '', ownerName: '', ownerEmail: '' };

/** Businesses can't sign up themselves, so this is how they join. */
function CreateBusinessForm() {
  const toast = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);

  const field = (key: keyof typeof EMPTY) => ({
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, [key]: e.target.value }),
  });

  const mut = useMutation({
    mutationFn: () =>
      api<{ name: string; owner: { email: string }; invite: Invite }>('/api/admin/businesses', {
        method: 'POST',
        body: {
          name: draft.name.trim(),
          address: draft.address.trim() || undefined,
          country: draft.country || undefined,
          city: draft.city.trim() || undefined,
          owner: { name: draft.ownerName.trim(), email: draft.ownerEmail.trim() },
        },
      }),
    onSuccess: ({ name, owner, invite }) => {
      if (invite === 'sent') {
        toast.success(`${name} created. We emailed ${owner.email} a link to choose a password.`);
      } else if (invite === 'not_needed') {
        toast.success(`${name} created. ${owner.email} already had an account and is now the owner.`);
      } else {
        toast.error(`${name} created, but the email to ${owner.email} failed. Expand it below to send it again.`);
      }
      setDraft(EMPTY);
      setOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-businesses'] });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Could not create the business'),
  });

  if (!open) {
    return (
      <div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={16} /> New business
        </Button>
      </div>
    );
  }

  const complete =
    draft.name.trim().length >= 2 && draft.ownerName.trim().length >= 2 && draft.ownerEmail.includes('@');

  return (
    <Card padding={24}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mut.mutate();
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <h2 className="h3">New business</h2>
        <div style={formGrid}>
          <Input label="Business name" {...field('name')} />
          <Input label="Address (optional)" {...field('address')} />
          <CountrySelect
            label="Country (optional)"
            value={draft.country}
            onChange={(country) => setDraft({ ...draft, country })}
          />
          <Input label="City (optional)" {...field('city')} />
          <Input label="Owner name" {...field('ownerName')} />
          <Input label="Owner email" type="email" {...field('ownerEmail')} />
        </div>
        <p className="caption" style={{ color: 'var(--fg-3)', margin: 0 }}>
          The owner gets an email to choose a password. If the email already has an account, that person
          becomes the owner.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" loading={mut.isPending} disabled={!complete}>
            Create business
          </Button>
        </div>
      </form>
    </Card>
  );
}

const formGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: 16,
};

function ResendInvite({ business }: { business: AdminBusiness }) {
  const toast = useToast();
  const mut = useMutation({
    mutationFn: () => api<{ invite: Invite }>(`/api/admin/businesses/${business.id}/invite`, { method: 'POST' }),
    onSuccess: ({ invite }) => {
      if (invite === 'sent') toast.success(`Invite sent to ${business.ownerEmail}`);
      else if (invite === 'not_needed') toast.info(`${business.ownerEmail} has already chosen a password`);
      else toast.error('The email could not be sent. Try again later.');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Could not send the invite'),
  });

  return (
    <div style={{ marginTop: 16 }}>
      <Button variant="ghost" onClick={() => mut.mutate()} loading={mut.isPending}>
        <Mail size={16} /> Send owner invite again
      </Button>
    </div>
  );
}

function AssignStaffForm({
  businessId, toast, qc,
}: {
  businessId: string;
  toast: ReturnType<typeof useToast>;
  qc: ReturnType<typeof useQueryClient>;
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'manager' | 'staff'>('staff');

  const mut = useMutation({
    mutationFn: () =>
      api(`/api/admin/businesses/${businessId}/staff`, { method: 'POST', body: { email: email.trim(), role } }),
    onSuccess: () => {
      toast.success(`Added ${email.trim()} as ${role}`);
      setEmail('');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Could not assign staff'),
  });

  return (
    <div>
      <p className="label" style={{ marginBottom: 10 }}>Assign staff to this business</p>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px' }}>
          <Input
            label="User email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>
        <div>
          <p className="label" style={{ marginBottom: 6 }}>Role</p>
          <Select value={role} onValueChange={(v) => setRole(v as 'manager' | 'staff')}>
            <SelectTrigger style={{ height: 44 }}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() => { if (email.trim()) mut.mutate(); }}
          loading={mut.isPending}
          disabled={!email.trim()}
        >
          <UserPlus size={16} /> Assign
        </Button>
      </div>
    </div>
  );
}
