'use client';
import { Box, Button, Stack, Typography } from '@mui/material';
import ErrorOutline from '@mui/icons-material/ErrorOutline';

export default function WorkspaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <Box role="alert" sx={{ p: 4 }}><Stack spacing={2} alignItems="flex-start"><ErrorOutline color="error" /><Typography component="h1" variant="h5">This page could not be displayed</Typography><Typography color="text.secondary">Your data has not been changed. Try loading the page again.</Typography><Button variant="contained" onClick={reset}>Try again</Button></Stack></Box>;
}
