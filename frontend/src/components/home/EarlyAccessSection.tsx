import SectionContainer from "@/components/layout/SectionContainer";

export default function EarlyAccessSection() {
  const items = [
    {
      title: "Role-based profiles",
      desc: "Homeowner, Designer, and Cloud Factory dashboards with tailored workflows.",
    },
    {
      title: "Advanced calculator",
      desc: "Finish-level toggles, room-wise breakdowns, and BOQ-friendly outputs.",
    },
    {
      title: "Project workspace",
      desc: "A single place to track scope, revisions, and approvals with clarity.",
    },
    {
      title: "3D + MR preview",
      desc: "A clean preview layer you can share with teams and iterate faster.",
    },
  ];

  return (
    <section className="home-section">
      <SectionContainer className="py-8 sm:py-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Coming soon
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Built for what you're about to scale.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            We're shipping the essentials first — then layering in advanced tools over time.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:gap-6 md:grid-cols-2">
          {items.map((it) => (
            <div
              key={it.title}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-slate-900">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{it.desc}</p>
              <div className="mt-4 h-1 w-14 rounded-full bg-blue-600/70" />
            </div>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}


