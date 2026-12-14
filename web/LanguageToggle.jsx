import React from 'react'
import { getLanguage, setLanguage, text as t } from './language.js'

export function LanguageToggle() {
  const lang = getLanguage()
  return (
    <div className="language-switch" role="group" aria-label={t('语言', 'Language')}>
      {['zh', 'en'].map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          aria-label={code === 'en' ? 'English' : t('中文', 'Chinese')}
          onClick={(event) => {
            setLanguage(code)
            // Return Enter to the order dialog after using the switch.
            event.currentTarget.closest('dialog')?.focus({ preventScroll: true })
          }}
        >
          {code === 'en' ? 'EN' : t('中文', 'ZH')}
        </button>
      ))}
    </div>
  )
}
