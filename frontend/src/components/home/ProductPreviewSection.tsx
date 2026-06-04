import SectionContainer from "@/components/layout/SectionContainer";

export default function ProductPreviewSection() {
  const steps = [
    {
      step: "Step 1",
      title: "Floorplan Upload",
      sub: "Instant scan",
      icon: (
        <svg viewBox="0 0 24 24" className="h-10 w-10 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M7 10l5-5 5 5" />
          <path d="M12 5v14" />
        </svg>
      ),
      pct: "33%",
    },
    {
      step: "Step 2",
      title: "AI Detection",
      sub: "Auto-recognize",
      icon: (
        <svg viewBox="0 0 24 24" className="h-10 w-10 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z" />
          <path d="M19 12l.9 2.7L23 16l-3.1 1.3L19 20l-.9-2.7L15 16l3.1-1.3L19 12z" />
        </svg>
      ),
      pct: "50%",
    },
    {
      step: "Step 3",
      title: "3D Model",
      sub: "Live editing",
      icon: (
        <svg viewBox="0 0 24 24" className="h-10 w-10 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l8 4v12l-8 4-8-4V6l8-4z" />
          <path d="M12 22V12" />
          <path d="M20 6l-8 6-8-6" />
        </svg>
      ),
      pct: "100%",
    },
  ];

  return (
    <section id="preview" className="home-section">
      <SectionContainer className="py-8 sm:py-10">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Preview
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              See the workspace before you commit.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">
              A clean dashboard-style view that keeps your plan, estimate, and updates in one place.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Room-wise breakdown + scope checklist",
                "Budget range + finish-level toggles",
                "Shareable previews for quick approvals",
              ].map((t) => (
                <div key={t} className="flex items-start gap-3">
                  <div className="mt-1.5 h-2 w-2 rounded-full bg-blue-600" />
                  <p className="text-sm text-slate-700">{t}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-lg backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">Glimpses into the workspace</div>
                <div className="text-xs text-slate-500">Beta</div>
              </div>

              <div className="mt-5 flex w-full gap-1 overflow-x-auto snap-x snap-mandatory pb-2 px-0 -mx-0 sm:grid sm:[grid-template-columns:repeat(auto-fit,minmax(150px,1fr))] sm:gap-3 sm:overflow-visible sm:snap-none sm:px-0 sm:mx-0 xl:grid-cols-3 xl:gap-4" style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
                {steps.map((c) => (
                  <div
                    key={c.title}
                    className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm min-w-[100px] snap-start flex-shrink-0 sm:min-w-0 sm:flex-shrink sm:snap-none xl:min-w-0 xl:snap-none xl:flex-shrink"
                  >
                    <div className="rounded-2xl border border-slate-100 bg-gradient-to-b from-slate-50 to-white p-2">
                      <div className="flex items-center justify-center text-blue-600 [&_svg]:h-6 [&_svg]:w-6">{c.icon}</div>
                    </div>

                    <div className="mt-3">
                      <div className="text-[10px] font-semibold text-slate-900 leading-tight">{c.title}</div>
                      <div className="mt-1 text-[9px] text-slate-500 leading-tight">{c.sub}</div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <span className="text-[10px] font-medium text-blue-600 whitespace-nowrap">{c.step}</span>
                      <div className="h-1 w-full rounded-full bg-slate-200">
                        <div className="h-1 rounded-full bg-blue-600" style={{ width: c.pct }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white">
                <div className="text-xs text-white/70">Estimated Budget</div>
                <div className="mt-1 text-2xl font-semibold">₹ 8.6L – ₹ 10.2L</div>
                <div className="mt-2 text-xs text-white/70">
                  Based on 2BHK • Premium finish • Modular kitchen
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute -z-10 -right-10 -top-10 h-40 w-40 rounded-full bg-blue-600/50 blur-3xl" />
          </div>
        </div>
      </SectionContainer>
    </section>
  );
}


