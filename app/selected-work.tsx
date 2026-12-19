const work = [
  {
    kind: "Documented client work",
    title: "PrintingHub Canada",
    blurb: "WordPress and WooCommerce SEO for a Canadian print business: product-page targeting, on-page improvements, and banner buying content.",
    href: "/marketing/cases/printinghub.html",
    action: "Read the SEO case study",
    icon: "01",
  },
  {
    kind: "Website concepts",
    title: "Website design & development",
    blurb: "Explore seven distinct multi-page website concepts for e-commerce, property, travel, logistics, food, healthcare and a creative studio.",
    href: "/projects/index.html",
    action: "Explore the website demos",
    icon: "02",
  },
  {
    kind: "Digital resume development",
    title: "Professional digital resume",
    blurb: "A live personal resume website for an enterprise IT professional, with career history, expandable project showcases and an interactive certificate gallery.",
    href: "/projects/munawar-resume.html",
    action: "Explore the live resume project",
    icon: "03",
  },
  {
    kind: "Marketing portfolio",
    title: "Campaign strategy and creative",
    blurb: "See social, paid search, lead generation, email and B2B campaign concepts, with sample creative and deliverables.",
    href: "/marketing/index.html",
    action: "Browse the marketing work",
    icon: "04",
  },
] as const;

export default function SelectedWork() {
  return (
    <section id="selected-work" aria-labelledby="selected-work-title" className="relative z-10 scroll-mt-10 px-6 py-20 md:py-24">
      <div className="mx-auto max-w-7xl">
        <p className="mb-4 text-xs uppercase tracking-[5px] text-purple-400 sm:text-sm">Portfolio</p>
        <h2 id="selected-work-title" className="text-4xl font-black leading-tight md:text-6xl">
          Selected <span className="text-purple-500">Work</span>
        </h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">
          Live business work and a professional digital resume, alongside clearly labelled website and campaign concepts.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {work.map(({ kind, title, blurb, href, action, icon }) => (
            <article key={href} className="flex min-w-0 flex-col rounded-[32px] border border-white/10 bg-white/5 p-6 transition-colors hover:border-purple-500/60 sm:p-8">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="rounded-xl bg-purple-600/20 px-3 py-2 text-xs font-bold text-purple-300">{icon}</span>
                <p className="text-xs font-semibold uppercase tracking-wider text-purple-300">{kind}</p>
              </div>
              <h3 className="mt-5 text-2xl font-bold">{title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-gray-400">{blurb}</p>
              <a href={href} className="mt-6 w-fit rounded-full border border-white/20 px-5 py-3 text-sm font-semibold transition-colors hover:border-purple-400 hover:bg-purple-400/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400">
                {action} <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
