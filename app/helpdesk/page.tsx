'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, LoadingState } from '@/components/common/States';
import { StatusChip } from '@/components/common/StatusChip';

import { apiFetch as fetch } from '@/lib/apiBase';
import { getErrorMessage } from '@/lib/api';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { useEmployeeId } from '@/components/auth/useEmployeeId';
import { usePermissions } from '@/components/auth/usePermissions';
import { useToast } from '@/components/providers/ToastProvider';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminBadge,
  TailAdminTable,
  TailAdminTableHead,
  TailAdminTableBody,
  TailAdminTableRow,
  TailAdminTableCell,
  TailAdminInput,
  TailAdminSelect,
  TailAdminModal,
  TailAdminIcon,
  TailAdminAlert,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();

type Ticket = {
  id: string;
  employee_id: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
};

const CATEGORIES = ['General', 'IT', 'HR', 'Payroll', 'Admin'] as const;
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'] as const;

const getStatusColor = (st: string): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark' => {
  switch (st) {
    case 'Resolved':
    case 'Closed':
      return 'success';
    case 'In Progress':
      return 'info';
    case 'Open':
    default:
      return 'warning';
  }
};

const getPriorityColor = (pr: string): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark' => {
  switch (pr) {
    case 'Critical':
      return 'error';
    case 'High':
      return 'error';
    case 'Medium':
      return 'warning';
    case 'Low':
    default:
      return 'light';
  }
};

export default function HelpdeskPage() {
  const { user, token } = useAuth();
  const employeeId = useEmployeeId();
  const { hasPermission } = usePermissions();
  const { showToast } = useToast();
  const isAdmin = hasPermission('manage_helpdesk');

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [openModal, setOpenModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Open');

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    void fetchTickets();
  }, [token, isAdmin]);

  async function fetchTickets() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', '1');
      params.set('size', '50');
      if (!isAdmin && employeeId) {
        params.set('employee_id', employeeId);
      }

      const res = await fetch(`${API_BASE}/engagement/tickets?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.items || []);
      }
    } catch (e) {
      console.error(e);
      setError('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  }

  async function submitTicket() {
    if (!subject || !description) {
      setError('Subject and description are required');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/engagement/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          employee_id: employeeId,
          subject,
          description,
          category,
          priority
        })
      });

      if (res.ok) {
        showToast('Ticket created successfully', 'success');
        setOpenModal(false);
        setSubject('');
        setDescription('');
        setCategory('General');
        setPriority('Medium');
        setTimeout(() => fetchTickets(), 500);
      } else {
        const err = await res.json();
        setError(err.detail || 'Failed to submit ticket');
      }
    } catch {
      setError('Network error');
    }
  }

  async function updateTicketStatus(ticketId: string, newStatus: string) {
    try {
      const res = await fetch(`${API_BASE}/engagement/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        showToast(`Ticket status updated to ${newStatus}`, 'success');
        if (selectedTicket?.id === ticketId) {
          setSelectedTicket({ ...selectedTicket, status: newStatus });
        }
        setTimeout(() => fetchTickets(), 500);
      } else {
        const err = await res.json();
        setError(err.detail || 'Failed to update ticket');
      }
    } catch {
      setError('Network error');
    }
  }

  function openDetails(ticket: Ticket) {
    setSelectedTicket(ticket);
    setSubject(ticket.subject);
    setDescription(ticket.description);
    setCategory(ticket.category);
    setPriority(ticket.priority);
    setStatus(ticket.status);
    setDetailModal(true);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas px-4 py-6">
        <Breadcrumbs />
        <div className="mx-auto max-w-7xl">
          <LoadingState label="Loading tickets…" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader 
          title={isAdmin ? 'Request Hub Management' : 'My Request Hub'} 
          description={isAdmin ? 'Manage all helpdesk tickets across the organization.' : 'Submit and track your support requests.'}
          action={
            <TailAdminButton 
              startIcon={<TailAdminIcon name="plus" className="size-4" />}
              onClick={() => {
                setOpenModal(true);
                setSubject('');
                setDescription('');
                setCategory('General');
                setPriority('Medium');
              }}
            >
              Create New Ticket
            </TailAdminButton>
          } 
        />

        {error && <TailAdminAlert variant="error" onClose={() => setError(null)}>{error}</TailAdminAlert>}
        {success && <TailAdminAlert variant="success" onClose={() => setSuccess(null)}>{success}</TailAdminAlert>}

        <TailAdminCard>
          {tickets.length === 0 ? (
            <div className="py-12 text-center">
              <TailAdminIcon name="helpdesk" className="mx-auto mb-4 size-16 text-gray-300 dark:text-gray-600" />
              <h3 className="font-semibold text-secondary mb-1">
                {isAdmin ? 'No tickets yet.' : 'You have not submitted any helpdesk tickets.'}
              </h3>
              <p className="text-muted">Create the first ticket to get support started.</p>
              <TailAdminButton className="mt-4" startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenModal(true)}>
                Create New Ticket
              </TailAdminButton>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <TailAdminTable aria-label="Helpdesk tickets">
                <TailAdminTableHead>
                  <TailAdminTableRow>
                    <TailAdminTableCell isHeader>Date</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Subject</TailAdminTableCell>
                    {isAdmin && <TailAdminTableCell isHeader>Employee</TailAdminTableCell>}
                    <TailAdminTableCell isHeader>Category</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Priority</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                    <TailAdminTableCell isHeader><span className="sr-only">Actions</span></TailAdminTableCell>
                  </TailAdminTableRow>
                </TailAdminTableHead>
                <TailAdminTableBody>
                  {tickets.map(t => (
                    <TailAdminTableRow key={t.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                      <TailAdminTableCell>{new Date(t.created_at).toLocaleDateString()}</TailAdminTableCell>
                      <TailAdminTableCell className="font-medium text-secondary">{t.subject}</TailAdminTableCell>
                      {isAdmin && <TailAdminTableCell className="text-sm">{t.employee_id}</TailAdminTableCell>}
                      <TailAdminTableCell>{t.category}</TailAdminTableCell>
                      <TailAdminTableCell>
                        <TailAdminBadge color={getPriorityColor(t.priority)} variant="light">{t.priority}</TailAdminBadge>
                      </TailAdminTableCell>
                      <TailAdminTableCell>
                        <TailAdminBadge color={getStatusColor(t.status)} variant="light">{t.status}</TailAdminBadge>
                      </TailAdminTableCell>
                      <TailAdminTableCell>
                        <div className="flex items-center gap-1.5">
                          <TailAdminButton 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => openDetails(t)}
                            aria-label={`View ticket ${t.subject}`}
                          >
                            <TailAdminIcon name="search" className="size-4" />
                          </TailAdminButton>
                          {isAdmin && t.status !== 'Closed' && (
                            <TailAdminButton 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => openDetails(t)}
                              aria-label={`Edit ticket ${t.subject}`}
                            >
                              <TailAdminIcon name="assignment" className="size-4" />
                            </TailAdminButton>
                          )}
                        </div>
                      </TailAdminTableCell>
                    </TailAdminTableRow>
                  ))}
                </TailAdminTableBody>
              </TailAdminTable>
            </div>
          )}
        </TailAdminCard>

        {/* Ticket Creation Modal */}
        <TailAdminModal 
          open={openModal} 
          onClose={() => setOpenModal(false)} 
          title="Raise a Helpdesk Ticket" 
          size="md"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenModal(false)}>Cancel</TailAdminButton>
              <TailAdminButton onClick={submitTicket} disabled={!subject || !description}>
                Submit Ticket
              </TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            <TailAdminInput
              label="Subject"
              required
              value={subject}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
            />
            <div className="w-full">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Description <span className="ml-1 text-error-600" aria-hidden="true">*</span></label>
              <textarea
                rows={4}
                value={description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                placeholder="Detailed description of your issue or request"
                className="h-28 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminSelect
                label="Category"
                required
                value={category}
                onChange={(value: string) => setCategory(value)}
                options={CATEGORIES.map(c => ({ value: c, label: c }))}
              />
              <TailAdminSelect
                label="Priority"
                required
                value={priority}
                onChange={(value: string) => setPriority(value)}
                options={PRIORITIES.map(p => ({ value: p, label: p }))}
              />
            </div>
          </div>
        </TailAdminModal>

        {/* Ticket Detail Modal */}
        <TailAdminModal 
          open={detailModal} 
          onClose={() => setDetailModal(false)} 
          title="Ticket Details" 
          size="md"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setDetailModal(false)}>Close</TailAdminButton>
              {isAdmin && selectedTicket && selectedTicket.status !== 'Closed' && (
                <TailAdminButton 
                  onClick={() => {
                    updateTicketStatus(selectedTicket.id, status);
                    setDetailModal(false);
                  }}
                >
                  Update Status
                </TailAdminButton>
              )}
            </>
          }
        >
          {selectedTicket && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted mb-0.5 block">Subject</label>
                <p className="font-medium text-secondary">{selectedTicket.subject}</p>
              </div>
              <div>
                <label className="text-sm text-muted mb-0.5 block">Description</label>
                <p className="whitespace-pre-wrap text-secondary">{selectedTicket.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm text-muted mb-0.5 block">Category</label>
                  <p className="font-medium text-secondary">{selectedTicket.category}</p>
                </div>
                <div>
                  <label className="text-sm text-muted mb-0.5 block">Priority</label>
                  <TailAdminBadge color={getPriorityColor(selectedTicket.priority)} variant="light">{selectedTicket.priority}</TailAdminBadge>
                </div>
              </div>
              <div>
                <label className="text-sm text-muted mb-1 block">Status</label>
                {isAdmin ? (
                  <TailAdminSelect
                    value={status}
                    onChange={(value: string) => setStatus(value)}
                    options={STATUSES.map(s => ({ value: s, label: s }))}
                  />
                ) : (
                  <TailAdminBadge color={getStatusColor(status)} variant="light">{status}</TailAdminBadge>
                )}
              </div>
              <p className="text-xs text-muted">Created: {new Date(selectedTicket.created_at).toLocaleString()}</p>
            </div>
          )}
        </TailAdminModal>
      </div>
    </div>
  );
}