interface Props {
  theme: 'dark' | 'light'
  onToggle: () => void
}

export default function ThemeToggle({ theme, onToggle }: Props) {
  const on = theme === 'light'

  return (
    <button
      type="button"
      className={`theme-toggle ${on ? 'is-on' : ''}`}
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? 'Işığı söndür' : 'Işığı yandır'}
      title={on ? 'Dark rejim' : 'Light rejim'}
    >
      <span className="tt-beam" />
      <img src="/camera.png" alt="" draggable={false} />
    </button>
  )
}