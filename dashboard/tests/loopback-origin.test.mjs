import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {journalPlugin, JournalStore} from '../server/journal.mjs';
import {paperExecutionPlugin} from '../server/paper-execution.mjs';

for (const kind of ['journal', 'paper']) test(`${kind} accepts both dashboard hostnames and rejects foreign origins`, async t => {
  const folder = await mkdtemp(path.join(tmpdir(), 'hft-origin-'));
  const plugin = kind === 'journal' ? journalPlugin(new JournalStore(folder)) : paperExecutionPlugin({folder, env:{}});
  let handler;
  plugin.configureServer({middlewares:{use(fn){handler=fn;}}});
  const server=http.createServer((req,res)=>handler(req,res,()=>{res.statusCode=404;res.end();}));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await rm(folder,{recursive:true,force:true});});
  const route=kind==='journal'?'/api/mnq/journal':'/api/mnq/kill-switch/activate';
  for(const origin of ['http://127.0.0.1:5180','http://localhost:5180','http://foreign.invalid','http://localhost:5181']) {
    const response=await fetch(`http://127.0.0.1:${server.address().port}${route}`,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({symbol:'UNSUPPORTED'})});
    const accepted=['http://127.0.0.1:5180','http://localhost:5180'].includes(origin);
    assert.equal(response.status,accepted?(kind==='journal'?422:200):403,origin);
    if(kind==='journal'&&accepted)assert.equal((await response.json()).code,'unsupported_contract');
  }
});
