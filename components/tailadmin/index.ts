// TailAdmin Design System - Main Export
// All components for the KriyoHR HRMS application

// Core Components
export { TailAdminButton } from './Button';
export { TailAdminBadge, type TailAdminBadgeColor } from './Badge';
export { TailAdminCard } from './Card';
export { TailAdminInput } from './Input';
export { TailAdminSelect } from './Select';
export { TailAdminModal } from './Modal';
export { TailAdminTable, TailAdminTableHead, TailAdminTableBody, TailAdminTableRow, TailAdminTableCell, type TailAdminTableCellProps } from './Table';
export { TailAdminIcon, type TailAdminIconName } from './Icon';
export { TailAdminAppHeader } from './AppHeader';
export { TailAdminSidebarItem } from './SidebarItem';

// New Components
export {
  TailAdminTabs,
  TailAdminTabPanels,
  TailAdminTabPanel,
  type TabItem,
} from './Tabs';

export { TailAdminAvatar, TailAdminAvatarGroup } from './Avatar';

export { TailAdminTooltip, TailAdminTooltipTrigger } from './Tooltip';

export {
  TailAdminDataTable,
  type Column,
} from './DataTable';

// Re-export basic table components for simpler use cases
// (Already exported above from Table, so not re-exporting here to avoid duplicates)

export { TailAdminPagination } from './Pagination';

export { TailAdminBreadcrumbs, TailAdminBreadcrumbItem, type BreadcrumbItem } from './Breadcrumbs';

export { TailAdminDropdown, TailAdminDropdownTrigger, type DropdownItem } from './Dropdown';

export {
  TailAdminProgress,
  TailAdminCircularProgress,
  TailAdminStepProgress,
  LinearProgress,
} from './Progress';

export {
  TailAdminStepper,
  TailAdminHorizontalStepper,
  TailAdminVerticalStepper,
  type StepperStep,
} from './Stepper';

export {
  TailAdminChart,
  TailAdminChartCard,
  TailAdminSparkline,
} from './Chart';

export {
  TailAdminAlert,
  TailAdminInlineAlert,
  TailAdminToast,
  TailAdminBanner,
} from './Alert';

export {
  TailAdminLoadingState,
  TailAdminSkeleton,
  TailAdminPageSkeleton,
} from './LoadingState';

// Re-export common types
export type { ReactNode } from 'react';