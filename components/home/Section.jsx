import Link from "next/link";

export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={className}>
      <div className="showroom-shell py-14 md:py-20">{children}</div>
    </section>
  );
}

export function Heading({ children, inverse = false }) {
  return (
    <div className="text-center">
      <h2 className={`text-balance font-display text-[30px] leading-tight tracking-tight md:text-[38px] ${inverse ? "text-white" : "text-brand-900"}`}>
        {children}
      </h2>
      <div aria-hidden="true" className="mx-auto mt-4 h-0.5 w-10 bg-accent-500" />
    </div>
  );
}

export function Action({ href, label, inverse = false, external = false }) {
  const className = inverse
    ? "focus-ring inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-5 py-3 text-sm font-semibold text-brand-900 hover:bg-accent-400 motion-safe:transition-colors"
    : "focus-ring showroom-action";

  if (external) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>;
  }

  return <Link href={href} prefetch={false} className={className}>{label}</Link>;
}

export function CallToAction({ content, className, inverse = false, external = false }) {
  return (
    <Section className={className}>
      <Heading inverse={inverse}>{content.title}</Heading>
      <p className={`mx-auto mt-5 max-w-xl text-center ${inverse ? "text-brand-50" : "text-stone-600"}`}>{content.text}</p>
      <div className="mt-6 text-center"><Action {...content.button} inverse={inverse} external={external} /></div>
    </Section>
  );
}
