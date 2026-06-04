export default function CuriositySection() {
  const steps = [
    {
      k: "01",
      title: "Choose your role",
      desc: "Homeowner, Designer, or Cloud Factory—so the experience stays relevant.",
    },
    {
      k: "02",
      title: "Add project basics",
      desc: "Area, rooms, finish level, and priorities. Simple inputs, smarter output.",
    },
    {
      k: "03",
      title: "Get instant clarity",
      desc: "A structured plan and budget range you can refine—without guesswork.",
    },
  ];

  return (
    <section id="how" className="home-section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Zero friction. Zero chaos. Only clarity.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            A workflow designed to reduce waiting, rework, and confusion—especially in early planning.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.k}
              className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white text-sm font-semibold">
                  {s.k}
                </span>
                <h3 className="text-lg font-semibold text-slate-900">{s.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


