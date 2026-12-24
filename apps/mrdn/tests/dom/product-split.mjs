import { test } from 'node:test'
import { app } from './harness.mjs'
test('MRDN launcher keeps 12 native modules and has 6 routed suite cards', async () => {
  await app(`
    state.page='tools'; render();
    assert.equal(document.querySelectorAll('#appGrid .appTile').length,12);
    const links=[...document.querySelectorAll('.sphereSuiteCard')];
    assert.equal(links.length,6);
    assert(links.every(a=>a.href.startsWith('http://localhost:3001/')));
    const platformLinks=[...document.querySelectorAll('.sphereExternal')];
    assert.equal(platformLinks.length,2);
    assert.equal(platformLinks.find(a=>a.href.startsWith('http://localhost:3000/'))?.href,'http://localhost:3000/');
    assert(platformLinks.every(a=>a.target==='_blank' && a.rel.includes('noopener')));
    assert(links.every(a=>a.target==='_blank' && a.rel.includes('noopener')));
  `)
})
