import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {dirname,join} from 'node:path';
for(const name of readdirSync('site',{recursive:true})){
  const path=join('site',name);
  if(name.endsWith('.js'))test(name,()=>execFileSync(process.execPath,['--check',path]));
  if(!/\.(css|html)$/.test(name))continue;
  test('Relative links in '+name,()=>{
    const body=readFileSync(path,'utf8');
    for(const [,url] of body.matchAll(/(?:href="|src="|url\(["']?)([^"')\s]+)/g)){
      if(/^(https?:|mailto:|data:)/.test(url))continue;
      assert(!url.startsWith('/'),url);
      const [file,id]=url.split('#');
      const destination=file?join(dirname(path),file)+(file.endsWith('/')?'index.html':''):path;
      assert(existsSync(destination),destination);
      if(id&&destination.endsWith('.html'))assert(readFileSync(destination,'utf8').includes('id="'+id+'"'),url);
    }
  });
}

test('The worker and the no-script view show the same Chinatown', async()=>{
  const {default:draw}=await import('./site/chinatown-worker.js');
  assert.equal(draw(),readFileSync('site/chinatown.svg','utf8'));
});

test('Deferred scene files and compact fonts are in the static site',()=>{
  for(const asset of ['chinatown-worker.js','japan-shrine.svg','taiwan-base.svg','type/ming-tc.woff2','conduct/myeongjo.woff2']){
    const bytes=readFileSync(join('site',asset));
    assert(bytes.length>0,asset);
    if(asset.endsWith('.woff2'))assert.equal(bytes.toString('ascii',0,4),'wOF2');
  }
});
