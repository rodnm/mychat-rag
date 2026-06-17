'use client'

import { useLocale } from 'next-intl'
import { createNavigation } from 'next-intl/navigation'
import { routing } from '@/i18n/routing'
import { Globe } from 'lucide-react'

const { Link } = createNavigation(routing)

export function LocaleSwitcher() {
  const locale = useLocale()

  return (
    <div className="flex items-center gap-1 rounded-lg bg-ctp-surface0 p-1" role="group" aria-label="Language switcher">
      <Globe className="h-3.5 w-3.5 text-ctp-overlay0" aria-hidden="true" />
      {routing.locales.map((l) => (
        <Link
          key={l}
          href="/"
          locale={l}
          aria-label={`Switch to ${l.toUpperCase()}`}
          aria-current={locale === l ? 'true' : undefined}
          className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
            locale === l ? 'bg-ctp-base text-ctp-text shadow-sm' : 'text-ctp-overlay0 hover:text-ctp-subtext0'
          }`}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  )
}
