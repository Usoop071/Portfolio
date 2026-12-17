import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <a href="#top" className="site-footer__brand" aria-label="Usoop — back to top">
          <Logo compact />
        </a>
        <p className="site-footer__copy">
          © {new Date().getFullYear()} UTSAB SHAH <span aria-hidden="true">·</span> USOOP
        </p>
        <p className="site-footer__built">BUILT WITH REACT · VITE · GSAP</p>
        <p className="site-footer__loc">
          <span className="status-dot status-dot--green" aria-hidden="true" />
          KATHMANDU, NEPAL · UTC+5:45
        </p>
        <a href="#top" className="site-footer__top">
          BACK TO TOP <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
