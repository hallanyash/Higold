import Link from "next/link";
import { home } from "@/config/home";
import { Action, Heading, Section } from "./Section";

const formatDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export default function LatestNews() {
  const { title, items, button } = home.news;
  const latest = [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <Section className="bg-white">
      <Heading>{title}</Heading>
      <div className="mt-9 grid gap-4 md:grid-cols-3">
        {latest.map((item) => (
          <article key={item.slug} className="rounded-xl border border-brand-100 p-5">
            <time dateTime={item.date} className="text-sm text-stone-600">{formatDate.format(new Date(item.date))}</time>
            <h3 className="mt-2 font-semibold text-brand-900">
              <Link href={`/news#${item.slug}`} className="focus-ring rounded hover:underline">{item.title}</Link>
            </h3>
            <p className="mt-2 text-stone-600">{item.excerpt}</p>
          </article>
        ))}
      </div>
      <div className="mt-8 text-center"><Action {...button} /></div>
    </Section>
  );
}
