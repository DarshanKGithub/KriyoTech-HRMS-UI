'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { TailAdminBadge } from '@/components/tailadmin/Badge';

export function AuthShell({ children }: { children: ReactNode }) {
  return <main className="grid min-h-dvh grid-cols-1 gap-3 bg-gray-50 p-3 dark:bg-gray-950 lg:grid-cols-[.95fr_1.05fr]">
    <section className="flex min-w-0 flex-col px-3 py-4 sm:px-8 lg:px-10 xl:px-16">
      <Link href="/login" className="flex w-fit items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
        <Image src="/kriyohr-mark.svg" alt="KriyoHR logo" width={44} height={44} priority />
        <span><span className="block text-xl font-semibold tracking-tight text-gray-900 dark:text-white">KriyoHR<span className="text-brand-500">.</span></span><span className="block text-[10px] font-medium tracking-widest text-gray-500">BY KRIYOTECH LABS</span></span>
      </Link>
      <div className="my-auto w-full max-w-md self-center py-10">{children}</div>
      <footer className="flex items-center justify-between gap-2 border-t border-gray-200 pt-4 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400"><span>People first. Every workday.</span><span>KriyoTech Labs</span></footer>
    </section>
    <aside aria-label="About KriyoHR" className="relative hidden min-h-[calc(100dvh-24px)] flex-col justify-between overflow-hidden rounded-2xl bg-gray-900 p-8 text-white dark:bg-gray-900 xl:flex xl:p-12">
      <div className="absolute inset-0 bg-hero-grid bg-[length:28px_28px] opacity-20" aria-hidden="true" />
      <div className="relative z-10 flex items-center justify-between"><TailAdminBadge color="light" className="bg-white/10 text-white">A little more human.</TailAdminBadge><span className="text-2xl text-brand-300" aria-hidden="true">↗</span></div>
      <div className="relative z-10 my-8">
        <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Good work starts<br/>with your <span className="text-brand-300">people.</span></h1>
        <p className="mt-5 max-w-sm text-sm leading-7 text-gray-300">Give your people, time, and everyday HR a place to come together.</p>
      </div>
      <div aria-hidden="true" className="relative mx-auto mb-8 w-full max-w-lg">
        <svg viewBox="0 0 520 260" fill="none" className="block w-full">
          <path d="M20 248H500" stroke="#475467"/><circle cx="260" cy="118" r="111" stroke="#475467" strokeDasharray="4 8"/>
          <path d="M56 248V158C56 126 82 100 114 100C146 100 172 126 172 158V248" fill="#667085"/><circle cx="114" cy="62" r="28" fill="#e3c7a1"/>
          <path d="M172 248V132C172 84 211 45 259 45C307 45 346 84 346 132V248" fill="#9cb9ff"/><circle cx="259" cy="13" r="13" fill="#9cb9ff"/>
          <path d="M210 248V152C210 125 232 103 259 103C286 103 308 125 308 152V248" fill="#465fff"/>
          <path d="M346 248V173C346 139 374 111 408 111C442 111 470 139 470 173V248" fill="#e4e7ec"/><circle cx="408" cy="73" r="26" fill="#98a2b3"/>
          <path d="M106 164L183 191M335 193L410 174" stroke="#c2d6ff" strokeWidth="12" strokeLinecap="round"/>
        </svg>
      </div>
      <footer className="relative z-10 flex items-center justify-between border-t border-gray-700 pt-4 text-xs tracking-widest text-gray-300"><span>PEOPLE / TIME / POSSIBILITIES</span><span className="text-xl font-semibold text-brand-300">k.</span></footer>
    </aside>
  </main>;
}
