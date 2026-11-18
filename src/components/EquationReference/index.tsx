import {cloneElement, useId, useLayoutEffect, useRef, useState} from 'react';
import type {ComponentType, ReactElement} from 'react';
import {createPortal} from 'react-dom';
import styles from './styles.module.css';

type Props = {
  children: ReactElement<{'aria-describedby'?: string}>;
  formula: ComponentType;
};

export default function EquationReference({children, formula: Formula}: Props) {
  const [open, setOpen] = useState(false);
  const reference = useRef<HTMLSpanElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    if (!open) return;
    const link = reference.current;
    const panel = preview.current;

    function position() {
      const rect = link.getBoundingClientRect();
      const margin = 8;
      const left = Math.min(rect.left, document.documentElement.clientWidth - panel.offsetWidth - margin);
      panel.style.left = Math.max(margin, left) + 'px';
      const fitsBelow = rect.bottom + panel.offsetHeight <= window.innerHeight - margin;
      panel.style.top = (fitsBelow ? rect.bottom : rect.top - panel.offsetHeight) + 'px';
    }

    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    position();
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('keydown', dismiss);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('keydown', dismiss);
    };
  }, [open]);

  return (
    <span
      ref={reference}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setOpen(true); }}
      onPointerLeave={() => setOpen(false)}
      onFocus={event => { if (event.target.matches(':focus-visible')) setOpen(true); }}
      onBlur={() => setOpen(false)}
      onClick={event => { if (reference.current.contains(event.target as Node)) setOpen(false); }}>
      {cloneElement(children, {'aria-describedby': open ? id : undefined})}
      {open && createPortal(
        <div ref={preview} id={id} role="tooltip" className={styles.preview}>
          <Formula />
        </div>,
        document.body,
      )}
    </span>
  );
}
