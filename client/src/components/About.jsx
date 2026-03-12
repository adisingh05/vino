export default function About() {
  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">About Vino</h2>
          <p className="section-desc">
            We curate the finest wines, spirits, and beers from around the
            globe. Whether you're a seasoned connoisseur or just beginning your
            journey, Vino is your trusted companion in discovering exceptional
            drinks.
          </p>
        </div>
        <div className="about-features">
          <div className="about-card">
            <div className="about-icon">&#127863;</div>
            <h3>Premium Selection</h3>
            <p>
              Hand-picked bottles from world-renowned producers and hidden gems.
            </p>
          </div>
          <div className="about-card">
            <div className="about-icon">&#128666;</div>
            <h3>Fast Delivery</h3>
            <p>Secure packaging and swift delivery right to your doorstep.</p>
          </div>
          <div className="about-card">
            <div className="about-icon">&#128274;</div>
            <h3>Age Verified</h3>
            <p>Responsible sales with mandatory ID verification at checkout.</p>
          </div>
          <div className="about-card">
            <div className="about-icon">&#128200;</div>
            <h3>Inventory Managed</h3>
            <p>
              Real-time stock tracking ensures your favorites are always
              available.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
