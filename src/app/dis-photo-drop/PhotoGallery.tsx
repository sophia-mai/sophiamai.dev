'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import photos from '@/data/dis-photos.json';
import styles from './gallery.module.css';

export default function PhotoGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];
  function open(index: number, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(index);
    dialog.current?.showModal();
  }
  function move(direction: number) {
    setSelected(index => (index + direction + photos.length) % photos.length);
  }
  return <>
    <div className={styles.grid}>{photos.map((item, index) => <button key={item.id} className={styles.tile} onClick={event => open(index, event.currentTarget)} aria-label={`View photograph ${index + 1}: ${item.alt}`}>
      <Image src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="(max-width: 640px) 100vw, (max-width: 1400px) 50vw, 700px" priority={index < 2} />
      <span className={styles.overlay}><span>{String(index + 1).padStart(2, '0')} / {photos.length}</span><span>View photograph ↗</span></span>
    </button>)}</div>
    <dialog ref={dialog} className={styles.viewer} aria-label="Photograph viewer" onClose={() => trigger.current?.focus({ preventScroll: true })} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    }}>
      <div className={styles.viewerBar}><span>Sophia Mai <span className={styles.viewerSubtitle}>/ Photo drop</span></span><div><button onClick={() => move(-1)} aria-label="Previous photograph">←</button><span aria-live="polite">{selected + 1} / {photos.length}</span><button onClick={() => move(1)} aria-label="Next photograph">→</button><button autoFocus onClick={() => dialog.current?.close()} aria-label="Close photograph viewer">✕</button></div></div>
      <div className={styles.viewerImage}><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="100vw" /></div>
      <div className={styles.viewerCaption}><p>{photo.alt}</p><a href={photo.src} download={`${photo.id}.jpg`}>Download photograph ↓</a></div>
    </dialog>
  </>;
}
