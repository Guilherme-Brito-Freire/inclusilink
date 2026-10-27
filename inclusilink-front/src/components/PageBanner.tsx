import { ChevronRight } from "./ui/Icons";

export const PageBanner = ({
  crumbs,
  title,
  subtitle,
}: {
  crumbs: string[];
  title: string;
  subtitle: string;
}) => (
  <section className="bg-brand-sky">
    <div className="mx-auto max-w-6xl px-6 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        {crumbs.map((c, i) => (
          <span key={c} className="flex items-center gap-2">
            {i > 0 && <ChevronRight className="w-3 h-3" />}
            <span className={i === crumbs.length - 1 ? "font-bold text-brand-blue" : ""}>{c}</span>
          </span>
        ))}
      </nav>
      <h1 className="mt-5 text-4xl font-extrabold text-brand-navy">{title}</h1>
      <p className="mt-2 text-sm text-muted">{subtitle}</p>
    </div>
  </section>
);
