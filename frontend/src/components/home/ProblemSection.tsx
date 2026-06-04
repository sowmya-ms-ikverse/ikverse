import SectionContainer from "@/components/layout/SectionContainer";

export default function ProblemSection() {
  const items = [
    {
      title: "Unclear budgets",
      desc: "Most projects start without a realistic cost range, so decisions get delayed later.",
    },
    {
      title: "Too many iterations",
      desc: "Design changes bounce between teams with no single source of truth.",
    },
    {
      title: "No measurable clarity",
      desc: "You can't compare options with confidence—materials, layout, and scope stay fuzzy.",
    },
  ];

  return (
    <section id="problem" className="home-section">
      <SectionContainer className="py-8 sm:py-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            The problem
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Home design shouldn't feel like chaos.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            Most interior projects break because planning is scattered across chats, PDFs,
            and guesswork. ikVerse is built to replace that with one clean workflow.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:gap-6 md:grid-cols-3">
          {items.map((it) => (
            <div
              key={it.title}
              className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm"
            >
              <div className="h-10 w-10 rounded-2xl bg-blue-600/10 flex items-center justify-center">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{it.desc}</p>
            </div>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}


