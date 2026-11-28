import { motion, useReducedMotion } from 'framer-motion'
import { forwardRef, useImperativeHandle, useRef } from 'react'

interface Props {
  children: React.ReactNode
  delay?: number
  y?: number
  duration?: number
  className?: string
  /** Accepted for backwards compatibility; the entrance always plays once. */
  once?: boolean
}

/** Keeps a late item from sitting invisible while a long stagger counts down. */
const MAX_DELAY = 0.4

/**
 * Entrance animation that plays on mount.
 *
 * This used to gate on `useInView`, holding every wrapped block at opacity 0
 * until it was scrolled into view. That made content genuinely absent rather
 * than merely unanimated: anything the observer missed — a collapsed-height
 * element, a fragment inside a CSS multi-column container, a tab panel — stayed
 * invisible indefinitely, and content only appeared as you scrolled to it.
 *
 * Animating on mount keeps the same look for anything near the top of the page
 * while guaranteeing the element ends up visible no matter what. `animate` is
 * unconditional, so even if the animation never runs the final state is applied.
 */
export const FadeInUp = forwardRef<HTMLDivElement, Props>(function FadeInUp({
  children, delay = 0, y = 28,
  duration = 0.5, className
}, forwardedRef) {
  const innerRef = useRef<HTMLDivElement>(null)
  // Expose the inner div node to any forwarded ref (object or callback).
  useImperativeHandle(forwardedRef, () => innerRef.current as HTMLDivElement, [])
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      ref={innerRef}
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : duration,
        delay: reduceMotion ? 0 : Math.min(delay, MAX_DELAY),
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {children}
    </motion.div>
  )
})

export default FadeInUp;
