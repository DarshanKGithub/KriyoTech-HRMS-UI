import type { AuthUser } from '@/components/auth/AuthContext';
import { hasFeature } from '@/lib/entitlements';

export type RoutePolicy = {
  href: string; label: string; icon: string; section: string;
  permissions?: string[]; entitlement?: string; platformOnly?: boolean;
  employeeOnly?: boolean; organizationOnly?: boolean; hidden?: boolean;
};
export const navigation: RoutePolicy[] = [
  { href: '/dashboard', label: 'Dashboard', icon: 'home', section: 'Overview', permissions: ['view_dashboard'] },
  { href: '/my-worklife', label: 'My workspace', icon: 'worklife', section: 'Overview', employeeOnly: true },
  { href: '/todo', label: 'My tasks', icon: 'todo', section: 'Overview', permissions: ['view_tasks'], employeeOnly: true },
  { href: '/notifications', label: 'Notifications', icon: 'notifications', section: 'Overview' },
  { href: '/employees', label: 'Employee directory', icon: 'people', section: 'People', permissions: ['view_employee'], organizationOnly: true },
  { href: '/employees/create', label: 'Add employee', icon: 'people', section: 'People', permissions: ['create_employee'], organizationOnly: true, hidden: true },
  { href: '/org-chart', label: 'Organization chart', icon: 'hierarchy', section: 'People', permissions: ['view_employee'], organizationOnly: true },
  { href: '/organization', label: 'Organization hierarchy', icon: 'hierarchy', section: 'People', permissions: ['view_org'], organizationOnly: true, hidden: true },
  { href: '/org/departments', label: 'Departments', icon: 'people', section: 'People', permissions: ['manage_org'], organizationOnly: true },
  { href: '/org/designations', label: 'Designations', icon: 'badge', section: 'People', permissions: ['manage_org'], organizationOnly: true },
  { href: '/documents', label: 'Document center', icon: 'docs', section: 'People', permissions: ['view_employee'], entitlement: 'document_management', organizationOnly: true },
  { href: '/recruitment', label: 'Recruitment & candidates', icon: 'recruitment', section: 'Talent & lifecycle', permissions: ['manage_recruitment'], organizationOnly: true },
  { href: '/lifecycle', label: 'Onboarding & offboarding', icon: 'workflow', section: 'Talent & lifecycle', permissions: ['manage_onboarding', 'manage_exit_management'], organizationOnly: true },
  { href: '/attendance', label: 'Attendance', icon: 'attendance', section: 'Time & attendance', permissions: ['view_attendance', 'view_attendance_own'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/timesheets', label: 'Timesheets', icon: 'timesheet', section: 'Time & attendance', permissions: ['view_attendance', 'view_attendance_own'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/info', label: 'Attendance corrections', icon: 'regularization', section: 'Time & attendance', permissions: ['request_attendance_correction', 'approve_attendance'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/overtime', label: 'Overtime', icon: 'overtime', section: 'Time & attendance', permissions: ['view_attendance', 'view_attendance_own'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/comp-off', label: 'Compensatory leave', icon: 'compOff', section: 'Time & attendance', permissions: ['view_attendance', 'view_attendance_own'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/shifts', label: 'Shift management', icon: 'calendar', section: 'Time & attendance', permissions: ['manage_shifts'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/rosters', label: 'Shift rosters', icon: 'roster', section: 'Time & attendance', permissions: ['manage_attendance'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/attendance/biometrics', label: 'Biometric devices', icon: 'biometrics', section: 'Time & attendance', permissions: ['manage_attendance'], entitlement: 'attendance_tracking', organizationOnly: true },
  { href: '/leaves', label: 'Leave & approvals', icon: 'leave', section: 'Time & attendance', permissions: ['view_leave', 'view_leave_own', 'request_leave'], entitlement: 'leave_management', organizationOnly: true },
  { href: '/leaves/balances', label: 'Leave balances', icon: 'balance', section: 'Time & attendance', permissions: ['view_leave', 'view_leave_own'], entitlement: 'leave_management', organizationOnly: true },
  { href: '/leaves/holidays', label: 'Holiday calendar', icon: 'calendar', section: 'Time & attendance', permissions: ['view_holidays'], organizationOnly: true },
  { href: '/leaves/calendar', label: 'Leave calendar', icon: 'calendar', section: 'Time & attendance', permissions: ['view_leave', 'view_leave_own'], entitlement: 'leave_management', organizationOnly: true, hidden: true },
  { href: '/payroll', label: 'Payroll overview', icon: 'payroll', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/payslips', label: 'Payslips', icon: 'receipt', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/financials', label: 'Compensation & claims', icon: 'expense', section: 'Payroll & compensation', permissions: ['view_payroll', 'approve_expenses'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/run', label: 'Run payroll', icon: 'payroll', section: 'Payroll & compensation', permissions: ['process_payroll'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/settings', label: 'Salary structures', icon: 'settings', section: 'Payroll & compensation', permissions: ['process_payroll'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/reimbursement', label: 'Reimbursements', icon: 'reimbursement', section: 'Payroll & compensation', permissions: ['submit_reimbursement', 'approve_expenses'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/loans', label: 'Loans & advances', icon: 'savings', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/revision', label: 'Salary revisions', icon: 'revision', section: 'Payroll & compensation', permissions: ['process_payroll'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/ytd', label: 'Year-to-date reports', icon: 'ytd', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/it-statement', label: 'Tax statement', icon: 'docs', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true, hidden: true },
  { href: '/payroll/it-declaration', label: 'Tax declarations', icon: 'docs', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true },
  { href: '/payroll/poi', label: 'Investment proofs', icon: 'docs', section: 'Payroll & compensation', permissions: ['view_payroll', 'view_payslip_own'], entitlement: 'payroll', organizationOnly: true },
  { href: '/performance', label: 'Goals & appraisals', icon: 'performance', section: 'Performance', permissions: ['view_performance', 'view_performance_own', 'view_performance_team'], entitlement: 'performance_management', organizationOnly: true },
  { href: '/performance/training', label: 'Learning & certifications', icon: 'training', section: 'Performance', permissions: ['view_performance', 'view_performance_own', 'view_performance_team'], entitlement: 'performance_management', organizationOnly: true },
  { href: '/engage', label: 'Employee engagement', icon: 'engage', section: 'Workforce operations', permissions: ['view_announcements'], organizationOnly: true },
  { href: '/announcements', label: 'Announcements', icon: 'campaign', section: 'Workforce operations', permissions: ['view_announcements'], organizationOnly: true },
  { href: '/helpdesk', label: 'Employee helpdesk', icon: 'helpdesk', section: 'Workforce operations', permissions: ['raise_support_ticket', 'manage_helpdesk'], entitlement: 'helpdesk', organizationOnly: true },
  { href: '/gate-pass', label: 'Gate passes', icon: 'badge', section: 'Workforce operations', permissions: ['manage_gatepasses'], organizationOnly: true },
  { href: '/grievance', label: 'Grievances', icon: 'problem', section: 'Workforce operations', permissions: ['manage_grievances'], organizationOnly: true },
  { href: '/admin/clients', label: 'Clients & subscriptions', icon: 'clients', section: 'Platform administration', platformOnly: true },
  { href: '/admin/packages', label: 'Feature packages', icon: 'packages', section: 'Platform administration', platformOnly: true },
  { href: '/admin/subscriptions', label: 'Subscription management', icon: 'salary', section: 'Platform administration', platformOnly: true, hidden: true },
  { href: '/admin/audit-logs', label: 'Security & audit logs', icon: 'docs', section: 'Administration', permissions: ['view_audit_logs'] },
  { href: '/workflow', label: 'Approval workflows', icon: 'workflow', section: 'Administration', permissions: ['manage_workflows'], organizationOnly: true },
  { href: '/reports', label: 'HR reports', icon: 'docs', section: 'Administration', permissions: ['manage_org'], organizationOnly: true },
  { href: '/settings/company', label: 'Company setup', icon: 'settings', section: 'Administration', permissions: ['manage_org'], organizationOnly: true },
  { href: '/settings', label: 'Account & organization', icon: 'settings', section: 'Administration', permissions: ['view_profile'] },
  { href: '/settings/security', label: 'Account security', icon: 'settings', section: 'Administration', permissions: ['view_profile'] },
  { href: '/settings/notifications', label: 'Notification preferences', icon: 'notifications', section: 'Administration' },
  { href: '/settings/subscription', label: 'Subscription & billing', icon: 'salary', section: 'Administration', permissions: ['manage_settings', 'view_payroll'], organizationOnly: true },
  { href: '/services', label: 'Service configuration', icon: 'services', section: 'Administration', platformOnly: true },
];

export function canAccessRoute(policy: RoutePolicy, user: AuthUser, permissions: ReadonlySet<string>): boolean {
  if (policy.platformOnly && user.role !== 'Super Admin') return false;
  if (policy.organizationOnly && user.role === 'Super Admin') return false;
  if (policy.employeeOnly && !user.employee_id) return false;
  const authorized = !policy.permissions?.length || permissions.has('*') || policy.permissions.some(permission => permissions.has(permission));
  // Subscription access never grants role permission. Both conditions must hold.
  return authorized && (!policy.entitlement || hasFeature(user.entitlements ?? [], policy.entitlement));
}
export function routePolicy(pathname: string): RoutePolicy | undefined {
  return [...navigation].sort((a, b) => b.href.length - a.href.length).find(route => pathname === route.href || pathname.startsWith(route.href + '/'));
}
