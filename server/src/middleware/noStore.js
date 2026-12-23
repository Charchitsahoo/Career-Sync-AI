// Keeps private data out of browser and proxy caches.
export default function noStore(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}
