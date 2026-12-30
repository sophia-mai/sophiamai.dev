import Link from 'next/link';

export default function SiteHeader({ home = false }: { home?: boolean }) {
  const base = home ? '' : '/';
  return <header>
    <Link className="wordmark" href={`${base}#top`}>sophia mai <span>✳</span></Link>
    <nav aria-label="Main navigation">
      <Link href={`${base}#about`}>about</Link>
      <Link href={`${base}#made`}>things I’ve made</Link>
      <Link href={`${base}#photos`}>life in pictures</Link>
      <Link href="/dis-photo-drop">photography</Link>
      <Link href={`${base}#contact`}>contact</Link>
    </nav>
  </header>;
}
