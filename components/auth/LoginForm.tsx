'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Checkbox from '@mui/material/Checkbox';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import { brand } from '@/lib/brand';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import { useAuth } from '@/components/auth/AuthContext';



function isEmailValid(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function LoginForm() {
  const router = useRouter();
  const { login, sessionMessage } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  function validateForm() {
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!isEmailValid(email.trim())) {
      nextErrors.email = 'Enter a valid work email.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Password is required.';

    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError('');

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const session = await login(
        {
          email: email.trim(),
          password,
        },
        { remember: rememberMe }
      );
      router.push(session.user.role === 'Super Admin' ? '/admin/clients' : '/dashboard');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box>
        <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', mb: 2 }}>YOUR WORKDAY, CONNECTED</Typography>
        <Stack spacing={1.5}>
          <Typography variant="h3" component="h1" sx={{ fontFamily: brand.headingFontFamily, fontSize: { xs: 36, sm: 40 }, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.1 }}>Hello again.</Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 15 }}>Sign in and make yourself at work.</Typography>
        </Stack>

        {sessionMessage && !formError && <Alert severity="info" sx={{ mt: 3 }}>{sessionMessage}</Alert>}
        {formError ? (
          <Alert severity="error" sx={{ mt: 3, borderRadius: 2 }}>
            {formError}
          </Alert>
        ) : null}

        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 4 }}>
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              type="email"
              disabled={submitting}
              label="Work email"
              placeholder="name@company.com"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldErrors((current) => ({ ...current, email: undefined }));
              }}
              error={Boolean(fieldErrors.email)}
              helperText={fieldErrors.email}
              InputLabelProps={{ sx: { color: 'text.secondary', fontWeight: 500 } }}
              InputProps={{
                sx: { borderRadius: 3, bgcolor: '#fff', minHeight: 54 },
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutlineRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              disabled={submitting}
              type={showPassword ? 'text' : 'password'}
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }}
              error={Boolean(fieldErrors.password)}
              helperText={fieldErrors.password}
              InputLabelProps={{ sx: { color: 'text.secondary', fontWeight: 500 } }}
              InputProps={{
                sx: { borderRadius: 3, bgcolor: '#fff', minHeight: 54 },
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)} edge="end">{showPassword ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}</IconButton></InputAdornment>,
              }}
            />



            <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{ mt: 0.25 }}>
              <FormControlLabel
                control={
                  <Checkbox checked={rememberMe} disabled={submitting} onChange={event => setRememberMe(event.target.checked)} size="small" />
                }
                label={<Typography sx={{ fontSize: '0.9rem', color: 'text.secondary', fontWeight: 500 }}>Remember me</Typography>}
              />
              <Link href="/forgot-password" style={{ color: '#17634f', fontWeight: 600, fontSize: '0.9rem', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </Stack>

            <Button
              fullWidth
              type="submit"
              size="large"
              variant="contained"
              disabled={submitting}
              endIcon={!submitting && <ArrowForwardRounded />}
              sx={{ minHeight: 54, mt: 1, borderRadius: 3, justifyContent: 'space-between', px: 2.5, bgcolor: 'primary.main', fontSize: 15 }}
            >
              {submitting ? 'Signing in...' : 'Sign in to KriyoHR'}
            </Button>
          </Stack>
        </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 3, textAlign: 'center' }}>Your organization. Your people. One workspace.</Typography>
    </Box>
  );
}
