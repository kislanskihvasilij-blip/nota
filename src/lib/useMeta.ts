import { useEffect } from 'react'

// Заголовок и описание вкладки при переходах внутри SPA (статичные версии пишет scripts/prerender.mjs)
export function useMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
