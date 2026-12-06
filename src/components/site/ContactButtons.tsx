import { useState } from 'react'
import { Check, MessageCircle, Phone, Send } from 'lucide-react'
import { CONTACTS } from '@/lib/content'
import { cn } from '@/lib/utils'

const btn = 'inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-transform hover:scale-[1.03]'

/**
 * Кнопки связи — обычные ссылки, чтобы мессенджер открывался и на iOS (window.open после await блокируется).
 * Если передан `message`, он копируется в буфер в момент клика.
 */
export function ContactButtons({ message, className }: { message?: string; className?: string }) {
  const [note, setNote] = useState('')

  const copy = (text: string, done: string, failed: string) => {
    navigator.clipboard?.writeText(text).then(() => setNote(done), () => setNote(failed)) ?? setNote(failed)
  }

  const onTelegram = () => {
    if (message) copy(message, 'Текст сообщения скопирован — вставьте его в чат с Ириной.', 'Откройте чат и напишите Ирине.')
  }
  const onMax = () => {
    const find = `В MAX найдите Ирину по номеру ${CONTACTS.phoneLabel}.`
    copy(message ?? CONTACTS.phone, `${message ? 'Текст сообщения' : 'Номер'} скопирован. ${find}`, find)
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-3">
        <a href={CONTACTS.telegramUrl} target="_blank" rel="noopener noreferrer" onClick={onTelegram} className={cn(btn, 'bg-[#1777b4] text-white')}>
          <Send className="size-4" aria-hidden /> Telegram @{CONTACTS.telegram}
        </a>
        <a href={CONTACTS.maxUrl} target="_blank" rel="noopener noreferrer" onClick={onMax} className={cn(btn, 'bg-gradient-to-r from-[#4f46e5] to-[#7e22ce] text-white')}>
          <MessageCircle className="size-4" aria-hidden /> MAX
        </a>
        <a href={`tel:${CONTACTS.phone}`} className={cn(btn, 'border border-foreground/15 hover:bg-foreground hover:text-background')}>
          <Phone className="size-4" aria-hidden /> {CONTACTS.phoneLabel}
        </a>
      </div>
      <p role="status" className={cn('mt-3 flex items-center gap-2 text-sm text-muted-foreground', !note && 'sr-only')}>
        {note && <Check className="size-4 text-gold" aria-hidden />}{note}
      </p>
    </div>
  )
}
