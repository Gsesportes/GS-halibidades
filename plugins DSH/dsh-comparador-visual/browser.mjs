import {chromium} from 'playwright';import {pathToFileURL} from 'node:url';import {join,resolve} from 'node:path';import {mkdir,writeFile} from 'node:fs/promises';
export const base=import.meta.dirname,out=resolve(base,'test-results'),tmp=out;
await mkdir(out,{recursive:true});
export const url=pathToFileURL(join(base,'Comparador-GS-portatil.html')).href;
export const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true,args:['--disable-background-networking','--renderer-process-limit=2','--disable-gpu','--disable-dev-shm-usage']});
export const context=await browser.newContext({viewport:{width:1440,height:920},offline:true,acceptDownloads:true,locale:'pt-BR',reducedMotion:'reduce'});
export const errors=[],requests=[];
context.on('page',p=>{p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(60000);p.on('pageerror',e=>{errors.push(e.message.slice(0,160));console.log('Erro:',e.message.slice(0,160))});p.on('console',m=>{if(m.type()==='error')console.log('Console:',m.text().slice(0,140))});p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.resourceType())})});
export const page=await context.newPage(),act=(a,sel='')=>page.locator(`${sel}[data-action="${a}"]:visible`).first().click(),wait=ms=>page.waitForTimeout(ms??230),item=id=>page.locator(`[data-action="go-item"][data-id="${id}"]`).click(),shot=async name=>writeFile(join(out,name+'.png'),await page.screenshot({animations:'disabled'}));
export async function start(){await page.goto(url);await page.locator('#deck').waitFor();await wait()}
