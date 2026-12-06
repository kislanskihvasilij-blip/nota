import { m, LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
    <LazyMotion features={domAnimation}>
      <m.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </m.div>
    </LazyMotion>
    </MotionConfig>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">{children}</p>
}

export function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: ReactNode; lead?: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 md:pt-20 lg:px-10">
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.035em] text-balance md:text-7xl">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">{lead}</p>}
      </Reveal>
    </section>
  )
}
