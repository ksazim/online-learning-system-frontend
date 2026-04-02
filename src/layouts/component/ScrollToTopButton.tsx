import { useEffect, useState } from 'react'
import { 
  FaChevronUp
} from 'react-icons/fa'

const ScrollToTopButton = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      setVisible(window.scrollY > 300)
    }

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      style={{
        position: 'fixed',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,

        width: '44px',
        height: '44px',
        borderRadius: '50%',
        border: 'none',
        cursor: 'pointer',

        backgroundColor: '#111e79', // slate-800
        color: '#fff',
        fontSize: '18px',
        fontWeight: 'bold',

        boxShadow: '0 10px 25px rgba(0,0,0,0.25)',

        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translateY(0)'
          : 'translateY(10px)',

        pointerEvents: visible ? 'auto' : 'none',

        transition:
          'opacity 0.3s ease, transform 0.3s ease, background-color 0.2s ease'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.backgroundColor = '#111827'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = '#1f2937'
        e.currentTarget.style.transform = visible
          ? 'translateY(0)'
          : 'translateY(10px)'
      }}
    >
      <FaChevronUp className="icon" />
    </button>
  )
}

export default ScrollToTopButton
