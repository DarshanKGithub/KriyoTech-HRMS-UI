export type LocalService = { key: string; label: string; icon: string; created_by?: string | null; created_at?: string; updated_by?: string | null; updated_at?: string };
export function readServices(): LocalService[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem('hrms_services') || '[]');
    return Array.isArray(data) ? data.filter((value): value is LocalService => Boolean(value && typeof value === 'object' && typeof value.key === 'string' && typeof value.label === 'string' && typeof value.icon === 'string')) : [];
  } catch { return []; }
}
export function saveServices(list: LocalService[]) { window.localStorage.setItem('hrms_services', JSON.stringify(list)); }
