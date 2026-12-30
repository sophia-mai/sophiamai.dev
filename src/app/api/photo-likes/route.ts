import photos from '@/data/dis-photos.json';

const headers = {'Cache-Control':'no-store'};
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function likes(photoId: string, visitorId: string, liked?: boolean) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return Response.json({error:'Likes unavailable'},{status:503,headers});
  const key = `sophiamai:photo-likes:${process.env.VERCEL_ENV || 'development'}:${photoId}`;
  const mutation = liked === undefined ? '' : `redis.call('${liked ? 'SADD' : 'SREM'}', KEYS[1], ARGV[1]); `;
  try {
    const response = await fetch(url, {
      method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},
      body:JSON.stringify(['EVAL',`${mutation}return {redis.call('SCARD', KEYS[1]), redis.call('SISMEMBER', KEYS[1], ARGV[1])}`,1,key,visitorId.toLowerCase()]),
      cache:'no-store',signal:AbortSignal.timeout(5000),
    });
    const data = await response.json();
    const result: unknown = data?.result;
    if (!response.ok || !Array.isArray(result) || result.length !== 2 || !Number.isSafeInteger(result[0]) || result[0] < 0 || (result[1] !== 0 && result[1] !== 1)) throw new Error('Invalid likes response');
    return Response.json({count:result[0],liked:result[1] === 1},{headers});
  } catch {return Response.json({error:'Likes unavailable'},{status:503,headers});}
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const photoId = query.get('photoId') || '';
  const visitorId = query.get('visitorId') || '';
  if (!photos.some(photo => photo.id === photoId) || (visitorId && !uuid.test(visitorId))) return Response.json({error:'Invalid photo or visitor'},{status:400,headers});
  return likes(photoId,visitorId);
}

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin || request.headers.get('sec-fetch-site') === 'cross-site') return Response.json({error:'Forbidden'},{status:403,headers});
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({error:'Expected JSON'},{status:415,headers});
  let data: unknown;
  try {data = await request.json();} catch {return Response.json({error:'Invalid request'},{status:400,headers});}
  if (typeof data !== 'object' || data === null || !('photoId' in data) || !('visitorId' in data) || !('liked' in data) || typeof data.photoId !== 'string' || !photos.some(photo => photo.id === data.photoId) || typeof data.visitorId !== 'string' || !uuid.test(data.visitorId) || typeof data.liked !== 'boolean') return Response.json({error:'Invalid request'},{status:400,headers});
  return likes(data.photoId,data.visitorId,data.liked);
}
