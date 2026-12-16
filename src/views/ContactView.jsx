import { useEffect, useRef, useState } from "react";
import { CONTACT_TOPICS, PROFILE, RESUME_URL } from "../data/data";

export default function ContactView() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <article className="page contact">
      <header className="page__head page__head--contact">
        <p className="mono page__kicker">Contact — open to work</p>
        <h1 className="page__display page__display--contact">
          <span>Say</span>
          <span className="page__display-em">hello.</span>
        </h1>
        <p className="page__lede">
          I am looking for a full-time AI/ML role from 2026 — retrieval, evaluation, agentic systems, or
          inference infrastructure. If you are working on something hard to measure, that is the
          interesting part.
        </p>
        <div className="contact__email-block">
          <a className="contact__email" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
          <button type="button" className="contact__copy mono" onClick={copy}>
            {copied ? "Copied ✓" : "Copy address"}
          </button>
        </div>
      </header>

      <section className="sec">
        <div className="sec__label mono">01 — What to write about</div>
        <div className="sec__body">
          <div className="topics">
            {CONTACT_TOPICS.map((topic) => (
              <a
                key={topic.label}
                className="topic"
                href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(topic.subject)}`}
              >
                <span className="topic__label">{topic.label}</span>
                <span className="topic__note">{topic.note}</span>
                <span className="topic__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec__label mono">02 — Details</div>
        <div className="sec__body">
          <div className="contact__details">
            <div>
              <p className="mono contact__detail-k">Location</p>
              <p>{PROFILE.location}</p>
            </div>
            <div>
              <p className="mono contact__detail-k">Phone</p>
              <a href={`tel:${PROFILE.phone.replace(/\s/g, "")}`}>{PROFILE.phone}</a>
            </div>
            <div>
              <p className="mono contact__detail-k">Résumé</p>
              <a href={RESUME_URL} target="_blank" rel="noreferrer">
                One-page PDF ↗
              </a>
            </div>
            <div>
              <p className="mono contact__detail-k">Availability</p>
              <p>{PROFILE.availability}</p>
            </div>
          </div>

          <ul className="contact__socials">
            {PROFILE.socials
              .filter((social) => social.label !== "Email")
              .map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    <span className="mono">{social.label}</span>
                    <span>{social.handle}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <footer className="contact__foot mono">
        <span>© 2026 Priyansh Arora</span>
        <span>Made with React, Three.js and GSAP — no templates</span>
      </footer>
    </article>
  );
}
