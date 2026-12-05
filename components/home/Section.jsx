import Link from "next/link";

export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={className}>
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">{children}</div>
    </section>
  );
}

export function Heading({ children, inverse = false }) {
  return (
    <div className="text-center">
      <h2 className={`text-[28px] font-semibold leading-tight md:text-[32px] ${inverse ? "text-white" : "text-brand-700"}`}>
        {children}
      </h2>
      <div aria-hidden="true" className={`mx-auto mt-3 h-1 w-12 rounded-full ${inverse ? "bg-accent-500" : "bg-brand-700"}`} />
    </div>
  );
}

export function Action({ href, label, inverse = false, external = false }) {
  const className = `focus-ring inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition ${
    inverse ? "bg-accent-500 text-brand-900 hover:bg-accent-400" : "bg-brand-700 text-white hover:bg-brand-800"
  }`;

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
