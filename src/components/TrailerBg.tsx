import '../assets/sass/_trailerbg.scss'

const PLAYLIST = 'PL86SiVwkw_oebCS0SMjnrDczw_IkLseaL'
const OPTS = 'autoplay=1&mute=1&controls=0&loop=1&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3'

export default function TrailerBg({ id, list = PLAYLIST }: { id?: string; list?: string }) {
  const src = id
    ? `https://www.youtube-nocookie.com/embed/${id}?${OPTS}&playlist=${id}`
    : `https://www.youtube-nocookie.com/embed/videoseries?list=${list}&${OPTS}`
  return (
    <div className="tbg" aria-hidden>
      <iframe src={src} title="trailers" allow="autoplay; encrypted-media" tabIndex={-1} />
      <div className="tbg__shade" />
    </div>
  )
}