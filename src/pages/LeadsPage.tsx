import { useState, useEffect, useCallback, useRef } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { API_BASE_URL } from '../config';
import type { Inquiry } from '../types';

// ─── CSV Export Dropdown ─────────────────────────────────
type ExportRange = 'all' | '7days' | 'month' | 'year' | 'custom';

function ExportDropdown({ leads }: { leads: Inquiry[] }) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<ExportRange>('all');
  const [customFrom, setCustomFrom] = useState<Date | null>(null);
  const [customTo, setCustomTo] = useState<Date | null>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filterLeads = (): Inquiry[] => {
    const now = new Date();
    if (range === '7days') {
      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - 7);
      return leads.filter(l => new Date(l.createdAt) >= cutoff);
    }
    if (range === 'month') {
      const cutoff = new Date(now);
      cutoff.setMonth(cutoff.getMonth() - 1);
      return leads.filter(l => new Date(l.createdAt) >= cutoff);
    }
    if (range === 'year') {
      const cutoff = new Date(now);
      cutoff.setFullYear(cutoff.getFullYear() - 1);
      return leads.filter(l => new Date(l.createdAt) >= cutoff);
    }
    if (range === 'custom' && customFrom && customTo) {
      const from = new Date(customFrom);
      from.setHours(0, 0, 0, 0);
      const to = new Date(customTo);
      to.setHours(23, 59, 59, 999);
      return leads.filter(l => {
        const d = new Date(l.createdAt);
        return d >= from && d <= to;
      });
    }
    return leads;
  };

  const downloadCSV = () => {
    const data = filterLeads();
    if (data.length === 0) {
      alert('No leads found for the selected date range.');
      return;
    }
    const headers = ['#', 'Name', 'Email', 'Phone', 'Requirement', 'Status', 'Date'];
    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = data.map((l, i) => [
      i + 1,
      escape(l.name),
      escape(l.email),
      escape(l.contactNumber),
      escape(l.requirement),
      escape(l.status),
      escape(new Date(l.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })),
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const rangeLabel = range === '7days' ? 'last-7-days'
      : range === 'month' ? 'last-month'
      : range === 'year' ? 'last-year'
      : range === 'custom' && customFrom && customTo ? `${customFrom.toISOString().slice(0, 10)}_to_${customTo.toISOString().slice(0, 10)}`
      : 'all';
    a.href = url;
    a.download = `neuraa-leads-${rangeLabel}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  const canDownload = range !== 'custom' || (!!customFrom && !!customTo && customFrom <= customTo);

  return (
    <div className="export-dropdown" ref={dropRef}>
      <button
        className="btn btn--ghost export-dropdown__trigger"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export CSV
        <svg className={`export-dropdown__chevron ${open ? 'open' : ''}`} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="export-dropdown__panel" role="menu">
          <p className="export-dropdown__label">Select date range</p>

          <div className="export-dropdown__options">
            {([
              { value: 'all',    label: 'All Time' },
              { value: '7days', label: 'Last 7 Days' },
              { value: 'month', label: 'Last Month' },
              { value: 'year',  label: 'Last Year' },
              { value: 'custom', label: 'Custom Range' },
            ] as { value: ExportRange; label: string }[]).map(opt => (
              <button
                key={opt.value}
                className={`export-dropdown__option ${range === opt.value ? 'active' : ''}`}
                onClick={() => setRange(opt.value)}
                role="menuitem"
              >
                <span className="export-dropdown__radio" />
                {opt.label}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <div className="export-dropdown__dates">
              <div className="export-dropdown__date-field">
                <label>From</label>
                <DatePicker
                  selected={customFrom}
                  onChange={(date: Date | null) => setCustomFrom(date)}
                  selectsStart
                  startDate={customFrom || undefined}
                  endDate={customTo || undefined}
                  placeholderText="Start Date"
                  className="react-datepicker-custom"
                  dateFormat="dd MMM yyyy"
                />
              </div>
              <div className="export-dropdown__date-field">
                <label>To</label>
                <DatePicker
                  selected={customTo}
                  onChange={(date: Date | null) => setCustomTo(date)}
                  selectsEnd
                  startDate={customFrom || undefined}
                  endDate={customTo || undefined}
                  minDate={customFrom || undefined}
                  placeholderText="End Date"
                  className="react-datepicker-custom"
                  dateFormat="dd MMM yyyy"
                />
              </div>
            </div>
          )}

          <div className="export-dropdown__footer">
            <span className="export-dropdown__count">
              {filterLeads().length} lead{filterLeads().length !== 1 ? 's' : ''} selected
            </span>
            <button
              className="btn btn--primary"
              style={{ padding: '7px 16px', fontSize: '13px' }}
              onClick={downloadCSV}
              disabled={!canDownload}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Lead Detail Modal ─────────────────────────────────────
function LeadModal({ lead, onClose }: { lead: Inquiry; onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    const confirmMsg = newStatus === 'completed' 
      ? 'Mark this lead as Completed?' 
      : 'Mark this lead as Pending?';

    if (!window.confirm(confirmMsg)) {
      e.target.value = lead.status;
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/inquiries/${lead.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      lead.status = newStatus;
    } catch {
      alert('Failed to update status. Please try again.');
      e.target.value = lead.status;
    }
  };

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal">
        <div className="modal__header">
          <div className="modal__avatar">{lead.name.charAt(0).toUpperCase()}</div>
          <div className="modal__header-info">
            <h2 className="modal__title" id="modal-title">{lead.name}</h2>
            <span className="modal__badge">New Lead</span>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="modal__body">
          <div className="modal__section">
            <p className="modal__section-label">Contact Information</p>
            <div className="modal__fields">
              <div className="modal__field">
                <span className="modal__field-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <div>
                  <span className="modal__field-label">Full Name</span>
                  <span className="modal__field-value">{lead.name}</span>
                </div>
              </div>
              <div className="modal__field">
                <span className="modal__field-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <div>
                  <span className="modal__field-label">Email Address</span>
                  <a href={`mailto:${lead.email}`} className="modal__field-value modal__field-value--link">
                    {lead.email}
                  </a>
                </div>
              </div>
              <div className="modal__field">
                <span className="modal__field-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.5 16c.5 0 .5.92.5.92z" />
                  </svg>
                </span>
                <div>
                  <span className="modal__field-label">Contact Number</span>
                  <a href={`tel:${lead.contactNumber}`} className="modal__field-value modal__field-value--link">
                    {lead.contactNumber}
                  </a>
                </div>
              </div>
              <div className="modal__field">
                <span className="modal__field-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <div>
                  <span className="modal__field-label">Submitted On</span>
                  <span className="modal__field-value">{formatDate(lead.createdAt)}</span>
                </div>
              </div>
              <div className="modal__field">
                <span className="modal__field-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </span>
                <div>
                  <span className="modal__field-label">Status</span>
                  <select 
                    defaultValue={lead.status} 
                    onChange={handleStatusChange}
                    style={{ padding: '0.2rem', borderRadius: '4px', border: '1px solid #ccc', marginTop: '0.2rem' }}
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="modal__section">
            <p className="modal__section-label">Requirement / Message</p>
            <div className="modal__requirement">{lead.requirement}</div>
          </div>
        </div>

        <div className="modal__footer">
          <a href={`mailto:${lead.email}?subject=Re: Your Neuraa Inquiry&body=Hi ${encodeURIComponent(lead.name)},%0D%0A%0D%0A`} className="btn btn--primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
            Reply via Email
          </a>
          <button className="btn btn--ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Leads Page ───────────────────────────────────────────
export default function LeadsPage() {
  const [leads, setLeads] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedLead, setSelectedLead] = useState<Inquiry | null>(null);

  const handleStatusChangeList = async (leadId: string, currentStatus: string, newStatus: string) => {
    const confirmMsg = newStatus === 'completed' 
      ? 'Mark this lead as Completed?' 
      : 'Mark this lead as Pending?';

    if (!window.confirm(confirmMsg)) return false;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/inquiries/${leadId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
      return true;
    } catch {
      alert('Failed to update status. Please try again.');
      return false;
    }
  };

  const fetchLeads = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/inquiries`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: Inquiry[] = await res.json();
      setLeads(data);
    } catch {
      setError('Could not load leads. Is the API server running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads, refreshKey]);

  const filtered = leads.filter(l => {
    const q = search.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.contactNumber.includes(q) ||
      l.requirement.toLowerCase().includes(q)
    );
  });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

  const completedCount = leads.filter(l => l.status === 'completed').length;
  const pendingCount = leads.filter(l => l.status === 'pending').length;

  return (
    <>
      <header className="dashboard__header">
        <div>
          <h1 className="dashboard__title">Leads</h1>
          <p className="dashboard__subtitle">Click any row to view full lead details.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="leads__search-wrap">
            <svg className="leads__search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="leads-search"
              className="leads__search"
              type="text"
              placeholder="Search leads…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <ExportDropdown leads={leads} />
          <button className="btn btn--ghost" onClick={() => setRefreshKey(k => k + 1)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            Refresh
          </button>
        </div>
      </header>

      <div className="leads__stats">
        <div className="leads__stat">
          <span className="leads__stat-number">{leads.length}</span>
          <span className="leads__stat-label">Total Leads</span>
        </div>
        <div className="leads__stat">
          <span className="leads__stat-number">{pendingCount}</span>
          <span className="leads__stat-label">Pending</span>
        </div>
        <div className="leads__stat" style={{ borderColor: 'rgba(22, 163, 74, 0.2)' }}>
          <span className="leads__stat-number" style={{ color: '#16a34a' }}>{completedCount}</span>
          <span className="leads__stat-label">Completed</span>
        </div>
        <div className="leads__stat">
          <span className="leads__stat-number">{filtered.length}</span>
          <span className="leads__stat-label">Showing</span>
        </div>
      </div>

      {error && (
        <div className="dashboard__fetch-error" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div className="leads__table-wrap">
        {loading ? (
          <div className="leads__loading">
            <div className="spinner" />
            <span>Loading leads…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="leads__empty">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <p>{search ? 'No leads match your search.' : 'No leads submitted yet.'}</p>
          </div>
        ) : (
          <table className="leads__table" aria-label="Leads table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Requirement</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead, idx) => (
                <tr
                  key={lead.id}
                  className="leads__row leads__row--clickable"
                  onClick={() => setSelectedLead(lead)}
                  title="Click to view full details"
                >
                  <td className="leads__td-num">{idx + 1}</td>
                  <td>
                    <div className="leads__name-cell">
                      <div className="leads__avatar">{lead.name.charAt(0).toUpperCase()}</div>
                      <span>{lead.name}</span>
                    </div>
                  </td>
                  <td><span className="leads__email-text">{lead.email}</span></td>
                  <td className="leads__td-phone">{lead.contactNumber}</td>
                  <td><div className="leads__requirement">{lead.requirement}</div></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <select 
                      value={lead.status} 
                      onChange={async (e) => {
                        const newVal = e.target.value;
                        const success = await handleStatusChangeList(lead.id, lead.status, newVal);
                        if (!success) e.target.value = lead.status;
                      }}
                      className={`leads__status-select ${lead.status === 'completed' ? 'leads__status-select--done' : ''}`}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="completed">✅ Completed</option>
                    </select>
                  </td>
                  <td className="leads__td-date">{formatDate(lead.createdAt)}</td>
                  <td className="leads__td-action"><span className="leads__view-btn">View →</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedLead && (
        <LeadModal lead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}
    </>
  );
}
