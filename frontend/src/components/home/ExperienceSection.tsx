import SectionContainer from "@/components/layout/SectionContainer";

export default function ExperienceSection() {
  const features = [
    {
      title: "Plan like a pro",
      desc: "Clean scope-building and room-by-room planning so you never miss essentials.",
    },
    {
      title: "Estimate with confidence",
      desc: "A calculator that gives ranges based on finish level, modules, and area.",
    },
    {
      title: "Visualise instantly",
      desc: "Turn a floorplan into a preview that's easy to share and iterate on.",
    },
    {
      title: "Role-based profiles",
      desc: "Homeowner, Designer, and Cloud Factory views—each gets what they need.",
    },
  ];

  return (
    <section id="features" className="home-section">
      <SectionContainer className="py-8 sm:py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Experience
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              Everything you need, minus the noise.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">
              ikVerse unifies planning, visualisation, and pricing—so progress is obvious
              and decisions are fast.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm">
              Fast
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm">
              Clear
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm">
              Measurable
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:gap-6 md:grid-cols-2">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              <div className="mt-4 h-1 w-14 rounded-full bg-blue-600/70" />
            </div>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}


