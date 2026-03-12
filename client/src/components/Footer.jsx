export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo">Vino.</span>
            <p>Crafted for wine lovers since 2024.</p>
          </div>
          <div className="footer-links">
            <a href="#varieties">Collection</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-legal">
            <p>Must be 21+ to purchase. Please drink responsibly.</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Vino. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
