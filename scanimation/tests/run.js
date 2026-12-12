// Runs every *.test.js in this folder against scanimation/index.html in Chromium.
// Each test file exports [[name, async (page) => { ... throw on failure }], ...].
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),only=process.argv[2];let fail=0;
  const files=fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')&&(!only||f.includes(only)));
  for(const f of files){for(const[name,fn]of require(path.join(__dirname,f))){
    const page=await b.newPage({viewport:{width:1200,height:900}});const errs=[];page.on('pageerror',e=>errs.push(e.message));
    await page.goto('file://'+path.join(__dirname,'..','index.html'));
    try{await fn(page);if(errs.length)throw new Error('page error: '+errs[0]);console.log('PASS',f,name)}catch(e){fail++;console.log('FAIL',f,name,'-',e.message.split('\n')[0])}
    await page.close()}}
  await b.close();console.log(fail?`${fail} failed`:'all passed');process.exit(fail?1:0)})();
