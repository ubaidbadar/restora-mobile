import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// Resolve the app's existing TS aliases when exercising the same store outside Metro.
const root = new URL('../src/', import.meta.url);
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) return nextResolve(new URL(specifier.slice(2) + '.ts', root).href, context);
    if (context.parentURL?.startsWith(root.href) && /^\.\/[a-z_]+$/.test(specifier)) {
      return nextResolve(new URL(specifier + '.ts', context.parentURL).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { default: confirm } = await import('../src/utils/confirm.ts');
const { default: store } = await import('../src/store/confirm_store.ts');
const { default: auth } = await import('../src/store/auth_store.ts');
const options = { title: 'Remove?', confirmLabel: 'Remove', destructive: true };

let outcome;
const first = confirm(options).then(value => { outcome = value; return value; });
const request = store.getState().request;
assert.equal(await confirm(options), false, 'Reject additional prompts instead of queueing stale actions');
store.getState().decide(request, true);
store.getState().decide(request, false);
assert.equal(store.getState().decision, true, 'First tap wins');
await Promise.resolve();
assert.equal(outcome, undefined, 'No destructive action before the sheet is unmounted');
store.getState().complete(request);
assert.equal(await first, true);
assert.equal(store.getState().request, null);

const second = confirm(options);
const next = store.getState().request;
assert.notEqual(next.id, request.id, 'Consecutive confirmation panels mount fresh');
store.getState().decide(request, true);
assert.equal(store.getState().decision, undefined, 'An old dialog cannot decide a new one');
store.getState().decide(next, false);
store.getState().complete(next);
assert.equal(await second, false, 'Dismissal never confirms');

auth.getState().setMe({ user: { id: 'person' }, mode: 'web', workplace: { restaurant: { _id: 'first' }, branch: { _id: 'branch' } } });
const third = confirm(options);
const scoped = store.getState().request;
auth.getState().setMe({ user: { id: 'person' }, mode: 'web', workplace: { restaurant: { _id: 'second' }, branch: { _id: 'branch' } } });
store.getState().decide(scoped, true);
store.getState().complete(scoped);
assert.equal(await third, false, 'A workplace change cancels the prompt');

const fourth = confirm(options);
const accepted = store.getState().request;
store.getState().decide(accepted, true);
auth.getState().setMe(null);
store.getState().complete(accepted);
assert.equal(await fourth, false, 'Signing out during the closing animation cancels the action');
console.log('Confirmation lifecycle, dismissal, duplicate and scope checks passed');
