import { createContext, use } from 'react'

export type ToastMessage = {
  text: string
  /** `refund` is the brighter green the design uses after declining a request. */
  tone?: 'good' | 'refund' | 'plain'
  onUndo?: () => void
}

type ToastControl = { message?: ToastMessage; show: (message: ToastMessage) => void }

export const ToastContext = createContext<ToastControl>({ show: () => {} })
export const useToast = () => use(ToastContext)
