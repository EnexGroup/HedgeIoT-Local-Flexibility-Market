import { useAuthStore } from '~/store/auth';
import { useToastStore } from '~/store/toast';

export default defineNuxtRouteMiddleware((to) => {
  try {
    const authStore = useAuthStore();
    const toastStore = useToastStore();

    // Extract company ID from the route params
    const routeCompanyId = Number(to.params.cmp_id);

    // Validate route company ID
    if (isNaN(routeCompanyId) || routeCompanyId <= 0) {
      console.warn(
        '[results-access] Invalid company ID in route:',
        to.params.cmp_id
      );
      toastStore.set_toast({
        type: 'error',
        message: 'Invalid company ID in URL',
      });
      return navigateTo('/results');
    }

    // If user is admin, allow access to any company's results
    if (authStore.isAdmin) {
      return;
    }

    // If user is not admin, check if they're trying to access their own company's results
    const userCompanyId = authStore.user?.usr_company?.cmp_id;

    if (!userCompanyId) {
      // User doesn't have a company assigned
      toastStore.set_toast({
        type: 'error',
        message: 'You do not have the rights to visit this page',
      });
      return navigateTo('/results');
    }

    if (routeCompanyId !== userCompanyId) {
      // User is trying to access another company's results
      toastStore.set_toast({
        type: 'error',
        message: 'You do not have the rights to visit this page',
      });
      return navigateTo('/results');
    }

    // User is accessing their own company's results, allow access
    return;
  } catch (error) {
    console.error('[results-access] Middleware error:', error);
    return navigateTo('/results');
  }
});
