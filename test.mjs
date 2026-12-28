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

test('Community figures have finite geometry on phones and desktop', async()=>{
  const {runInNewContext}=await import('node:vm');
  const window={};
  runInNewContext(readFileSync('site/community.js','utf8'),{window,Path2D:class{}});
  const {street,journey,figure}=window.procession;
  let depth=0,painted=0;
  const ctx=new Proxy({}, {get:(_,name)=>(...args)=>{
    for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg),name);
    if(name==='save')depth++;
    if(name==='restore')assert(--depth>=0);
    if(name==='fill')painted++;
  }});
  for(const [width,height] of [[320,568],[390,844],[430,932],[844,390],[1440,900]]){
    const gate={x:0,y:0,zoom:height/900};
    for(let n=0;n<=42;n++){
      const p=n/30;
      journey(ctx,width,height,n*0.64,p,gate);
      if(n%10===0)street(ctx,width,height*.18,n,1);
      figure(ctx,width/2,height*.88,43,n%2?1:-1,n,n/23,0,n%3===0,n%4===0);
      assert.equal(depth,0);
    }
  }
  assert(painted>100);
});

test('The gallery transition reuses the live landscape',()=>{
  const page=readFileSync('site/index.html','utf8');
  assert(page.indexOf('community.js')>=0&&page.indexOf('community.js')<page.indexOf('press.js'));
  assert(!readFileSync('site/programme.js','utf8').includes('taiwan-alishan.svg'));
});

test('Prospectus lists the same packages as the sponsorship scene',()=>{
  const home=readFileSync('site/index.html','utf8');
  const page=readFileSync('site/prospectus/index.html','utf8');
  const offers=[...home.matchAll(/<h3 id="\w+-heading">(.+?) Tier <span>(S\$[\d,]+)<\/span>/g)];
  assert(offers.length>0);
  const columns=[...page.matchAll(/<th scope="col">([^<]+) <span>(S\$[\d,]+)<\/span>/g)];
  assert.deepEqual(columns.map(m=>m.slice(1)),offers.map(m=>m.slice(1)));
});
