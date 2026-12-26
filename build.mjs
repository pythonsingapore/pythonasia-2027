import {cpSync, rmSync, mkdirSync, writeFileSync} from 'node:fs';
rmSync('dist',{force:true,recursive:true});
cpSync('site','dist',{recursive:true});
// Keep bookmarks from the previous conference site working on project Pages.
for (const [path,target] of Object.entries({coc:'../conduct/',schedule:'../',speakers:'../'})){
  mkdirSync('dist/'+path,{recursive:true});
  writeFileSync('dist/'+path+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>Python Asia 2027</title><meta http-equiv="refresh" content="0; url=${target}"><a href="${target}">Continue to Python Asia 2027</a></html>`);
}
