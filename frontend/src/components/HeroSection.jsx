const linkedin = "https://www.linkedin.com/in/ashif-jahan-mba-ab18b111/";
// Set these to local public asset paths when approved client media is available.
const portrait = "/public/portrait_image.jpeg";
const video = "";

export const HeroSection = () => {
  return (
    <main className="hero" id="home">
      {video && (
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          src={video}
        />
      )}
      <div className="hero-grid" aria-hidden="true" />
      <header className="nav">
        <a className="brand" href="#home" aria-label="Ashif Jahan home">
          <span>
            AJ<span className="gold">.</span>
          </span>
          <small>ASHIF JAHAN</small>
        </a>
        <nav aria-label="Main navigation">
          <a href="#home" aria-current="page">
            Home
          </a>
          <a href={linkedin} target="_blank" rel="noreferrer">
            Connect <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>
      <section className="hero-inner" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> EXECUTIVE PROFILE
          </p>
          <h1 id="hero-title">
            Ashif
            <br />
            Jahan<span className="gold">.</span>
          </h1>
          <p className="designation">
            MBA <span /> Owner &amp; CEO, SkylineDB3
          </p>
          <p className="headline">
            Leadership with perspective.
            <br />
            Innovation with purpose.
          </p>
          <p className="intro">
            Exploring the intersection of business, technology and leadership —
            with a focus on creating meaningful, lasting impact.
          </p>
          <div className="actions">
            <a
              className="primary"
              href={linkedin}
              target="_blank"
              rel="noreferrer"
            >
              Connect on LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <a className="secondary" href="#profile">
              Discover more <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className="visual">
          <div className="visual-frame" aria-hidden="true">
            <span className="frame-label">AJ / EXECUTIVE PORTFOLIO</span>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="monogram">
              AJ<span>.</span>
            </div>
            <span className="frame-bottom">
              BUSINESS · TECHNOLOGY · LEADERSHIP
            </span>
          </div>
          {portrait && (
            <img className="portrait" src={portrait} alt="Ashif Jahan" />
          )}
          <div className="visual-caption">
            <span>01 / PERSONAL PROFILE</span>
            <span>SKYLINEDB3</span>
          </div>
        </div>
      </section>
      <footer className="hero-footer" id="profile">
        <span>ASHIF JAHAN, MBA</span>
        <span className="footer-line" />
        <span>
          LEADERSHIP <b>·</b> VISION <b>·</b> IMPACT
        </span>
      </footer>
    </main>
  );
};
