import { FooterArt } from "./FooterArt";
import { OmnidIcon } from "./OmnidIcon";
import s from "./footer.module.css";

export const Footer = () => (
  <footer className={s.footer}>
    <FooterArt />
    <div className={s.body}>
      <div className={s.main}>
        <div className={s.brand}>
          <OmnidIcon className={s.icon} />
          <span className={s.name}>Omnid</span>
        </div>
        <nav className={s.links} aria-label="Footer">
          <a href="https://omnid.io">Home</a>
          <a href="https://omnid.io/feedback">Feedback</a>
          <a href="https://omnid.io/privacy-policy">Privacy</a>
          <a href="https://omnid.io/terms-of-service">Terms</a>
        </nav>
      </div>
      <div className={s.base}>
        <span>© 0{new Date().getFullYear()} CUPOC, INC</span>
        <span className={s.hint}>
          Press <kbd>T</kbd> to invert
        </span>
      </div>
    </div>
  </footer>
);
