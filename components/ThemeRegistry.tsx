'use client';

import { type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme, responsiveFontSizes } from '@mui/material/styles';
import { AuthProvider } from '@/components/auth/AuthContext';
import { brand } from '@/lib/brand';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import type {} from '@mui/x-data-grid/themeAugmentation';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

const theme = responsiveFontSizes(createTheme({
  breakpoints: { values: { xs: 0, sm: 640, md: 768, lg: 1024, xl: 1440 } },
  palette: {
    mode: 'light',
    primary: {
      main: brand.colors.primary,
      dark: brand.colors.primaryHover,
      light: brand.colors.primaryLight,
      contrastText: '#ffffff',
    },
    secondary: { main: brand.colors.ink },
    success: { main: brand.colors.success },
    warning: { main: brand.colors.warning },
    error: { main: brand.colors.error },
    info: { main: brand.colors.info },
    background: { default: brand.colors.canvas, paper: brand.colors.surface },
    divider: brand.colors.border,
    text: { primary: brand.colors.ink, secondary: brand.colors.muted },
    action: {
      hover: 'rgba(70, 95, 255, 0.05)',
      selected: 'rgba(70, 95, 255, 0.10)',
      focus: 'rgba(70, 95, 255, 0.14)',
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: brand.fontFamily,
    h3: { fontFamily: brand.headingFontFamily, fontSize: 32, fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.025em' },
    h4: { fontFamily: brand.headingFontFamily, fontSize: 28, fontWeight: 600, lineHeight: 1.25, letterSpacing: '-0.025em' },
    h5: { fontSize: 23, fontWeight: 700, lineHeight: 1.35 },
    h6: { fontSize: 17, fontWeight: 700, lineHeight: 1.4 },
    body1: { fontSize: 14, lineHeight: 1.6 },
    body2: { fontSize: 13, lineHeight: 1.55 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: brand.colors.canvas },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            transitionDuration: '0.01ms !important',
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        outlined: { borderColor: '#d0d5dd', backgroundColor: '#fff', '&:hover': { backgroundColor: '#f2f4f7', borderColor: '#465fff' } },
        root: {
          borderRadius: 12,
          minHeight: 40,
          padding: '10px 16px',
          '&.Mui-focusVisible': { outline: '2px solid #2e90fa', outlineOffset: 2 },
          '@media (max-width:600px)': { padding: '8px 10px', fontSize: '0.9rem' },
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', variant: 'outlined' },
      styleOverrides: { root: { backgroundColor: brand.colors.surface, borderRadius: brand.radius } },
    },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12, '& .MuiOutlinedInput-notchedOutline': { borderColor: '#d0d5dd' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#9cb9ff' }, '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(70,95,255,.08)' } } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 24, margin: 16, maxHeight: 'calc(100% - 32px)' } } },
    MuiDialogTitle: { styleOverrides: { root: { fontSize: 20, fontWeight: 600 } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '16px 24px', gap: 8, flexWrap: 'wrap' } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } } },
    MuiIconButton: { styleOverrides: { root: { '&.Mui-focusVisible': { outline: '2px solid #2e90fa', outlineOffset: 2 } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' }, outlined: { borderColor: brand.colors.border } } },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: brand.shadow,
          backgroundColor: brand.colors.surface,
          border: `1px solid ${brand.colors.border}`,
        },
      },
    },
    MuiTabs: { styleOverrides: { root: { minHeight: 48, backgroundColor: '#f2f4f7', padding: 5, borderRadius: 14 }, indicator: { display: 'none' } } },
    MuiTab: { styleOverrides: { root: { minHeight: 38, borderRadius: 10, padding: '8px 18px', textTransform: 'none', fontSize: 13, fontWeight: 600, '&.Mui-selected': { backgroundColor: '#fff', color: '#3641f5', boxShadow: '0 2px 6px #1018280a' } } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14, border: '1px solid rgba(16,24,40,.07)' } } },
    MuiDataGrid: { styleOverrides: { root: { borderRadius: 12, borderColor: '#e4e7ec', backgroundColor: '#fff', '--DataGrid-containerBackground': '#f9fafb', '& .MuiDataGrid-columnHeaderTitle': { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em' }, '& .MuiDataGrid-cell': { borderColor: '#eaecf0' }, '& .MuiDataGrid-row:hover': { backgroundColor: '#f9fafb' }, '& .MuiDataGrid-footerContainer': { borderColor: '#eaecf0' } } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: brand.colors.border },
        head: { backgroundColor: '#f9fafb', fontWeight: 600, color: '#667085', fontSize: 11, letterSpacing: '.045em', textTransform: 'uppercase', paddingTop: 17, paddingBottom: 17 },
      },
    },
  },
}));

export function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDayjs}><AuthProvider>{children}</AuthProvider></LocalizationProvider>
    </ThemeProvider>
  );
}
