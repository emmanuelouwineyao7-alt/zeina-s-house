import { useEffect } from 'react'

/**
 * Reproduit l'animation « scroll reveal » : observe les éléments [data-reveal]
 * et leur ajoute la classe `revealed` lorsqu'ils entrent dans le viewport.
 * À relancer à chaque changement de page (via la dépendance fournie).
 */
export function useReveal(dependency) {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]')

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('revealed'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [dependency])
}
