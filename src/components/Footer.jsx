import { PROFILE } from "../data/data";

export default function Footer({ navigate }) {
  return (
    <footer className="footer">
      <div className="footer__row">
        <p className="mono">© 2026 Priyansh Arora</p>
        <p className="mono footer__note">AI / ML · New Delhi, India</p>
      </div>
      <div className="footer__row">
        <nav className="footer__links" aria-label="Elsewhere">
          <a href={PROFILE.socials[0].href} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={PROFILE.socials[1].href} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={PROFILE.socials[2].href} target="_blank" rel="noreferrer">
            LeetCode
          </a>
          <a href={`mailto:${PROFILE.email}`}>Email</a>
        </nav>
        <p className="mono footer__note">
          <button type="button" onClick={() => navigate("/work")}>
            Thirteen projects, measured
          </button>{" "}
          — 2026
        </p>
      </div>
    </footer>
  );
}
