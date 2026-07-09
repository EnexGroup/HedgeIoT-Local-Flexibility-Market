import { joinURL } from 'ufo';
import { toRaw } from 'vue';

export default defineEventHandler((event) => {
  const proxyUrl = useRuntimeConfig().public.apiBaseUrl;

  // check and replace the path
  const path = event.path.replace(/^\/api\//, '');
  console.log('Proxying request to:', path);
  const target = joinURL(proxyUrl, path);
  console.log('Target URL:', target);
  const proxyReq = proxyRequest(event, target);
  return proxyReq.then((data) => toRaw(data));
});
