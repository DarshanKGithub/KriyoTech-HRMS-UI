'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Box, Chip, Stack, Typography } from '@mui/material';
import NorthEastRounded from '@mui/icons-material/NorthEastRounded';
import { brand } from '@/lib/brand';

export function AuthShell({ children }: { children: ReactNode }) {
  return <Box sx={{ minHeight: '100dvh', bgcolor: '#f4f3ed', p: { xs: 2, sm: 3, lg: 3 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 0.95fr) minmax(0, 1.05fr)' }, gap: 3 }}>
    <Box component="section" sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, px: { xs: 1, sm: 4, xl: 8 }, py: { xs: 2, sm: 3 } }}>
      <Stack direction="row" alignItems="center" gap={1.5}>
        <Image src="/kriyohr-mark.svg" alt="KriyoHR logo" width={44} height={44} priority />
        <Box><Typography sx={{ fontSize: 23, fontWeight: 700, letterSpacing: '-1px' }}>KriyoHR<span style={{ color: '#17634f' }}>.</span></Typography><Typography sx={{ fontSize: 11, color: 'text.secondary', letterSpacing: '0.06em' }}>BY KRIYOTECH LABS</Typography></Box>
      </Stack>
      <Box sx={{ width: '100%', maxWidth: 420, mx: 'auto', my: 'auto', py: { xs: 6, lg: 8 } }}>{children}</Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2} sx={{ pt: 2, color: 'text.secondary' }}><Typography variant="caption">People first. Every workday.</Typography><Typography variant="caption">KriyoTech Labs</Typography></Stack>
    </Box>
    <Box component="aside" aria-label="About KriyoHR" sx={{ display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden', bgcolor: brand.colors.forest, borderRadius: '28px', p: { lg: 5, xl: 7 }, color: '#fff', minHeight: 'calc(100dvh - 48px)' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ position: 'relative', zIndex: 1 }}><Chip label="A little more human." sx={{ bgcolor: 'rgba(255,255,255,.08)', color: '#e6efdf', border: '1px solid rgba(255,255,255,.16)', borderRadius: '30px', px: 1 }} /><NorthEastRounded sx={{ color: brand.colors.lime, fontSize: 28 }} /></Stack>
      <Box sx={{ position: 'relative', zIndex: 1, my: 5 }}>
        <Typography component="h2" sx={{ fontFamily: brand.headingFontFamily, fontSize: { lg: 48, xl: 60 }, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.04, maxWidth: 600 }}>Good work starts<br />with your <Box component="span" sx={{ color: brand.colors.lime, fontStyle: 'normal' }}>people.</Box></Typography>
        <Typography sx={{ color: '#c7d9cc', maxWidth: 365, mt: 3, fontSize: 15, lineHeight: 1.8 }}>Give your people, time, and everyday HR a place to come together.</Typography>
      </Box>
      <Box aria-hidden="true" sx={{ position: 'relative', width: '100%', maxWidth: 500, alignSelf: 'center', mb: 4 }}>
        <svg viewBox="0 0 520 260" fill="none" style={{ width: '100%', display: 'block' }}>
          <path d="M20 248H500" stroke="#547363" strokeWidth="1" />
          <circle cx="260" cy="118" r="111" stroke="#547363" strokeDasharray="4 8" />
          <path d="M56 248V158C56 126 82 100 114 100C146 100 172 126 172 158V248" fill="#679579" />
          <circle cx="114" cy="62" r="28" fill="#e3c7a1" />
          <path d="M172 248V132C172 84 211 45 259 45C307 45 346 84 346 132V248" fill="#d4ed91" />
          <circle cx="259" cy="13" r="13" fill="#d4ed91" />
          <path d="M210 248V152C210 125 232 103 259 103C286 103 308 125 308 152V248" fill="#183e32" />
          <path d="M346 248V173C346 139 374 111 408 111C442 111 470 139 470 173V248" fill="#e9e9ce" />
          <circle cx="408" cy="73" r="26" fill="#a8be9b" />
          <path d="M106 164L183 191M335 193L410 174" stroke="#183e32" strokeWidth="12" strokeLinecap="round" />
          <path d="M475 39V67M461 53H489M34 67V85M25 76H43" stroke="#d4ed91" strokeWidth="2" strokeLinecap="round" />
          <circle cx="371" cy="18" r="4" fill="#d4ed91" />
        </svg>
      </Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ borderTop: '1px solid #446555', pt: 3 }}><Typography sx={{ color: '#d5e1d5', fontSize: 12, letterSpacing: '0.12em' }}>PEOPLE / TIME / POSSIBILITIES</Typography><Typography sx={{ fontFamily: brand.headingFontFamily, fontSize: 24, color: brand.colors.lime }}>k.</Typography></Stack>
    </Box>
  </Box>;
}
