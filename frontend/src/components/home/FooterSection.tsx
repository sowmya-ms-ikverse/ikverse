import ScrollToTop from "@/components/layout/ScrollToTop";
import SectionContainer from "@/components/layout/SectionContainer";

export default function FooterSection() {
  const links = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how" },
    { label: "Preview", href: "#preview" },
    { label: "Get Access", href: "#cta" },
  ];

  return (
    <footer className="home-section border-t border-slate-200">
      <SectionContainer className="py-5 sm:py-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 -ml-7 sm:-ml-12">
            <ScrollToTop href="#top" className="inline-flex items-center">
              <img
                src="/home/IkVerse logo.png"
                alt="ikVerse logo"
                className="home-footer__logo"
              />
            </ScrollToTop>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">ikVerse</div>
              <div className="text-xs text-slate-500">by Interiorkaro</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-x-6 sm:gap-y-3 text-sm text-slate-600 pl-3 sm:pl-0">
            {links.map((l) => (
              <ScrollToTop key={l.href} href={l.href} className="hover:text-slate-900">
                {l.label}
              </ScrollToTop>
            ))}
          </div>
        </div>

        <hr className="border-t border-slate-300 my-6" />

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between text-xs text-slate-500 pl-3 sm:pl-0">
          <p>{new Date().getFullYear()} Interiorkaro. All rights reserved.</p>
          <div className="flex gap-4">
            <a className="hover:text-slate-700" href="#">
              Privacy
            </a>
            <a className="hover:text-slate-700" href="#">
              Terms
            </a>
          </div>
        </div>
      </SectionContainer>
    </footer>
  );
}


