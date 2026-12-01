import '../assets/sass/_filmframes.scss'

export default function FilmFrames({ src }: { src: string }) {
  return (
    <div className="frames" aria-hidden="true">
      <i style={{ backgroundImage: `url(${src})` }} />
    </div>
  )
}