import { useEffect, useState } from "react";
import { api } from "../api";
import { linkedin, Navbar } from "./Navbar";

// Built-in portrait, shown until one is set in Admin → Homepage (or if the request fails)
export const defaultPortrait = "/portrait_image.jpeg";
// Optional background video: a local public asset path, once approved media is available
const video = "";

export const HeroSection = () => {
  const [portrait, setPortrait] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api("/api/site", { signal: controller.signal })
      .then((site) => setPortrait(site.heroImage || defaultPortrait))
      .catch((err) => {
        if (err.name !== "AbortError") setPortrait(defaultPortrait);
      });
    return () => controller.abort();
  }, []);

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
      <Navbar />
      <section className="hero-inner" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">EXECUTIVE PROFILE</p>
          <h1 id="hero-title">
            Ashif
            <br />
            <span className="gold-text">Jahan</span>
          </h1>
          <p className="designation">
            MBA <span aria-hidden="true" /> Owner &amp; CEO, SkylineDB3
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
            <a className="secondary" href="#about">
              Discover more <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div className="visual">
          <div className="visual-frame">
            {portrait && <img className="portrait" src={portrait} alt="Ashif Jahan" />}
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
