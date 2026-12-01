import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import type { TypedUseSelectorHook } from 'react-redux'
import shop, { KEY, loadShop, shopActions } from './shopSlice'

export const store = configureStore({ reducer: { shop } })

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// hər dəyişiklikdə localStorage-a yaz
store.subscribe(() => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store.getState().shop))
  } catch {
    /* yaddaş bağlıdırsa, səhifə açıq olduğu müddət işləyir */
  }
})

// başqa tabda dəyişəndə burada da yenilənir
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) store.dispatch(shopActions.replaceAll(loadShop()))
  })
}