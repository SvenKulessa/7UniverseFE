import assert from 'node:assert/strict';
import { GameApiAdapter } from '../src/adapters/GameApiAdapter';
assert.doesNotThrow(() => new GameApiAdapter('/'));
for (const value of ['//evil.invalid', 'https://evil.invalid', '/\\evil.invalid', 'http://localhost.evil.invalid', '/?x=1', '/a/..//evil.invalid']) {
  assert.throws(() => new GameApiAdapter(value), value);
}
console.log('origin guard PASS');
