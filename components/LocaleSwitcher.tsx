'use client'

import { useLocale } from 'next-intl'
import { createNavigation } from 'next-intl/navigation'
import { routing } from '@/i18n/routing'
import { Globe } from 'lucide-react'

const { Link } = createNavigation(routing)

export function LocaleSwitcher() {
  const locale = useLocale()

  return (
    <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
      <Globe className="h-3.5 w-3.5 text-gray-500" />
      {routing.locales.map((l) => (
        <Link
          key={l}
          href="/"
          locale={l}
          className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
            locale === l ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  )
}
