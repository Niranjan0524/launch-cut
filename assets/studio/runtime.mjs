import {chromium} from 'playwright-core';
import {ensureBrowser} from '@remotion/renderer';
import {createRequire} from 'node:module';
import {join} from 'node:path';
export async function browser(){
 const executablePath = process.env.CHROME_PATH || (await ensureBrowser()).path;
 return chromium.launch({executablePath,headless:true});
}
export function binary(type){
 if(process.env[type.toUpperCase()]) return process.env[type.toUpperCase()];
 const req=createRequire(import.meta.url);
 const {getExecutablePath}=req(join(req.resolve('@remotion/renderer'),'..','compositor','get-executable-path.js'));
 return getExecutablePath({type,indent:false,logLevel:'error'});
}
