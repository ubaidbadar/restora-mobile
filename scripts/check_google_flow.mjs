import assert from 'node:assert/strict';
import googleFlow from '../src/utils/google_flow.ts';

for (const platform of ['android', 'ios']) {
  assert.equal(googleFlow(platform, false, false), null);
  assert.equal(googleFlow(platform, true, false), 'native');
  assert.equal(googleFlow(platform, false, true), 'browser');
}
assert.equal(googleFlow('android', true, true), 'browser');
assert.equal(googleFlow('ios', true, true), 'native');
console.log('Google sign-in selection checks passed');
