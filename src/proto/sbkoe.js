const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({serviceWorkers:'block'})).newPage();await p.goto('http://localhost:8792/');await p.waitForTimeout(1500);
require('fs').writeFileSync('/tmp/vv/lines.json',JSON.stringify(await p.evaluate(()=>sbList().map(x=>({key:sbKey(x),who:x.who,text:sbYomi(x.say)})))));await b.close()})();
