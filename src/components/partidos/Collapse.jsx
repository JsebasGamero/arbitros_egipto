import React, { useRef, useState, useEffect } from 'react'

const Collapse = ({ open = false, children, duration = 200 }) => {
  const [height, setHeight] = useState(open ? 'auto' : 0)
  const [rendered, setRendered] = useState(open)
  const ref = useRef(null)

  useEffect(() => {
    if (open) {
      setRendered(true)
      // permitir que monte y mida
      requestAnimationFrame(() => {
        if (ref.current) {
          const h = ref.current.scrollHeight
          setHeight(h)
          // después de la animación, dejar en auto
          setTimeout(() => setHeight('auto'), duration)
        }
      })
    } else {
      if (ref.current) {
        const h = ref.current.scrollHeight
        setHeight(h)
        requestAnimationFrame(() => setHeight(0))
        setTimeout(() => setRendered(false), duration)
      } else {
        setRendered(false)
      }
    }
  }, [open, duration])

  return (
    <div
      style={{
        height: rendered ? height : 0,
        overflow: 'hidden',
        transition: `height ${duration}ms ease`
      }}
      aria-hidden={!open}
    >
      <div ref={ref}>
        {rendered ? children : null}
      </div>
    </div>
  )
}

export default Collapse
