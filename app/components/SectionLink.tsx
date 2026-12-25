'use client';

/** Scrolls to a section on this page without adding #section to the URL. */
export default function SectionLink({ section, className, label, children }: { section: string; className?: string; label?: string; children: React.ReactNode }) {
  return (
    <a
      className={className}
      href={`#${section}`}
      aria-label={label}
      onClick={event => {
        // Let "open in new tab" and similar clicks behave normally.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = document.getElementById(section);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView();
        // Move keyboard focus along with the scroll, as a normal # link does.
        target.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
