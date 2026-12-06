import { useState } from 'react'
import { Check, MessageCircle, Phone, Send } from 'lucide-react'
import { CONTACTS } from '@/lib/content'
import { cn } from '@/lib/utils'

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Кнопки связи. Если передан `message`, он копируется в буфер перед открытием мессенджера. */
export function ContactButtons({ message, className, onSent }: { message?: string; className?: string; onSent?: () => void }) {
  const [note, setNote] = useState('')

  const go = async (channel: 'tg' | 'max') => {
    const text = message ?? (channel === 'max' ? CONTACTS.phone : '')
    const copied = text ? await copyText(text) : false
    if (channel === 'tg') {
      setNote(message ? (copied ? 'Текст сообщения скопирован — вставьте его в чат с Ириной.' : 'Откройте чат и напишите Ирине.') : '')
      window.open(CONTACTS.telegramUrl, '_blank', 'noopener,noreferrer')
    } else {
      setNote(copied ? `${message ? 'Текст сообщения' : 'Номер'} скопирован. В MAX найдите Ирину по номеру ${CONTACTS.phoneLabel}.` : `В MAX найдите Ирину по номеру ${CONTACTS.phoneLabel}.`)
      window.open(CONTACTS.maxUrl, '_blank', 'noopener,noreferrer')
    }
    onSent?.()
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => go('tg')} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#2aabee] px-6 text-sm font-semibold text-white transition-transform hover:scale-[1.03]">
          <Send className="size-4" aria-hidden /> Telegram @{CONTACTS.telegram}
        </button>
        <button type="button" onClick={() => go('max')} className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#4f46e5] to-[#9333ea] px-6 text-sm font-semibold text-white transition-transform hover:scale-[1.03]">
          <MessageCircle className="size-4" aria-hidden /> MAX
        </button>
        <a href={`tel:${CONTACTS.phone}`} className="inline-flex h-12 items-center gap-2 rounded-full border border-foreground/15 px-6 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background">
          <Phone className="size-4" aria-hidden /> {CONTACTS.phoneLabel}
        </a>
      </div>
      <p role="status" className={cn('mt-3 flex items-center gap-2 text-sm text-muted-foreground', !note && 'sr-only')}>
        {note && <Check className="size-4 text-gold" aria-hidden />}{note}
      </p>
    </div>
  )
}
