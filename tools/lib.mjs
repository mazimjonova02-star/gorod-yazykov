import {chromium} from 'playwright-core';
export const U='http://localhost:8124/';
export async function open(vp,init,o={}){const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const c=await b.newContext({viewport:vp,...o});const p=await c.newPage();p.setDefaultTimeout(25000);p.on('pageerror',e=>console.log('ERR',e.message));if(init)await p.addInitScript(init);return{b,p}}
