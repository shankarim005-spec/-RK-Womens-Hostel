import { useEffect } from 'react';

/**
 * useScrollReveal
 * Robust, bi-directional scroll reveal engine using native IntersectionObserver.
 * 
 * Features:
 * - Triggers entrance animations when scrolling down into any section
 * - Re-triggers animations cleanly when scrolling back up and re-entering the viewport
 * - Employs an 80px boundary hysteresis buffer to prevent jitter at section edges
 * - Discovers dynamically mounted elements via MutationObserver
 * - Immediately activates elements currently visible in the initial viewport
 * - Fully respects prefers-reduced-motion accessibility preferences
 */
export function useScrollReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Accessibility: immediately activate all reveal elements if reduced motion is preferred
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReducedMotion) {
      document.querySelectorAll('[data-reveal], .reveal-init').forEach((el) => {
        el.classList.add('reveal-active');
      });
      return;
    }

    // Bi-directional IntersectionObserver callback
    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          // Element has entered the viewport -> trigger reveal animation
          el.classList.add('reveal-active');
        } else {
          // Element left viewport -> check if far enough away to reset for replay
          const rect = entry.boundingClientRect;
          const isFarAbove = rect.bottom < -80;
          const isFarBelow = rect.top > window.innerHeight + 80;
          
          if (isFarAbove || isFarBelow) {
            el.classList.remove('reveal-active');
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: [0, 0.1, 0.2],
    });

    // Track observed elements to avoid duplicate attachments
    const observedElements = new WeakSet();

    const observeElement = (el) => {
      if (!el || observedElements.has(el)) return;
      observedElements.add(el);
      observer.observe(el);

      // Immediately activate if currently inside initial viewport
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        requestAnimationFrame(() => {
          el.classList.add('reveal-active');
        });
      }
    };

    const scanAndObserve = () => {
      document.querySelectorAll('[data-reveal], .reveal-init').forEach(observeElement);
    };

    // Initial scan and immediate activation of viewport elements
    scanAndObserve();

    // Throttled scroll safety listener: guarantees visible elements never stay hidden
    let scrollSafetyTimer = null;
    const handleScrollSafety = () => {
      if (scrollSafetyTimer) return;
      scrollSafetyTimer = setTimeout(() => {
        scrollSafetyTimer = null;
        const windowHeight = window.innerHeight;
        
        document.querySelectorAll('[data-reveal], .reveal-init').forEach((el) => {
          const rect = el.getBoundingClientRect();
          const inViewport = rect.top < windowHeight - 20 && rect.bottom > 20;

          if (inViewport && !el.classList.contains('reveal-active')) {
            el.classList.add('reveal-active');
          } else if (rect.bottom < -120 || rect.top > windowHeight + 120) {
            el.classList.remove('reveal-active');
          }
        });
      }, 80);
    };

    window.addEventListener('scroll', handleScrollSafety, { passive: true });

    // Listen for dynamically mounted content (e.g. Supabase rooms, route navigation)
    const mutationObserver = new MutationObserver(() => {
      scanAndObserve();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScrollSafety);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);
}

export default useScrollReveal;
