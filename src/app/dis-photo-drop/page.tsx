import type { Metadata } from 'next';
import PhotoGallery from './PhotoGallery';
import styles from './gallery.module.css';

export const metadata: Metadata = {
  title: 'Sophia Mai — A week in my life',
  description: 'A photo drop by Sophia Mai for the DIS Student Media Team.',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false, noimageindex: true } },
};

export default function PhotoDropPage() {
  return <main className={styles.page}>
    <div className={styles.masthead}><span>SOPHIA MAI</span><span>PHOTOGRAPHY / DIS STUDENT MEDIA TEAM</span></div>
    <div className={styles.intro}><p className={styles.eyebrow}>A PHOTO DROP · 10 FRAMES</p><h1>A week in my life<span>.</span></h1><p>People, places, and the little moments in between.</p><div className={styles.byline}><span>Photographs by Sophia Mai</span><span>Click a photograph to take a closer look ↗</span></div></div>
    <PhotoGallery />
    <div className={styles.footer}><span>Sophia Mai</span><span>Thank you for looking.</span><a href="#">Back to top ↑</a></div>
  </main>;
}
