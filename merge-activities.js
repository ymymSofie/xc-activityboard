const fs = require('fs');
const path = require('path');
function stripBom(s){return s.replace(/^\uFEFF/,'');}
function loadJson(f){return JSON.parse(stripBom(fs.readFileSync(f,'utf-8')));}
const args = process.argv.slice(2);
if(args.length < 3){console.error('用法: node merge-activities.js <本地备份.json> <远程基础.json> <输出.json>');process.exit(1);}
const [localFile, remoteFile, outFile] = args;
const local = loadJson(localFile);
const remote = loadJson(remoteFile);
const map = new Map();
for(const a of (remote.activities||[])){map.set(a.id,a);}
let added=0, updated=0;
for(const a of (local.activities||[])){
  if(!map.has(a.id)){map.set(a.id,a);added++;}
  else{
    const cur=map.get(a.id);
    const tCur=new Date(cur.updatedAt||cur.createdAt||0).getTime();
    const tLocal=new Date(a.updatedAt||a.createdAt||0).getTime();
    if(tLocal>tCur){map.set(a.id,a);updated++;}
  }
}
const merged={activities:Array.from(map.values())};
fs.writeFileSync(outFile, JSON.stringify(merged,null,2),'utf-8');
console.log('========================================');
console.log('本地备份 '+local.activities.length+' 条 / 远程基础 '+remote.activities.length+' 条');
console.log('本地独有新增 '+added+' 条；同 id 取更新版本 '+updated+' 条');
console.log('✅ 合并完成，共 '+merged.activities.length+' 条');
console.log('----------------------------------------');
merged.activities.forEach((a,i)=>console.log((i+1)+'. '+a.name+'  ['+a.id+']'));
console.log('========================================');
