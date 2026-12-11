import type { ReactNode, SVGProps } from 'react';

export type TailAdminIconName =
  // Navigation & UI
  | 'dashboard' | 'home' | 'settings' | 'profile' | 'notifications' | 'worklife' | 'org'
  | 'chevron-right' | 'chevron-left' | 'chevron-up' | 'chevron-down'
  | 'chevrons-right' | 'chevrons-left' | 'chevrons-up' | 'chevrons-down'
  | 'x' | 'check' | 'search' | 'sort' | 'plus' | 'minus' | 'more-horizontal' | 'more-vertical'
  | 'menu' | 'close' | 'arrow-right' | 'arrow-left' | 'arrow-up' | 'arrow-down'
  | 'external-link' | 'download' | 'upload' | 'refresh' | 'filter' | 'grid' | 'list'
  | 'check-circle' | 'alert-circle' | 'alert-triangle' | 'info'
  | 'fingerprint' | 'map-pin' | 'logout' | 'stop' | 'coffee' | 'clock' | 'payment' | 'mail'
  | 'trending-up' | 'target' | 'assignment'
  // HR Modules
  | 'leave' | 'leave-apply' | 'balance' | 'calendar' | 'attendance' | 'timesheet' | 'overtime'
  | 'comp-off' | 'regularization' | 'roster' | 'biometrics' | 'payroll' | 'receipt' | 'savings'
  | 'ytd' | 'it-declaration' | 'reimbursement' | 'investment' | 'revision' | 'expense'
  | 'people' | 'directory' | 'hierarchy' | 'recruitment' | 'clients' | 'packages' | 'tickets'
  | 'requests' | 'engagement' | 'workflow' | 'performance' | 'goals' | 'training'
  | 'docs' | 'campaign' | 'badge' | 'problem' | 'helpdesk' | 'todo' | 'services'
  | 'notification-center' | 'notification-settings'
  // Additional commonly used icons
  | 'briefcase' | 'users' | 'file-text';

export interface TailAdminIconProps extends SVGProps<SVGSVGElement> {
  name: TailAdminIconName;
}

const paths: Record<TailAdminIconName, ReactNode> = {
  // HR Module icons (original)
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  leave: (
    <>
      <path d="M4 6h16v14H4z" />
      <path d="M8 3v6m8-6v6M4 10h16m-11 4 2 2 4-4" />
    </>
  ),
  people: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  payroll: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18m-13 5h3" />
    </>
  ),
  payment: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M8 12h8m-8 4h8m-8-8v8" />
      <path d="M10 8v8" />
    </>
  ),
  mail: (
    <>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19.4 15 .1.1 1.3 1-1.3 2.2-1.6-.6a8 8 0 0 1-1.7 1l-.3 1.7h-2.6l-.3-1.7a8 8 0 0 1-1.7-1l-1.6.6-1.3-2.2 1.3-1a8 8 0 0 1-1.7-1l-1.6.6-1.3-2.2 1.3-1a8 8 0 0 1-1.7-1l.3-1.7h2.6l.3 1.7a8 8 0 0 1 1.7 1l1.6-.6 1.3 2.2-1.3 1a8 8 0 0 1 0 2Z" transform="translate(-1 -1)" />
    </>
  ),
  services: (
    <>
      <path d="m14.7 6.3 3-3a5 5 0 0 1-6.5 6.5L5 16a2.1 2.1 0 0 0 3 3l6.2-6.2a5 5 0 0 1 6.5-6.5l-3 3-3-3Z" />
    </>
  ),
  attendance: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M8 3v4m8-4v4M4 10h16m-10 5 2 2 4-4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 10h18m-13 4h2m3 0h2m-7 4h2" />
    </>
  ),
  'leave-apply': (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6m-11 4h6m-6 4h3m2 0 2 2 4-4" />
    </>
  ),
  balance: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 10h18M7 15h4" />
      <path d="M16 2v3" />
    </>
  ),
  timesheet: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  overtime: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l4 2M19 3l2 2" />
    </>
  ),
  'comp-off': (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 10h18m-11 5 2 2 4-4" />
    </>
  ),
  regularization: (
    <>
      <path d="M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z" />
      <path d="m8.5 12 2.2 2.2 4.8-5" />
    </>
  ),
  roster: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 2v4m8-4v4M3 9h18m-13 4h3m3 0h3m-9 4h3" />
    </>
  ),
  biometrics: (
    <>
      <path d="M12 11v5m0-11a6 6 0 0 0-6 6v1m12 1v-2a6 6 0 0 0-12 0m9 8a9 9 0 0 0 3-7m-12 0a9 9 0 0 0 2 6" />
      <circle cx="12" cy="18" r="1" />
    </>
  ),
  requests: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6m-11 4h6m-6 4h6" />
    </>
  ),
  engagement: (
    <>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </>
  ),
  workflow: (
    <>
      <rect x="3" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="16" width="7" height="5" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <path d="M10 5.5h2a2 2 0 0 1 2 2v11h-2a2 2 0 0 1-2-2v-2" />
    </>
  ),
  performance: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 3 3 6-7" />
      <path d="M16 6h4v4" />
    </>
  ),
  docs: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6m-11 4h6m-6 4h6" />
    </>
  ),
  receipt: (
    <>
      <path d="M4 3h16v18l-3-2-3 2-3-2-3 2-4-2V3Z" />
      <path d="M8 8h8m-8 4h8m-8 4h4" />
    </>
  ),
  savings: (
    <>
      <path d="M3 8h18v12H3z" />
      <path d="M7 8V5a2 2 0 0 1 2-2h9v5m-15 4h5m4 2h4" />
    </>
  ),
  todo: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="m8 9 1.5 1.5L12 8m2 2h2m-8 5 1.5 1.5L12 14m2 2h2" />
    </>
  ),
  expense: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18m-13 5h3m4-8V3" />
    </>
  ),
  helpdesk: (
    <>
      <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="12" width="4" height="7" rx="2" />
      <rect x="17" y="12" width="4" height="7" rx="2" />
      <path d="M17 19a5 5 0 0 1-5 3h-2" />
    </>
  ),
  campaign: (
    <>
      <path d="m3 11 18-5v12L3 13v-2Zm0 2 2 7h5l-2-6m12 0 2 4" />
    </>
  ),
  badge: (
    <>
      <path d="M12 3 5 6v5c0 4 2.8 7 7 9 4.2-2 7-5 7-9V6l-7-3Z" />
      <path d="m9 11 2 2 4-4" />
    </>
  ),
  problem: (
    <>
      <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4m0 3h.01" />
    </>
  ),
  notifications: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </>
  ),
  worklife: (
    <>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    </>
  ),
  org: (
    <>
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="2" y="16" width="6" height="5" rx="1" />
      <rect x="16" y="16" width="6" height="5" rx="1" />
      <path d="M12 8v4M5 16v-4h14v4" />
    </>
  ),
  ytd: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15v-4m5 4V7m5 8v-6" />
    </>
  ),
  'it-declaration': (
    <>
      <path d="M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z" />
      <path d="M12 8v4m0 4h.01" />
    </>
  ),
  reimbursement: (
    <>
      <path d="M4 4h16v16H4z" />
      <path d="M8 8h8m-8 4h8m-8 4h4" />
    </>
  ),
  investment: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 3 3 6-7m-4 0h4v4" />
    </>
  ),
  revision: (
    <>
      <path d="M4 18V5m0 13h16M7 14l4-5 3 3 5-7" />
      <path d="M16 5h3v3" />
    </>
  ),
  goals: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  training: (
    <>
      <path d="m2 8 10-5 10 5-10 5L2 8Z" />
      <path d="M6 10v5c4 3 8 3 12 0v-5m4-2v6" />
    </>
  ),
  directory: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="M5.5 16a3.5 3.5 0 0 1 7 0m2-6h3m-3 4h3" />
    </>
  ),
  hierarchy: (
    <>
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="2" y="16" width="6" height="5" rx="1" />
      <rect x="16" y="16" width="6" height="5" rx="1" />
      <path d="M12 8v4M5 16v-4h14v4" />
    </>
  ),
  recruitment: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21a7 7 0 0 1 14 0m3-14v6m-3-3h6" />
    </>
  ),
  clients: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="m16 11 2 2 4-4" />
    </>
  ),
  packages: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 8 9 5 9-5m-18 0v8l9 5 9-5V8m-9 5v8" />
    </>
  ),
  tickets: (
    <>
      <path d="M4 5h16v4a3 3 0 0 0 0 6v4H4v-4a3 3 0 0 0 0-6V5Z" />
      <path d="M12 8v2m0 4v2" />
    </>
  ),
  'notification-center': (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
      <path d="m8 4 2 2 4-4" />
    </>
  ),
  'notification-settings': (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18M7 14h4m3 0h3" />
    </>
  ),

  // Additional commonly used icons
  briefcase: (
    <>
      <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z" />
      <path d="M4 8h16" />
      <path d="M8 12h8" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    </>
  ),
  'file-text': (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
      <path d="M10 9H8" />
    </>
  ),

  // Navigation & UI icons
  home: (
    <>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </>
  ),
  'chevron-right': (
    <>
      <path d="m9 18 6-6-6-6" />
    </>
  ),
  'chevron-left': (
    <>
      <path d="m15 18-6-6 6-6" />
    </>
  ),
  'chevron-up': (
    <>
      <path d="m18 15-6-6-6 6" />
    </>
  ),
  'chevron-down': (
    <>
      <path d="m6 9 6 6 6-6" />
    </>
  ),
  'chevrons-right': (
    <>
      <path d="m6 17 6-6-6-6" />
      <path d="m13 17 6-6-6-6" />
    </>
  ),
  'chevrons-left': (
    <>
      <path d="m17 17-6-6 6-6" />
      <path d="m10 17-6-6 6-6" />
    </>
  ),
  'chevrons-up': (
    <>
      <path d="m17 11-6-6-6 6" />
      <path d="m17 18-6-6-6 6" />
    </>
  ),
  'chevrons-down': (
    <>
      <path d="m6 7 6 6-6 6" />
      <path d="m6 14 6 6-6 6" />
    </>
  ),
  x: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  check: (
    <>
      <polyline points="20 6 9 17 4 12" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </>
  ),
  sort: (
    <>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </>
  ),
  plus: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  minus: (
    <>
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  'more-horizontal': (
    <>
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </>
  ),
  'more-vertical': (
    <>
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
      <circle cx="12" cy="5" r="1" />
    </>
  ),
  menu: (
    <>
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </>
  ),
  close: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  'arrow-right': (
    <>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </>
  ),
  'arrow-left': (
    <>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </>
  ),
  'arrow-up': (
    <>
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </>
  ),
  'arrow-down': (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </>
  ),
  'external-link': (
    <>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </>
  ),
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </>
  ),
  refresh: (
    <>
      <path d="M23 4v6h-6" />
      <path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </>
  ),
  filter: (
    <>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </>
  ),
  list: (
    <>
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </>
  ),

  // Additional UI icons
  fingerprint: (
    <>
      <path d="M23 13c-3.2 0-6.4 1.4-8.7 4.1C11.6 18.8 8.4 20 5 20c-3.3 0-6.5-1.2-8.7-3.8C-.8 14.3 0 11.1 3.2 8.5 6.7 5.8 11.5 4 17 4c5.4 0 10.2 1.8 13 5.5" />
      <path d="M12 13c-2.6 0-5.1 1-7 3.5C3.1 18.8.1 20 0 20c0 0 .1 0 .1 0 2.8 0 5.6-.4 7.8-1.7C19.1 18.5 21 17.4 21 16c0-.1 0-.3-.1-.5C18.6 14.2 15.2 13 12 13" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
  stop: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </>
  ),
  coffee: (
    <>
      <path d="M17 18c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-10c0-1.1.9-2 2-2h2c0-1.1.9-2 2-2s2 .9 2 2h2c1.1 0 2 .9 2 2v10z" />
      <path d="M17 8h-10" />
      <path d="M11 12v6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  'trending-up': (
    <>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  assignment: (
    <>
      <path d="M9 3L5 7l7 7 3-2.5L11 13l4-4" />
    </>
  ),

  // Alert & Feedback icons
  'check-circle': (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="16 8 12 12 8 16" />
    </>
  ),
  'alert-circle': (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </>
  ),
  'alert-triangle': (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L21.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </>
  ),
};

export function TailAdminIcon({ name, ...props }: TailAdminIconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}