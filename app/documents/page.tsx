import { Box } from '@mui/material';
import { PageHeader } from '@/components/common/PageHeader';
import { DocumentManager } from '@/features/employees/DocumentManager';
export default function DocumentsPage() { return <Box><PageHeader title="Document center" description="Manage employee documents with authenticated downloads and organization access checks." /><DocumentManager /></Box>; }
