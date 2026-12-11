# TailAdmin integration

Adapted from [TailAdmin Free React Tailwind Admin Dashboard](https://github.com/TailAdmin/free-react-tailwind-admin-dashboard), MIT licensed.

The shared UI here ports TailAdmin's Button, Badge, composable Table, Card, AppHeader, sidebar menu item, Input, Select, Modal, Tabs, Avatar, DataTable, Pagination, Breadcrumbs, Dropdown, Progress, Tooltip, and Chart patterns to the project's Next.js App Router and Tailwind CSS 3 setup. The TailAdmin palette and Outfit typography are in the shared application tokens and are used by Tailwind and the remaining MUI compatibility theme.

## Component Status

### ✅ Core Primitives (Complete)
| Component | File | Description |
|-----------|------|-------------|
| Button | `Button.tsx` | Primary/outline variants, sizes, icons |
| Badge | `Badge.tsx` | Status colors (success, error, warning, info, primary), light/solid variants |
| Card | `Card.tsx` | Dashboard panel surface pattern |
| Input | `Input.tsx` | Form input with label, hint, error, leading/trailing icons |
| Select | `Select.tsx` | **Enhanced** - searchable, grouped, clearable, multi-select variant |
| Modal | `Modal.tsx` | Accessible dialog with focus trap, keyboard nav, sizes |
| Icon | `Icon.tsx` | Lucide-style SVG icons |
| Avatar | `Avatar.tsx` | **New** - image/initials, status indicator, sizes, group |

### ✅ Layout & Navigation (Complete)
| Component | File | Description |
|-----------|------|-------------|
| AppHeader | `AppHeader.tsx` | Top bar with notifications, profile menu, sidebar toggle |
| SidebarItem | `SidebarItem.tsx` | Collapsible nav item with active state |
| Tabs | `Tabs.tsx` | **New** - line/enclosed/soft variants, keyboard nav, badges |
| Breadcrumbs | `Breadcrumbs.tsx` | **New** - auto-generated from pathname, collapsible |
| Dropdown | `Dropdown.tsx` | **New** - accessible menu with sections, shortcuts, keyboard nav |

### ✅ Data Display (Complete)
| Component | File | Description |
|-----------|------|-------------|
| Table | `Table.tsx` | Composable table primitives (Table, Head, Body, Row, Cell) |
| DataTable | `DataTable.tsx` | **New** - sorting, filtering, pagination, selection, row expansion |
| Pagination | `Pagination.tsx` | **New** - page size selector, first/last, ellipsis, simple variant |

### ✅ Feedback & Progress (Complete)
| Component | File | Description |
|-----------|------|-------------|
| Progress | `Progress.tsx` | **New** - Linear (determinate/indeterminate), Circular, StepProgress |
| Tooltip | `Tooltip.tsx` | **New** - hover/focus, placements, portal variant |

### ✅ Charts (Complete)
| Component | File | Description |
|-----------|------|-------------|
| Chart | `Chart.tsx` | **New** - Line, Area, Bar, Pie, RadialBar via Recharts |
| Sparkline | `Chart.tsx` | **New** - inline mini charts for metrics |

### ✅ Common Patterns (Already TailAdmin)
| Component | File | Description |
|-----------|------|-------------|
| PageHeader | `../common/PageHeader.tsx` | Title, description, eyebrow, action |
| MetricCard | `../common/MetricCard.tsx` | Dashboard stat card with icon |
| States | `../common/States.tsx` | EmptyState, ErrorState, LoadingState, PermissionDenied |
| StatusChip | `../common/StatusChip.tsx` | Status indicator (Active, Pending, etc.) |
| ConfirmDialog | `../common/ConfirmDialog.tsx` | Destructive action confirmation |

## Usage

```tsx
import {
  TailAdminButton,
  TailAdminCard,
  TailAdminDataTable,
  TailAdminTabs,
  TailAdminChart,
  // ... all components
} from '@/components/tailadmin';
```

## Design Tokens

All components use the shared design tokens from `lib/brand.ts`:
- Colors: primary, success, warning, error, info, brand scale
- Typography: Outfit font family
- Spacing: 4px base unit
- Border radius: 16px default
- Shadows: theme-xs, theme-lg, soft, panel

## Migration Notes

- The upstream starter uses Tailwind CSS 4 and Vite
- KriyoHR stays on Next.js App Router and Tailwind CSS 3
- Upstream app configuration and router are **not** copied
- MUI dependencies remain only until remaining page conversions complete
- Original Inter dependency removed; Outfit loaded via Google Fonts (same as upstream)

## License

MIT - see LICENSE.md