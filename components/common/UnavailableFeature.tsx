import Link from 'next/link';
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { PageHeader } from '@/components/common/PageHeader';

export function UnavailableFeature({ title, description }: { title: string; description: string }) {
  return <Box><PageHeader title={title} description={description} /><Card><CardContent><Stack spacing={2} alignItems="flex-start"><Alert severity="info">This workflow is not connected to a backend service in this deployment.</Alert><Typography color="text.secondary">No documents or declarations can be submitted here yet. Contact your HR team for the process currently used by your organization.</Typography><Button component={Link} href="/payroll/payslips" variant="outlined">View available payslips</Button></Stack></CardContent></Card></Box>;
}
