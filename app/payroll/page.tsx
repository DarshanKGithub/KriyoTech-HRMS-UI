'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, LoadingState } from '@/components/common/States';

import { apiFetch as fetch } from '@/lib/apiBase';
import { getErrorMessage } from '@/lib/api';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { useRouter } from 'next/navigation';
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
  TailAdminModal,
  TailAdminIcon,
  TailAdminAlert,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();

type Salary = {
  id: string;
  employee_id: string;
  base_salary: number;
  grade?: string;
  currency: string;
};

type PayslipComponent = {
  id: string;
  component_name: string;
  component_type: string;
  amount: number;
};

type Payslip = {
  id: string;
  employee_id: string;
  month: number;
  year: number;
  base_salary: number;
  gross_salary: number;
  total_deductions: number;
  total_tax: number;
  net_salary: number;
  days_worked: number;
  days_absent: number;
  status: string;
};

type PayslipDetail = Payslip & {
  components: PayslipComponent[];
};

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getStatusColor = (status: string): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark' => {
  switch (status) {
    case 'paid':
    case 'approved':
      return 'success';
    case 'draft':
      return 'warning';
    default:
      return 'light';
  }
};

export default function PayrollPage() {
  const auth = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const [salary, setSalary] = useState<Salary | null>(null);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<PayslipDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canProcessPayroll = hasPermission('process_payroll');

  useEffect(() => {
    if (auth.status === 'ready' && !auth.user) {
      router.push('/login');
    } else if (auth.status === 'ready' && auth.token) {
      fetchSalary();
      fetchPayslips();
    }
  }, [auth.status, auth.token, router]);

  async function fetchSalary() {
    try {
      const res = await fetch(`${API_BASE}/payroll/salary`, {
        headers: { Authorization: auth.token ? `Bearer ${auth.token}` : '' },
      });
      if (res.ok) {
        const data = await res.json();
        setSalary(data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load salary information');
    } finally {
      setLoading(false);
    }
  }

  async function fetchPayslips() {
    try {
      const url = new URL(`${API_BASE}/payroll/payslips`);
      url.searchParams.set('size', '50');
      const res = await fetch(url.toString(), {
        headers: { Authorization: auth.token ? `Bearer ${auth.token}` : '' },
      });
      if (res.ok) {
        const payload = await res.json();
        setPayslips(payload.items || []);
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function viewPayslipDetails(payslipId: string) {
    try {
      const res = await fetch(`${API_BASE}/payroll/payslips/${payslipId}`, {
        headers: { Authorization: auth.token ? `Bearer ${auth.token}` : '' },
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedPayslip(data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load payslip details');
    }
  }

  async function downloadPayslipPDF(payslipId: string) {
    try {
      const res = await fetch(`${API_BASE}/payroll/payslips/${payslipId}/pdf`, {
        headers: { Authorization: auth.token ? `Bearer ${auth.token}` : '' },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const payslip = payslips.find(p => p.id === payslipId);
        a.download = `Payslip_${payslip?.month || 'unknown'}_${payslip?.year || 'unknown'}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setSuccess('Payslip downloaded successfully');
      } else {
        setError('Failed to download payslip');
      }
    } catch (err) {
      console.error(err);
      setError('Error downloading payslip');
    }
  }

  async function sendPayslipEmail(payslipId: string) {
    if (!canProcessPayroll) {
      setError('You do not have permission to email payslips');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/payroll/payslips/${payslipId}/send-email`, {
        method: 'POST',
        headers: { Authorization: auth.token ? `Bearer ${auth.token}` : '' },
      });
      if (res.ok) {
        setSuccess('Payslip sent via email successfully');
      } else {
        setError('Failed to send payslip via email');
      }
    } catch (err) {
      console.error(err);
      setError('Error sending payslip email');
    }
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const formatCurrency = (amount: number, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  };

  if (auth.status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <LoadingState label="Loading payroll dashboard" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <LoadingState key={i} label="Loading metric card" />
            ))}
          </div>
          <LoadingState label="Loading payslips table" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader title="Pay & compensation" description="Salary details, published payslips and compensation records, together." />

        {/* Alerts */}
        {success && <TailAdminAlert variant="success" onClose={() => setSuccess(null)} className="mb-4">{success}</TailAdminAlert>}
        {error && <TailAdminAlert variant="error" onClose={() => setError(null)} className="mb-4">{error}</TailAdminAlert>}

        {/* Payroll Highlights */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
          {(() => {
            const highlights = [
              { label: 'Payroll cycle', value: 'Monthly', icon: 'calendar' },
              { label: 'Payslips', value: payslips.length.toString(), icon: 'receipt' },
              { label: 'Status', value: loading ? 'Syncing' : 'Ready', icon: 'info' },
            ] as const;
            return highlights;
          })().map((item) => (
            <TailAdminCard key={item.label} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-muted">{item.label}</p>
                  <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-secondary tabular-nums">{item.value}</p>
                </div>
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <TailAdminIcon name={item.icon} className="size-5" />
                </span>
              </div>
            </TailAdminCard>
          ))}
        </div>

        {/* Salary Summary */}
        {salary && (
          <TailAdminCard className="mb-6 p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <TailAdminIcon name="payment" className="size-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-secondary">Current Salary Structure</h3>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line">
                <p className="text-sm font-medium text-muted">Base Salary</p>
                <p className="mt-1 text-xl font-semibold text-secondary">{salary.currency} {salary.base_salary.toLocaleString()}</p>
                <p className="mt-1 text-xs text-muted">Monthly</p>
              </div>
              <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line">
                <p className="text-sm font-medium text-muted">Grade</p>
                <p className="mt-1 text-xl font-semibold text-secondary">{salary.grade || 'N/A'}</p>
              </div>
              <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line">
                <p className="text-sm font-medium text-muted">Currency</p>
                <p className="mt-1 text-xl font-semibold text-secondary">{salary.currency}</p>
              </div>
              <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line">
                <p className="text-sm font-medium text-muted">Employee ID</p>
                <p className="mt-1 text-xl font-semibold text-secondary">{salary.employee_id}</p>
              </div>
            </div>
          </TailAdminCard>
        )}

        {/* Payslips Table */}
        <TailAdminCard className="overflow-hidden">
          <div className="px-5 py-4 border-b border-line">
            <h3 className="text-lg font-semibold text-secondary">Your Payslips</h3>
          </div>

          {payslips.length > 0 ? (
            <div className="overflow-x-auto">
              <TailAdminTable aria-label="Your payslips">
                <TailAdminTableHead>
                  <TailAdminTableRow>
                    <TailAdminTableCell isHeader>Month</TailAdminTableCell>
                    <TailAdminTableCell isHeader className="text-right">Gross Salary</TailAdminTableCell>
                    <TailAdminTableCell isHeader className="text-right">Deductions</TailAdminTableCell>
                    <TailAdminTableCell isHeader className="text-right">Net Salary</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Actions</TailAdminTableCell>
                  </TailAdminTableRow>
                </TailAdminTableHead>
                <TailAdminTableBody>
                  {payslips.map((p) => (
                    <TailAdminTableRow key={p.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                      <TailAdminTableCell className="font-medium text-secondary">{monthNames[p.month - 1]} {p.year}</TailAdminTableCell>
                      <TailAdminTableCell className="font-semibold text-right text-secondary">₹{p.gross_salary.toLocaleString()}</TailAdminTableCell>
                      <TailAdminTableCell className="font-medium text-right text-error">₹{p.total_deductions.toLocaleString()}</TailAdminTableCell>
                      <TailAdminTableCell className="font-bold text-right text-brand-600">₹{p.net_salary.toLocaleString()}</TailAdminTableCell>
                      <TailAdminTableCell>
                        <TailAdminBadge color={getStatusColor(p.status)} variant="light">
                          {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                        </TailAdminBadge>
                      </TailAdminTableCell>
                      <TailAdminTableCell>
                        <div className="flex items-center gap-2">
                          <TailAdminButton
                            variant="outline"
                            size="sm"
                            onClick={() => viewPayslipDetails(p.id)}
                          >
                            <TailAdminIcon name="receipt" className="size-4 mr-1" />
                            View
                          </TailAdminButton>
                          <TailAdminButton
                            variant="outline"
                            size="sm"
                            onClick={() => downloadPayslipPDF(p.id)}
                          >
                            <TailAdminIcon name="download" className="size-4 mr-1" />
                            PDF
                          </TailAdminButton>
                          {canProcessPayroll && (
                            <TailAdminButton
                              variant="outline"
                              size="sm"
                              onClick={() => sendPayslipEmail(p.id)}
                            >
                              <TailAdminIcon name="mail" className="size-4 mr-1" />
                              Email
                            </TailAdminButton>
                          )}
                        </div>
                      </TailAdminTableCell>
                    </TailAdminTableRow>
                  ))}
                </TailAdminTableBody>
              </TailAdminTable>
            </div>
          ) : (
            <div className="px-5 py-12 text-center">
              <TailAdminIcon name="receipt" className="mx-auto mb-3 size-12 text-gray-300 dark:text-gray-600" />
              <p className="font-semibold text-secondary mb-1">No payslips available yet</p>
              <p className="text-muted">Once payroll is processed, your latest slips will appear here.</p>
            </div>
          )}
        </TailAdminCard>

        {/* Payslip Detail Modal */}
        <TailAdminModal
          open={!!selectedPayslip}
          onClose={() => setSelectedPayslip(null)}
          title={selectedPayslip ? `Payslip - ${monthNames[selectedPayslip.month - 1]} ${selectedPayslip.year}` : 'Payslip Details'}
          size="lg"
        >
          {selectedPayslip && (
            <div className="space-y-5">
              {/* Summary Section */}
              <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-sm font-medium text-muted">Gross Salary</p>
                    <p className="mt-1 text-lg font-bold text-secondary">₹{selectedPayslip.gross_salary.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Deductions</p>
                    <p className="mt-1 text-lg font-bold text-error">₹{selectedPayslip.total_deductions.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Tax</p>
                    <p className="mt-1 text-lg font-bold text-warning">₹{selectedPayslip.total_tax.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Net Salary</p>
                    <p className="mt-1 text-lg font-bold text-brand-600">₹{selectedPayslip.net_salary.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Attendance */}
              <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted">Days Worked</p>
                    <p className="mt-1 text-lg font-bold text-secondary">{selectedPayslip.days_worked}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Days Absent</p>
                    <p className="mt-1 text-lg font-bold text-secondary">{selectedPayslip.days_absent}</p>
                  </div>
                </div>
              </div>

              {/* Components Breakdown */}
              <div>
                <h3 className="text-lg font-semibold text-secondary mb-3">Components Breakdown</h3>
                {selectedPayslip.components && selectedPayslip.components.length > 0 ? (
                  <div className="space-y-2">
                    {selectedPayslip.components.map((comp) => (
                      <TailAdminCard key={comp.id} className="p-4 flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-secondary">{comp.component_name}</p>
                          <TailAdminBadge
                            color={comp.component_type === 'earning' ? 'success' : comp.component_type === 'deduction' ? 'error' : 'warning'}
                            variant="light"
                            className="mt-1"
                          >
                            {comp.component_type}
                          </TailAdminBadge>
                        </div>
                        <p className="text-lg font-bold ml-4"
                          style={{
                            color: comp.component_type === 'earning' ? '#12b76a' :
                              comp.component_type === 'deduction' ? '#f04438' : '#f79009'
                          }}
                        >
                          ₹{comp.amount.toLocaleString()}
                        </p>
                      </TailAdminCard>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted py-4">No component details available</p>
                )}
              </div>
            </div>
          )}
        </TailAdminModal>
      </div>
    </div>
  );
}