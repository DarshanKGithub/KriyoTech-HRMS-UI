import { Alert, Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { AuthShell } from '@/components/auth/AuthShell';

export default function ForgotPasswordPage() {
  return <AuthShell><Stack spacing={3}><Typography variant="h4" component="h1">Recover account access</Typography><Alert severity="info">Email-based password reset is not available in this deployment. Contact your organization administrator to restore access.</Alert><Typography color="text.secondary">KriyoHR does not send a reset email until a verified password recovery service is connected.</Typography><Button component={Link} href="/login" variant="contained">Back to sign in</Button></Stack></AuthShell>;
}
