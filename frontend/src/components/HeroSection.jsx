import { linkedin, Navbar } from "./Navbar";

// Set these to local public asset paths when approved client media is available.
const portrait = "/portrait_image.jpeg";
const video = "";

export const HeroSection = () => {
  return (
    <section className="hero" id="home">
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
      <Navbar />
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
            <a className="secondary" href="#projects">
              Discover more <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div className="visual">
          <div className="visual-frame">
            {portrait ? (
              <img className="portrait" src={portrait} alt="Ashif Jahan" />
            ) : (
              <div className="monogram" aria-hidden="true">
                AJ<span>.</span>
              </div>
            )}
          </div>

          <div className="visual-caption"></div>
        </div>
      </section>
      <footer className="hero-footer" id="profile">
        <span>ASHIF JAHAN, MBA</span>
        <span className="footer-line" />
        <span>
          LEADERSHIP <b>·</b> VISION <b>·</b> IMPACT
        </span>
      </footer>
    </section>
  );
};
