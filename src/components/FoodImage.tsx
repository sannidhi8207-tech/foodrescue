import { useState } from 'react'
import { FALLBACK_IMAGE } from '../data/constants'

interface FoodImageProps {
  src: string
  alt: string
  className?: string
}

// An <img> that shows a nice placeholder if the URL is empty or broken.
function FoodImage({ src, alt, className = '' }: FoodImageProps) {
  const [failed, setFailed] = useState(false)

  return (
    <img
      src={failed || !src ? FALLBACK_IMAGE : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}

export default FoodImage
