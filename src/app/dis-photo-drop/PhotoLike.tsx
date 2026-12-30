'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import styles from './gallery.module.css';

export default function PhotoLike({photoId}: {photoId: string}) {
  const [status,setStatus] = useState<{count:number;liked:boolean;canLike:boolean}|null>(null);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState('');
  const visitor = useRef('');
  const version = useRef(0);
  const busy = useRef(false);
  const active = useRef(false);

  const request = useCallback(async (liked?: boolean) => {
    const current = ++version.current;
    const query = new URLSearchParams({photoId,visitorId:visitor.current});
    const response = await fetch(`/api/photo-likes${liked === undefined ? `?${query}` : ''}`, {
      method:liked === undefined ? 'GET' : 'POST',cache:'no-store',signal:AbortSignal.timeout(8000),
      ...(liked !== undefined && {headers:{'Content-Type':'application/json'},body:JSON.stringify({photoId,visitorId:visitor.current,liked})}),
    });
    const data: unknown = await response.json();
    if (!response.ok || typeof data !== 'object' || data === null || !('count' in data) || !('liked' in data) || typeof data.count !== 'number' || !Number.isSafeInteger(data.count) || data.count < 0 || typeof data.liked !== 'boolean') throw new Error('Likes unavailable');
    if (active.current && current === version.current) {setStatus({count:data.count,liked:data.liked,canLike:!!visitor.current});setError('');}
  },[photoId]);

  useEffect(() => {
    active.current = true;
    try {
      let id = localStorage.getItem('scrapbook-visitor');
      if (!id || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {id = crypto.randomUUID();localStorage.setItem('scrapbook-visitor',id);}
      visitor.current = id;
    } catch {visitor.current = '';}
    function refresh() {if (!busy.current) void request().catch(() => {if (active.current) setError('Likes temporarily unavailable.');});}
    refresh();
    const timer = setInterval(() => {if (document.visibilityState === 'visible') refresh();},30000);
    return () => {active.current = false;clearInterval(timer);};
  },[request]);

  async function toggle() {
    if (!status || !visitor.current || busy.current) return;
    busy.current = true;setPending(true);
    try {await request(!status.liked);} catch {if (active.current) setError('Couldn’t save your like. Please try again.');}
    finally {busy.current = false;if (active.current) setPending(false);}
  }
  const label = status?.liked ? 'Unlike photograph' : 'Like photograph';
  return <div className={styles.likeControl}><button className={styles.likeButton} onClick={toggle} disabled={!status || pending || !status.canLike} aria-pressed={status?.liked || false} aria-label={`${label}${status ? `, ${status.count} likes` : ''}`} title={status && !status.canLike ? 'Allow browser storage to like photos' : label}><svg width="18" height="18" viewBox="0 0 24 24" fill={status?.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg></button><span className={styles.likeCount} aria-live="polite" aria-label={status ? `${status.count} likes` : 'Like count unavailable'}>{status?.count ?? '—'}</span><span className={styles.likeMessage} role="status">{error}</span></div>;
}
