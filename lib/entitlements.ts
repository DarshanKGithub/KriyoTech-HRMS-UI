/** Canonical UI capabilities mapped to feature keys already sold by the backend. */
const aliases: Record<string, readonly string[]> = {
  attendance_tracking: ['attendance_tracking', 'attendance_module'],
  leave_management: ['leave_management', 'leave_module', 'attendance_module'],
  payroll: ['payroll', 'payroll_module'],
  document_management: ['document_management', 'document_module'],
  helpdesk: ['helpdesk', 'helpdesk_module'],
  performance_management: ['performance_management', 'performance_module'],
};
export function hasFeature(entitlements: readonly string[], feature: string): boolean {
  return (aliases[feature] ?? [feature]).some(key => entitlements.includes(key));
}
