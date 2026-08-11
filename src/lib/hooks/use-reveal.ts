'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Чи час показувати елемент.
 *
 * Чому не `whileInView` з motion: за швидкого скролу (колесо, «кидок» на
 * тачпаді) браузер склеює записи IntersectionObserver і може взагалі не
 * повідомити про перетин. Тоді елемент назавжди лишається у початковому
 * стані — прихований, але місце в макеті займає. Візуально це читається
 * як «величезна порожня діра в секції».
 *
 * Тому тут два незалежні джерела істини: спостерігач і перевірка геометрії
 * на кожному кадрі скролу. Достатньо, щоб спрацювало будь-яке з них.
 */
export function useReveal(ref: RefObject<Element | null>, options?: { offset?: number }): boolean {
  const [revealed, setRevealed] = useState(false);
  const offset = options?.offset ?? 60;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    let finished = false;

    const reveal = () => {
      if (finished) return;
      finished = true;
      setRevealed(true);
      cleanup();
    };

    const isVisible = () => {
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || document.documentElement.clientHeight;
      // Верх елемента зайшов у видиму зону або елемент уже вище неї
      return rect.top < viewport - offset && rect.bottom > 0;
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (isVisible()) reveal();
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { rootMargin: `0px 0px -${offset}px 0px` },
    );

    function cleanup() {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    }

    observer.observe(element);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    // Елемент міг бути у видимій зоні вже на момент монтування
    onScroll();

    return cleanup;
  }, [ref, offset]);

  return revealed;
}
