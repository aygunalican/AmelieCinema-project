import Swal from 'sweetalert2'
import '../assets/sass/_alert.scss'

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))

const base = {
  buttonsStyling: false,
  backdrop: 'rgba(5, 3, 0, 0.78)',
  customClass: {
    popup: 'amelie-alert',
    title: 'amelie-alert__title',
    htmlContainer: 'amelie-alert__text',
    confirmButton: 'amelie-btn amelie-btn--red',
    cancelButton: 'amelie-btn',
  },
}

// Silməzdən əvvəl: "Bu səhnəni kəsək?"
export async function confirmCut(name: string): Promise<boolean> {
  const r = await Swal.fire({
    ...base,
    title: 'Cut this scene?',
    html: `<b>${esc(name)}</b> will be removed.<br>There is no second take.`,
    showCancelButton: true,
    reverseButtons: true,
    confirmButtonText: 'Cut',
    cancelButtonText: 'Keep',
    focusCancel: true,
  })
  return r.isConfirmed
}

// Silindi / əlavə olundu
export const wrap = (title: string, text = '') =>
  Swal.fire({ ...base, title, text, timer: 1700, timerProgressBar: true, showConfirmButton: false })

// Aşağı küncdə kiçik bildiriş (səbət, wishlist)
const Toast = Swal.mixin({
  toast: true,
  position: 'bottom-end',
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  customClass: { popup: 'amelie-toast' },
})
export const toast = (title: string) => Toast.fire({ title })
import type { ShopItem } from '../hooks/useShop'

const KIND_LABEL: Record<string, string> = { movie: 'Cinema ticket', event: 'Event', costume: 'Costume' }

const LINES = {
  basket: { add: ['Take one!', 'Added to basket', 'Scene added to your basket'], out: 'Cut from basket' },
  wishlist: { add: ['That’s a wrap!', 'Saved to wishlist', 'Scene saved for later'], out: 'Dropped from wishlist' },
}

// Kino stilində bildiriş: afişa, ad, növ, qiymət, "Action!"
export function notifyAdded(item: ShopItem, where: 'basket' | 'wishlist', qty = 1) {
  const L = LINES[where]
  return Swal.fire({
    ...base,
    customClass: { ...base.customClass, popup: 'amelie-alert amelie-alert--card' },
    title: L.add[0],
    html: `
      <div class="al-card">
        <img class="al-card__img" src="${esc(item.image)}" alt="">
        <div class="al-card__info">
          <span class="al-card__kind">${esc(KIND_LABEL[item.kind] ?? item.kind)}</span>
          <b class="al-card__name">${esc(item.title)}</b>
          ${item.meta ? `<span class="al-card__meta">${esc(item.meta)}</span>` : ''}
          <span class="al-card__price">${qty > 1 ? `${qty} × ` : ''}€${item.price}</span>
        </div>
      </div>
      <p class="al-card__line">${L.add[2]}</p>`,
    timer: 2200,
    timerProgressBar: true,
    showConfirmButton: false,
  })
}

export function notifyRemoved(item: Pick<ShopItem, 'title'>, where: 'basket' | 'wishlist') {
  return toast(`${LINES[where].out}: ${item.title}`)
}