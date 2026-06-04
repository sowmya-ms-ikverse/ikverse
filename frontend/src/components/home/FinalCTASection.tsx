import { Link } from "react-router-dom";

export default function FinalCTASection() {
  return (
    <section id="cta" className="home-section py-0">
      <div className="px-0">
        <div className="relative w-full overflow-hidden border border-white/10 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-950 px-6 py-14 sm:px-10 sm:py-16 md:px-14 rounded-none sm:rounded-none">
          <div className="pointer-events-none absolute -right-24 -top-24 h-[520px] w-[620px] rounded-full bg-blue-600/18 blur-3xl" />
          <div className="pointer-events-none absolute -left-28 top-10 h-[360px] w-[360px] rounded-full bg-blue-600/14 blur-3xl" />

          <div className="relative mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-[0.28em] text-white/70 uppercase">
              EARLY ACCESS
            </p>

            <h2 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-white">
              Step inside <span className="text-blue-600">ikVerse</span>
            </h2>

            <p className="mt-6 text-base sm:text-lg md:text-xl leading-relaxed text-white/70">
              Be among the first to experience the future of home design—planning,
              pricing, and preview in one place.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/signup"
                className="w-full sm:w-auto rounded-full bg-blue-600 px-10 py-3.5 text-sm font-semibold text-white shadow-[0_18px_38px_rgba(37,99,235,0.25)] hover:bg-blue-700 text-center"
              >
                Unlock Early Access
              </Link>

              <Link
                to="/login"
                className="w-full sm:w-auto rounded-full border border-white/15 bg-white/5 px-10 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-white/10 text-center"
              >
                Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


