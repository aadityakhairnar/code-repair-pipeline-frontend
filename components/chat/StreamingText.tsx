'use client'

import { motion } from 'framer-motion'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
}

const word = {
  hidden: { opacity: 0, y: 4 },
  show: { opacity: 1, y: 0, transition: { duration: 0.15 } },
}

interface Props {
  text: string
  className?: string
  style?: React.CSSProperties
}

export default function StreamingText({ text, className, style }: Props) {
  const words = text.split(' ')
  return (
    <motion.p
      variants={container}
      initial="hidden"
      animate="show"
      className={className}
      style={{ display: 'flex', flexWrap: 'wrap', gap: '0 4px', lineHeight: 1.6, ...style }}
    >
      {words.map((w, i) => (
        <motion.span key={i} variants={word}>
          {w}
        </motion.span>
      ))}
    </motion.p>
  )
}
