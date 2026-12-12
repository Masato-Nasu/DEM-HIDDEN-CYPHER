import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
test('recovered links restricted and signature status not confused with identity',()=>{
 new vm.Script(app);
 const ctx={URL};vm.createContext(ctx);
 vm.runInContext(app.slice(app.indexOf('  function safeRecoveredURL'),app.indexOf('  async function renderReadResult')),ctx);
 assert.equal(ctx.safeRecoveredURL('https://example.test/'),'https://example.test/');
 for(const u of ['javascript:alert(1)','data:text/html,test','https://name:password@example.test','file:///tmp/x'])assert.equal(ctx.safeRecoveredURL(u),null);
 assert.equal(ctx.safePreviewMime('image/png'),true);assert.equal(ctx.safePreviewMime('image/svg+xml'),false);
 assert.match(app,/IDENTITY: NOT INDEPENDENTLY VERIFIED/);
 assert.match(app,/if\(!valid\)return;\s*payload = payload.payload/);
 assert.match(app,/recoveredObjectURLs.add\(a.href\)/);
 assert.match(app,/URL.revokeObjectURL\(url\)/);
 assert.match(app,/namedCurve:'P-256' \}, false, \['sign'\]/);
 assert.match(app,/localStorage.setItem\('dhc_issuer_v1'/);
});
