import { useEffect, useState } from 'react';
import { ChevronUpIcon } from './icons/LucideIcons';

export default function FloatingScrollButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 320);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll ke atas"
      className={`fixed right-6 bottom-6 z-40 rounded-2xl border border-zinc-700 bg-zinc-900/90 px-3 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur transition-all hover:border-emerald-400 hover:text-emerald-300 ${
        isVisible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-4 opacity-0 pointer-events-none'
      }`}
    >
      <ChevronUpIcon className="w-5 h-5" />
    </button>
  );
}
