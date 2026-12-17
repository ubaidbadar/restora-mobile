import assert from 'node:assert/strict';
import restoraLink from '../src/utils/restora_link.ts';
import { readFileSync } from 'node:fs';
const filters = JSON.parse(readFileSync(new URL('../app.json', import.meta.url))).expo.android.intentFilters;
const paths = filters.filter(filter => filter.autoVerify).flatMap(filter => filter.data)
  .filter(route => route.scheme === 'https' && route.host === 'app.restora.live');
const claims = path => paths.some(route => route.path === path ||
  (route.pathPrefix && path.startsWith(route.pathPrefix)) ||
  (route.pathPattern && new RegExp('^' + route.pathPattern + '$').test(path)));
const id = 'abcdef123456789012345678';
for (const path of ['/settings/invoices', '/settings/kitchen', '/settings/customer-receipt', '/settings/kitchen-receipt']) {
  assert.equal(claims(path), false, path + ' belongs to the web app');
  assert.equal(restoraLink(path), '/');
}
assert.equal(claims('/settings/printers'), true);
const checks = [
  ['https://app.restora.live/', '/open?target=today'],
  ['restora:///', '/'],
  ['/', '/'],
  ['https://app.restora.live/?from=2026-12-01&to=2026-12-12&scope=all', '/open?target=today&from=2026-12-01&to=2026-12-12&scope=all'],
  ['/orders?from=2026-11-01&to=2026-11-30', '/open?target=orders&from=2026-11-01&to=2026-11-30'],
  ['/orders?from=2026-02-30&to=2026-03-01', '/open?target=orders'],
  ['/orders?from=2026-12-01&to=2026-11-01', '/open?target=orders'],
  ['/orders/' + id + '/edit', '/open?target=edit&id=' + id],
  ['/orders/nope/edit', '/'],
  ['/customers/import', '/'],
  ['/settings/printers', '/open?target=printers'],
  ['https://app.restora.live/login', '/sign_in'],
  ['restora://signup', '/sign_up'],
  ['https://app.restora.live/reset-password?token=sample_12', '/forgot_password?token=sample_12'],
  ['/reset-password?error=expired&token=sample', '/forgot_password?error=invalid'],
  ['/verify-email?email=user%2Bpos%40example.org', '/check_email?email=user%2Bpos%40example.org'],
  ['/invite/abc123456', '/invitation?token=abc123456'],
  ['/orders/new?customer=' + id, '/open?target=new&customer=' + id],
  ['restora:///orders', '/open?target=orders'],
  ['/customers/' + id, '/open?target=customer&id=' + id],
  ['/orders/new?table=bad&next=https://example.org', '/open?target=new'],
  ['https://app.restora.live.example.org/orders', '/'],
  ['https://app.restora.live@evil.example/orders', '/'],
  ['//evil.example/login', '/'],
  ['/invite/%2Fother', '/'],
  ['javascript:alert(1)', '/'],
  ['/t/tablecode', '/'],
];
for (const [input, expected] of checks) assert.equal(restoraLink(input), expected, input);
console.log(checks.length + ' mobile link checks passed');
