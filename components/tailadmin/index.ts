/**
 * TailAdmin Components - Main Export
 * All TailAdmin components for KriyoHR
 */

// Core UI Primitives
export { TailAdminButton } from './Button';
export { TailAdminBadge, type TailAdminBadgeColor } from './Badge';
export { TailAdminCard } from './Card';
export { TailAdminInput } from './Input';
export { TailAdminSelect, type SelectOption, type SelectOptGroup, TailAdminMultiSelect } from './Select';
export { TailAdminModal } from './Modal';
export { TailAdminIcon, type TailAdminIconName } from './Icon';
export { TailAdminAvatar, type AvatarSize, type AvatarStatus, TailAdminAvatarGroup } from './Avatar';

// Layout & Navigation
export { TailAdminAppHeader } from './AppHeader';
export { TailAdminSidebarItem } from './SidebarItem';
export { TailAdminTabs, TailAdminTabPanel, type TabItem } from './Tabs';
export { TailAdminBreadcrumbs, AutoBreadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
export { TailAdminDropdown, DropdownTrigger, type DropdownItem, type DropdownSection } from './Dropdown';

// Data Display
export {
  TailAdminTable,
  TailAdminTableHead,
  TailAdminTableBody,
  TailAdminTableRow,
  TailAdminTableCell,
} from './Table';

export {
  TailAdminDataTable,
  type Column,
  type SortConfig,
  type FilterConfig,
  type PaginationConfig,
  type SelectionConfig,
} from './DataTable';

export { TailAdminPagination, SimplePagination } from './Pagination';

// Feedback & Progress
export { LinearProgress, CircularProgress, StepProgress } from './Progress';
export { TailAdminTooltip, SimpleTooltip, TailAdminPortalTooltip } from './Tooltip';
export { TailAdminAlert, type AlertVariant } from './Alert';

// Charts
export { TailAdminChart, Sparkline, type ChartType, type ChartDataPoint, type ChartSeries } from './Chart';

// Re-export common components that use TailAdmin patterns
export { PageHeader } from '../common/PageHeader';
export { MetricCard } from '../common/MetricCard';
export { EmptyState, ErrorState, LoadingState, PermissionDenied } from '../common/States';
export { StatusChip } from '../common/StatusChip';
export { ConfirmDialog } from '../common/ConfirmDialog';