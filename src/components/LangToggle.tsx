import { useLang } from '../store/LangContext'
import '../assets/sass/_langtoggle.scss'

export default function LangToggle() {
  const { lang, setLang } = useLang()

  return (
    <div className="lang" role="group" aria-label="Language">
      {(['en', 'az'] as const).map((l) => (
        <button
          key={l}
          type="button"
          className={`lang__btn${lang === l ? ' is-on' : ''}`}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}