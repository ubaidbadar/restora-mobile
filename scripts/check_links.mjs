import assert from 'node:assert/strict';
import restoraLink from '../src/utils/restora_link.ts';
const id = 'abcdef123456789012345678';
const checks = [
  ['/settings/customer-receipt', '/open?target=customer-receipt'],
  ['/settings/kitchen-receipt', '/open?target=kitchen-receipt'],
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
