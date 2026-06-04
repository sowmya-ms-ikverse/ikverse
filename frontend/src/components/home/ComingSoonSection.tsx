import SectionContainer from "@/components/layout/SectionContainer";

export default function ComingSoonSection() {
  return (
    <section className="home-coming">
      <SectionContainer>
        <div className="home-coming__heading">
          <h2>
            Something New Is Coming <span>to Interiors.</span>
          </h2>
          <div className="home-coming__underline" />
        </div>

        <div className="home-coming__list">
          {[
            "AI that understands your floorplan",
            "A 3D workspace that responds instantly",
            "Real-time pricing without guesswork",
            "A design ecosystem uniting homeowners, designers, and factories",
            "A powerful Mixed Reality layer",
          ].map((item) => (
            <div key={item} className="home-coming__item">
              <span className="home-coming__bullet" />
              <p>{item}</p>
            </div>
          ))}
        </div>

        <div className="home-coming__footer">
          <p>Zero friction. Zero chaos. Only clarity.</p>
        </div>

        <div className="home-hero__scroll">
          <span className="home-hero__scroll-dot" />
        </div>
      </SectionContainer>
    </section>
  );
}


