import Link from "next/link";
import ButtonIcon from "@/components/ButtonIcon";

export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={`py-16 md:py-24 ${className}`}>
      <div className="showroom-shell">{children}</div>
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

export function Action({ href, label, icon, inverse = false, external = false }) {
  const actionClass = inverse
    ? "focus-ring inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-5 py-3 text-sm font-semibold text-brand-900 hover:bg-accent-400 motion-safe:transition-colors"
    : "focus-ring showroom-action";
  const className = icon ? `${actionClass} gap-2` : actionClass;
  const content = <>{icon && <ButtonIcon name={icon} />}{label}</>;

  if (external) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>;
  }

  return <Link href={href} prefetch={false} className={className}>{content}</Link>;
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
