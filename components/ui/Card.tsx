interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  right?: React.ReactNode;
}

export default function Card({ title, subtitle, children, className = "", right }: CardProps) {
  return (
    <section
      className={`rounded-2xl border border-line bg-card shadow-[0_0_0_1px_rgba(15,23,42,0.02),0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-none ${className}`}
    >
      {(title || right) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline/70 px-5 py-4">
          <div>
            {title && <h3 className="text-sm font-semibold text-navy-900">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-navy-500">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
