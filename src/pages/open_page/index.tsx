import { useEffect } from 'react';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import can from '@shared/can';
import type Permission from '@shared/permission';
import useAuthStore from '@/store/auth_store';
import toast from '@/utils/toast';

const destinations: Record<string, [Href, Permission?]> = {
  orders: ['/', 'orders:view'],
  customers: ['/customers', 'customers:view'],
  tables: ['/tables', 'tables:view'],
  today: ['/today', 'reports:view'],
  menu: ['/more/menu', 'menu:view'],
  staff: ['/more/staff', 'staff:view'],
  reservations: ['/more/reservations', 'reservations:view'],
  printers: ['/more/printers', 'devices:manage'],
  'customer-receipt': [{ pathname: '/more', params: { receipt: 'customer' } }, 'settings:manage'],
  'kitchen-receipt': [{ pathname: '/more', params: { receipt: 'kitchen' } }, 'settings:manage'],
  more: ['/more'],
};

/** Protected web destinations resume once, after sign-in and workplace selection. */
export default function OpenPage() {
  const { target, id, customer, table } = useLocalSearchParams<{ target: string; id?: string; customer?: string; table?: string }>();
  useEffect(() => {
    const { me } = useAuthStore.getState();
    const workplace = me?.workplace;
    const params: Record<string, string> = {};
    if (table && /^[a-f0-9]{24}$/i.test(table)) params.table = table;
    if (customer && /^[a-f0-9]{24}$/i.test(customer)) params.customer = customer;
    let destination = Object.hasOwn(destinations, target) ? destinations[target] : undefined;
    if (target === 'new') destination = [{ pathname: '/order/new', params }, 'orders:create'];
    if (target === 'customer' && id && /^[a-f0-9]{24}$/i.test(id)) destination = [{ pathname: '/customers/[id]', params: { id } }, 'customers:view'];
    if (!destination) return void router.replace('/');
    if (!me || !workplace || (workplace.isPrimaryOwner && !workplace.settings.taxSet)) {
      useAuthStore.setState({ pendingLink: { path: '/open', params: { target, ...params, ...(id ? { id } : {}) }, expires: Date.now() + 600000 } });
      router.replace(me ? '/' : '/sign_in');
      return;
    }
    const [href, permission] = destination;
    if (permission && !can(workplace, permission)) {
      toast.error('Your role does not have access to this page.');
      router.replace('/more');
      return;
    }
    router.replace(href);
  }, [target, id, customer, table]);
  return null;
}
