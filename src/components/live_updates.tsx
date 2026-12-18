import { useEffect } from 'react';
import { AppState } from 'react-native';
import type Me from '@shared/me';
import { router } from 'expo-router';
import api from '@/config/api';
import ORDER_TYPE_LABELS from '@/constants/order_type_labels';
import useAuthStore from '@/store/auth_store';
import getCache from '@/store/get_cache';
import useOrderAlertStore from '@/store/order_alert_store';
import type FloorTable from '@/types/floor_table';
import type Order from '@/types/order';
import type ToastAction from '@/types/toast_action';
import dayKey from '@/utils/day_key';
import listenOrders from '@/utils/listen_orders';
import ownOrders from '@/utils/own_orders';
import playChime from '@/utils/play_chime';
import toast from '@/utils/toast';
import upsertById from '@/utils/upsert_by_id';
import reconcileRemovedOrders from '@/utils/reconcile_removed_orders';

/** Still going on at its table: not cancelled, and not both done and paid. */
const isOpen = (order: Order) => order.status !== 'cancelled' && !(order.status === 'completed' && order.paymentStatus === 'paid');

/**
 * The server's live stream, open on every tab: orders placed or changed on any device, and guests' calls from the
 * table QR page. Each event updates the saved answers of `/orders` and `/tables/floor`, so the board and the Tables tab
 * change on their own. A new order buzzes, chimes, shows a toast and is highlighted on the board (not on a POS
 * terminal, nor on the phone that took it); so does a guest's call.
 */
export default function LiveUpdates() {
  useEffect(() => {
    const ordersKey = getCache.keyOf('/orders');
    const floorKey = getCache.keyOf('/tables/floor');

    // Buzzes, chimes (unless this phone is muted) and shows the toast.
    const announce = (message: string, open: ToastAction) => {
      if (!useOrderAlertStore.getState().muted) playChime();
      toast.warning(message, open);
    };

    const connect = () => listenOrders(
      (order, created) => {
        // Only today's orders belong on the board; a change to an older one (e.g. paid from a customer's page) does not.
        if (order.removedAt) { reconcileRemovedOrders([order._id], ordersKey); return; }
        if (order.dayKey !== dayKey()) return;
        const before = (getCache.get(ordersKey) as Order[] | undefined)?.find((item) => item._id === order._id);
        if (before?.updatedAt && order.updatedAt && before.updatedAt > order.updatedAt) return;
        getCache.update<Order[]>(ordersKey, (list) => (list ? upsertById(list, order) : list));
        if (order.tableId) {
          const row = { _id: order._id, dailyToken: Number(order.dailyToken), total: order.total, status: order.status, paymentStatus: order.paymentStatus, createdAt: order.createdAt };
          getCache.update<FloorTable[]>(floorKey, (tables) =>
            tables?.map((table) => (table._id !== order.tableId ? table : { ...table, orders: isOpen(order) ? upsertById(table.orders, row) : table.orders.filter((item) => item._id !== order._id) }))
          );
        }
        // Moved on by anyone, on any device: it is not new any more.
        if (!created) {
          if (before && before.status !== order.status) useOrderAlertStore.getState().seen(order._id);
          return;
        }
        // A shared POS terminal stays quiet, and so does the phone that took the order.
        if (before || useAuthStore.getState().me?.mode === 'pos' || (order.clientId && ownOrders.has(order.clientId))) return;
        useOrderAlertStore.getState().add(order._id);
        const where = order.tableName ? `Table ${order.tableName}` : ORDER_TYPE_LABELS[order.type];
        const status = order.status === 'pending' ? 'new' : order.status;
        announce(order.status === 'pending' ? `${where} sent order #${order.dailyToken}` : `New order #${order.dailyToken} · ${where}`, { label: 'Open', onClick: () => router.navigate(`/?status=${status}`) });
      },
      (call, created) => {
        const request = { _id: call._id, type: call.type, createdAt: call.createdAt };
        getCache.update<FloorTable[]>(floorKey, (tables) =>
          tables?.map((table) => ({ ...table, requests: call.resolved ? table.requests.filter((item) => item._id !== call._id) : table._id === call.tableId ? upsertById(table.requests, request) : table.requests }))
        );
        if (created) announce(`Table ${call.tableName ?? ''} ${call.type === 'bill' ? 'asks for the bill' : 'calls a waiter'}`, { label: 'Tables', onClick: () => router.navigate('/tables') });
      },
      // After a break in the stream, load again what came in between: once today's board is here, only the orders
      // changed since its latest change (10 s before, for writes saved late).
      () => reload(true)
    );

    let active = true;
    let reading = false;
    const reload = (reopened = false) => {
        if (!active || reading || AppState.currentState !== 'active') return;
        reading = true;
        const board = getCache.get(ordersKey) as Order[] | undefined;
        const latest = board?.every((order) => order.dayKey === dayKey()) ? board.reduce((max, order) => (order.updatedAt && order.updatedAt > max ? order.updatedAt : max), '') : '';
        if (latest) {
          const since = new Date(Date.parse(latest) - 10_000).toISOString();
          void api.get<Order[]>('/orders', { params: { since, includeRemoved: 'true' } }).then((res) => {
          if (!active) return;
          const removed = res.data.filter(order => order.removedAt).map(order => order._id);
          if (removed.length) reconcileRemovedOrders(removed, ordersKey);
          getCache.update<Order[]>(ordersKey, list => res.data.filter(order => !order.removedAt).reduce((current, order) => {
            const existing = current.find(item => item._id === order._id);
            return existing?.updatedAt && order.updatedAt && existing.updatedAt > order.updatedAt ? current : upsertById(current, order);
          }, list ?? []));
        }, () => {}).finally(() => { reading = false; });
        } else {
          void api.get('/orders').then((res) => { if (active) getCache.set(ordersKey, res.data); }, () => {}).finally(() => { reading = false; });
        }
        if (getCache.get(floorKey)) api.get('/tables/floor').then((res) => { if (active) getCache.set(floorKey, res.data); }, () => {});
        if (reopened) void api.get<Me>('/me').then(({ data }) => {
          if (active && data.workplace && getCache.keyOf('/orders') === ordersKey)
            useAuthStore.getState().setWorkplace({ settings: data.workplace.settings, permissions: data.workplace.permissions });
        }, () => {});
    };
    let stop = connect();
    // Reopen on foreground: Android can freeze an apparently connected stream in the background.
    const subscription = AppState.addEventListener('change', state => {
      stop();
      if (state === 'active') { stop = connect(); reload(true); }
    });
    const recovery = setInterval(() => reload(), 15_000);
    return () => {
      active = false;
      stop();
      subscription.remove();
      clearInterval(recovery);
    };
  }, []);

  return null;
}
