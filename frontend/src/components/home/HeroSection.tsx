import { Link } from "react-router-dom";
import SectionContainer from "@/components/layout/SectionContainer";

export default function HeroSection() {
  return (
    <section className="home-hero">
      <div className="home-hero__logo">
        <img
          src="/home/IkVerse logo.png"
          alt="ikVerse logo"
          className="home-logo"
        />
      </div>
      <SectionContainer>
        <div className="home-hero__inner">
          <div className="home-hero__badge">
            <span className="home-hero__dot" />
            The Future of Interior Design
          </div>

          <h1 className="home-hero__title">
            Your Home. <span>Instantly Reimagined.</span>
          </h1>

          <p className="home-hero__sub">
            ikVerse transforms any floorplan into an intelligent 3D experience -- powered by AI,
            cost estimation, and Mixed Reality.
          </p>

          <div className="home-hero__actions">
            <Link to="/login" className="home-cta home-cta--primary">
              Get Early Beta Access
              <span className="home-cta__arrow">→</span>
            </Link>
            <Link to="/signup" className="home-cta home-cta--ghost">
              <span className="home-cta__icon">▶</span>
              See How it Works
            </Link>
          </div>
        </div>

        <div className="home-hero__visual">
          <div className="home-hero__visual-inner">
            <img
              src="/home/hero/hero-visual.jpg"
              alt="ikVerse intelligent 3D workspace"
              className="home-hero__image"
            />
          </div>
          <div className="home-hero__scroll">
            <span className="home-hero__scroll-dot" />
          </div>
        </div>
      </SectionContainer>
    </section>
  );
}


