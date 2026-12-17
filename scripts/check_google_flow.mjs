import assert from 'node:assert/strict';
import googleNativeAvailable from '../src/utils/google_native_available.ts';

const web = 'web.apps.googleusercontent.com';
const ios = 'ios.apps.googleusercontent.com';
for (const platform of ['android', 'ios']) {
  assert.equal(googleNativeAvailable(platform, true, web, ios, ['google']), true);
  assert.equal(googleNativeAvailable(platform, false, web, ios, ['google']), false, 'Expo Go');
  assert.equal(googleNativeAvailable(platform, true, '', ios, ['google']), false, 'No native web client');
  assert.equal(googleNativeAvailable(platform, true, '  ', ios, ['google']), false);
  assert.equal(googleNativeAvailable(platform, true, web, ios, []), false, 'Server disabled Google');
  assert.equal(googleNativeAvailable(platform, true, web, ios, undefined), false, 'Provider list not loaded');
}
assert.equal(googleNativeAvailable('android', true, web, undefined, ['google']), true);
assert.equal(googleNativeAvailable('ios', true, web, undefined, ['google']), false);
assert.equal(googleNativeAvailable('web', true, web, ios, ['google']), false);
console.log('Native Google sign-in capability checks passed');
