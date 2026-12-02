// Frontend-only app: render everything on the client (SPA mode).
// The static adapter emits a `200.html` fallback that boots the router.
export const ssr = false;
export const prerender = false;
export const trailingSlash = 'never';
