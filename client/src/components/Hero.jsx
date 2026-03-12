export default function Hero() {
  const scrollToCollection = () => {
    const el = document.getElementById("varieties");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="hero">
      <div className="hero-bg" />
      <div className="hero-overlay" />
      <div className="hero-content">
        <h1 className="hero-title">
          The Art of <span className="accent">Fine Wine</span>
        </h1>
        <p className="hero-subtitle">
          Journey through the vineyards of the world and discover the perfect
          pour for every occasion.
        </p>
        <button onClick={scrollToCollection} className="btn-primary">
          Explore Collection
        </button>
      </div>
    </header>
  );
}
