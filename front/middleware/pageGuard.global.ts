/* 
This pageGuard middleware function checks 
if there is an access token before allowing navigation to any page other than the home page.
If there is no access token but there is a refresh token, it logs a warning message and redirects to the home page. If there is no access token and no refresh token, it simply redirects to the home page. If there is an access token,
or if the target path is the home page, it does nothing and lets the navigation proceed.
*/
// Import the useAuthStore hook from the store
import { useAuthStore, useToastStore } from '~/store';

const noAuthRoutes = [
  '/',
  '/user-inactive',
  '/forgot-password',
  '/reset-password',
  '/register',
  '/signup',
];

// System routes that don't need authentication
const systemRoutes = ['/.well-known/', '/favicon.ico', '/_nuxt/', '/api/'];

// Define a Nuxt route middleware
export default defineNuxtRouteMiddleware((to, from) => {
  // Skip middleware for system routes (DevTools, favicon, etc.)
  if (systemRoutes.some((route) => to.path.startsWith(route))) {
    return;
  }

  console.log(
    `Trying to navigate: from ${from?.path || 'undefined'} => to ${to.path}`
  );
  const authStore = useAuthStore();
  const toastStore = useToastStore();

  if (noAuthRoutes.includes(to.path)) {
    console.log('No need for authentication. Proceed to navigate');
    return;
  }

  // Get the value of the 'accessToken' cookie
  const accessToken = useCookie('accessToken').value;
  // Get the value of the 'refreshToken' cookie
  const refreshToken = useCookie('refreshToken').value;
  console.log(`Access token: ${accessToken}`);

  if (!accessToken && to.path != '/') {
    console.log('No access token. Redirect to login page');
    toastStore.set_toast({
      type: 'error',
      message: 'Token expired.Please login again.',
    });
    return navigateTo('/');
  }

  if (accessToken && to.path == '/') {
    console.log('Access token found. Redirect to dashboard');

    return navigateTo('/dashboard');
  }

  if (accessToken) {
    console.log('Access token found. Proceed to navigate');
    if (
      (authStore.user?.usr_company?.cmp_status !== 'ACTIVE' ||
        !authStore?.user?.usr_active) &&
      to.path != '/user-inactive'
    ) {
      console.log('.... but User is inactive. Redirect to users-inactive page');
      return navigateTo('/user-inactive');
    }
    return;
  }
});
