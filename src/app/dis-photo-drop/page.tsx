import type { Metadata } from 'next';
import PhotoGallery from './PhotoGallery';
import styles from './gallery.module.css';
import SiteHeader from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Sophia Mai — A week in my life',
  description: 'A photo drop by Sophia Mai for the DIS Student Media Team.',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false, noimageindex: true } },
};

export default function PhotoDropPage() {
  return <><SiteHeader /><main className={styles.page}>
    <div className={styles.intro}><h1>A week in my life</h1></div>
    <PhotoGallery />
    <div className={styles.footer}><span>Sophia Mai</span><span>Thank you for looking.</span><a href="#">Back to top ↑</a></div>
  </main></>;
}
