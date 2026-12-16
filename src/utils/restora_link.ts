/** Treat all external paths as untrusted, including restora:// links from other apps. */
export default function restoraLink(path: string) {
  try {
    if (path.length > 4096 || /[\\\r\n]/.test(path) || path.startsWith('//')) return '/';
    const url = new URL(path, 'https://app.restora.live');
    if (url.username || url.password || url.port) return '/';
    const custom = url.protocol === 'restora:';
    if (!custom && url.origin !== 'https://app.restora.live') return '/';
    const host = custom && url.hostname && url.hostname !== 'app.restora.live' ? '/' + url.hostname : '';
    const route = (host + url.pathname).replace(/\/+$/, '') || '/';
    const email = url.searchParams.get('email') || '';
    const address = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254 ? '?email=' + encodeURIComponent(email) : '';
    if (route === '/login' || route === '/sign_in') return '/sign_in';
    if (route === '/signup' || route === '/sign_up') return '/sign_up';
    if (route === '/verify-email' || route === '/check_email') return address ? '/check_email' + address : '/sign_in';
    if (route === '/reset-password' || route === '/forgot_password') {
      const token = url.searchParams.get('token');
      if (url.searchParams.has('error') || (token !== null && !/^[a-zA-Z0-9._~-]{1,1024}$/.test(token))) return '/forgot_password?error=invalid';
      return '/forgot_password' + (token ? '?token=' + encodeURIComponent(token) : address);
    }
    if (/^\/invite\/[a-zA-Z0-9_-]{8,256}$/.test(route)) return '/invitation?token=' + route.slice(8);
    if (/^\/customers\/[a-fA-F0-9]{24}$/.test(route)) return '/open?target=customer&id=' + route.slice(11);
    if (route === '/orders/new' || route === '/order/new') {
      const params = new URLSearchParams({ target: 'new' });
      for (const key of ['table', 'customer']) {
        const id = url.searchParams.get(key);
        if (id && /^[a-fA-F0-9]{24}$/.test(id)) params.set(key, id);
      }
      return '/open?' + params.toString();
    }
    if (route === '/settings/customer-receipt' || route === '/settings/kitchen-receipt') return '/open?target=' + route.slice(10);
    const page = route.slice(1).replace(/^(more|settings)\//, '');
    if (['orders', 'customers', 'tables', 'menu', 'reservations', 'today', 'staff', 'printers', 'more'].includes(page)) return '/open?target=' + page;
    return '/';
  } catch {
    return '/';
  }
}
