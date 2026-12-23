import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

export default function BrandHeader({ primaryLink = 'menu' }) {
  const showHomeLink = primaryLink === 'home';
  return (
    <header className="cafe-header">
      <div className="cafe-topline"><span>{SITE_CONFIG.address.addressLocality}</span><span>Pickup &amp; local delivery</span></div>
      <div className="cafe-header-inner">
        <Link href="/" className="cafe-wordmark" aria-label={SITE_CONFIG.name}>
          <span>BREW &amp; BITE</span>
          <small>CAFÉ</small>
        </Link>
        <nav aria-label="Main navigation" className="cafe-nav">
          <Link href={showHomeLink ? '/' : '/menu'}>{showHomeLink ? 'Home' : 'Menu'}</Link>
          <Link href="/track">Track order</Link>
          <Link href="/cart" className="cafe-nav-cart">Cart</Link>
        </nav>
      </div>
    </header>
  );
}
