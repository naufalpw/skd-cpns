import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { EASE_OUT } from './MotionPrimitives';

export interface CustomSelectOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface CustomSelectProps<T extends string = string> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<CustomSelectOption<T>>;
  placeholder?: string;
  disabled?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  ariaLabel?: string;
  minMenuWidth?: number;
}

interface PopoverCoords {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
}

export function CustomSelect<T extends string = string>({
  id,
  value,
  onChange,
  options,
  placeholder = 'Pilih...',
  disabled = false,
  size = 'sm',
  className = '',
  buttonClassName = '',
  menuClassName = '',
  ariaLabel,
  minMenuWidth,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedIndex = useMemo(
    () => options.findIndex((opt) => opt.value === value),
    [options, value],
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const gap = 6;
    const edgePad = 8;
    const desiredMaxH = 224;

    // Close automatically if trigger scrolled completely outside viewport
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      setOpen(false);
      return;
    }

    const spaceBelow = window.innerHeight - rect.bottom - edgePad - gap;
    const spaceAbove = rect.top - edgePad - gap;
    const openUp = spaceBelow < Math.min(200, desiredMaxH) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(desiredMaxH, openUp ? spaceAbove : spaceBelow));

    const maxViewportW = Math.max(120, window.innerWidth - edgePad * 2);
    const width = Math.min(maxViewportW, Math.max(rect.width, minMenuWidth ?? 0));
    const left = Math.max(edgePad, Math.min(rect.left, window.innerWidth - edgePad - width));

    setCoords(
      openUp
        ? { left, width, maxHeight, bottom: window.innerHeight - rect.top + gap }
        : { left, width, maxHeight, top: rect.bottom + gap },
    );
  }, [minMenuWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition, options.length]);

  useEffect(() => {
    if (!open) return;

    const initial =
      selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex
        : options.findIndex((o) => !o.disabled);
    setActiveIdx(initial);

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const onScroll = (e: Event) => {
      const target = e.target as Node | null;
      if (target && menuRef.current?.contains(target)) {
        return;
      }
      updatePosition();
    };

    const onResize = () => updatePosition();

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
    };
  }, [open, options, selectedIndex, updatePosition]);

  useEffect(() => {
    if (!open || activeIdx < 0) return;
    optionRefs.current[activeIdx]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIdx]);

  const moveHighlight = (step: 1 | -1) => {
    if (options.length === 0) return;
    let next = activeIdx;
    for (let i = 0; i < options.length; i++) {
      next = (next + step + options.length) % options.length;
      if (!options[next]?.disabled) {
        setActiveIdx(next);
        return;
      }
    }
  };

  const commitSelection = (opt: CustomSelectOption<T>) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveHighlight(1);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveHighlight(-1);
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      const first = options.findIndex((o) => !o.disabled);
      if (first >= 0) setActiveIdx(first);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      for (let i = options.length - 1; i >= 0; i--) {
        if (!options[i]?.disabled) {
          setActiveIdx(i);
          break;
        }
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const opt = activeIdx >= 0 ? options[activeIdx] : undefined;
      if (opt && !opt.disabled) {
        commitSelection(opt);
      }
    }
  };

  const sizeButtonClass =
    size === 'xs'
      ? 'gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px]'
      : 'gap-2 rounded-xl px-3 py-2 text-xs sm:text-[13px]';

  const sizeItemClass =
    size === 'xs'
      ? 'px-2.5 py-1.5 text-[11px]'
      : 'px-3 py-2 text-xs sm:text-[13px]';

  const defaultButtonColors =
    'border-slate-300 bg-white text-slate-800 hover:border-slate-400';

  return (
    <div className={`relative ${className}`}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!disabled) setOpen((v) => !v);
        }}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between border text-left font-medium outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-55 ${sizeButtonClass} ${
          buttonClassName || defaultButtonColors
        } ${open ? 'border-indigo-500 ring-2 ring-indigo-100' : ''}`}
      >
        <span className={`min-w-0 truncate ${!selectedOption ? 'text-slate-400' : ''}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && coords && (
            <motion.div
              ref={menuRef}
              role="listbox"
              initial={{
                opacity: 0,
                scale: 0.97,
                y: coords.bottom !== undefined ? 4 : -4,
              }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.97,
                y: coords.bottom !== undefined ? 3 : -3,
              }}
              transition={{ duration: 0.13, ease: EASE_OUT }}
              style={{
                position: 'fixed',
                left: coords.left,
                width: coords.width,
                maxHeight: coords.maxHeight,
                transformOrigin: coords.bottom !== undefined ? 'bottom center' : 'top center',
                ...(coords.top !== undefined ? { top: coords.top } : {}),
                ...(coords.bottom !== undefined ? { bottom: coords.bottom } : {}),
              }}
              className={`skd-scroll-subtle z-[80] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/12 ${menuClassName}`}
            >
              {options.length === 0 ? (
                <div className="px-3 py-2 text-xs text-slate-400">Tidak ada pilihan.</div>
              ) : (
                options.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === activeIdx;
                  return (
                    <button
                      key={`${opt.value}-${idx}`}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      disabled={opt.disabled}
                      aria-selected={isSelected}
                      onMouseEnter={() => {
                        if (!opt.disabled) setActiveIdx(idx);
                      }}
                      onClick={() => commitSelection(opt)}
                      className={`skd-tap flex w-full items-center justify-between gap-2 rounded-lg text-left disabled:cursor-not-allowed disabled:opacity-45 ${sizeItemClass} ${
                        isSelected
                          ? 'bg-indigo-50 font-semibold text-indigo-800'
                          : isHighlighted
                            ? 'bg-slate-100 text-slate-900'
                            : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="min-w-0 break-words leading-snug">{opt.label}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-indigo-700" />}
                    </button>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
