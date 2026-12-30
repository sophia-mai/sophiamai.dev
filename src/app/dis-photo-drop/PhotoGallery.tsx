'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import photos from '@/data/dis-photos.json';
import styles from './gallery.module.css';

export default function PhotoGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState(0);
  const [direction, setDirection] = useState(0);
  const [likedPhotos, setLikedPhotos] = useState<string[]>([]);
  const [canSaveLikes, setCanSaveLikes] = useState(true);
  const photo = photos[selected];
  const liked = likedPhotos.includes(photo.id);
  function open(index: number, button: HTMLButtonElement) {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('photo-drop-likes') || '[]');
      if (Array.isArray(saved)) setLikedPhotos(saved.filter((id): id is string => typeof id === 'string' && photos.some(item => item.id === id)));
    } catch {setCanSaveLikes(false);}
    trigger.current = button;
    setDirection(0);
    setSelected(index);
    dialog.current?.showModal();
  }
  function move(direction: number) {
    setDirection(direction);
    setSelected(index => (index + direction + photos.length) % photos.length);
  }
  function toggleLike() {
    const next = liked ? likedPhotos.filter(id => id !== photo.id) : [...likedPhotos, photo.id];
    setLikedPhotos(next);
    try {localStorage.setItem('photo-drop-likes', JSON.stringify(next));}
    catch {setCanSaveLikes(false);}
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
      <div className={styles.viewerBar}><span>Sophia Mai <span className={styles.viewerSubtitle}>/ Photo drop</span></span><div className={styles.viewerActions}><button className={styles.likeButton} onClick={toggleLike} aria-pressed={liked} aria-label={liked ? 'Unlike photograph' : 'Like photograph'} title={canSaveLikes ? 'Save a favorite in this browser' : 'Favorites are saved for this visit only'}><svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg></button><a href={photo.src} download={`${photo.id}.jpg`} aria-label="Download photograph" title="Download photograph"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg></a><button autoFocus onClick={() => dialog.current?.close()} aria-label="Close photograph viewer">✕</button></div></div>
      <div key={photo.id} className={styles.viewerImage} data-direction={direction}><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="100vw" /></div>
      <div className={styles.viewerCaption}><nav className={styles.viewerNavigation} aria-label="Photo navigation"><button onClick={() => move(-1)} aria-label="Previous photograph">←</button><span aria-live="polite">{selected + 1} / {photos.length}</span><button onClick={() => move(1)} aria-label="Next photograph">→</button></nav></div>
    </dialog>
  </>;
}
