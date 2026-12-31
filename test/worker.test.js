import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import worker from '../worker/index.js';
const db=new Map();
const env={DB:{prepare(sql){return {bind(uid,id,t,payload){return {async run(){if(!db.has(uid))db.set(uid,new Map());if(!db.get(uid).has(id))db.get(uid).set(id,payload)},async all(){return {results:[...(db.get(uid)?.values()||[])].map(payload=>({payload}))}}}}}}}};
const url='https://zy.example';
const a='A'.repeat(43),b='B'.repeat(43);
const event={id:crypto.randomUUID(),t:Date.now(),i:1,v:-1,a:0,g:-1,type:'答对'};
function req(method,key,body,extra={}){return worker.fetch(new Request(url+'/study',{method,headers:{...(key?{Authorization:'Bearer '+key}:{}),...(body?{'Content-Type':'application/json'}:{}),...extra},...(body?{body:JSON.stringify(body)}:{})}),env)}
test('five modules and browser JS valid',async()=>{const res=await worker.fetch(new Request(url),env);assert.equal(res.status,200);const html=await res.text();for(const text of ['电场','电势','电势能','闭合电路','测电源','设备同步','不知道，带我推一遍'])assert.ok(html.includes(text));new Script(html.match(/<script>([\s\S]*)<\/script>/)[1]);assert.ok(res.headers.get('Content-Security-Policy'))});
test('unauthenticated or spoofed user header denied',async()=>{assert.equal((await req('GET',null,null,{'oai-authenticated-user-id':'fake'})).status,401);assert.equal((await req('GET','short')).status,401)});
test('persist, dedup, cross-device and isolation',async()=>{assert.equal((await req('POST',a,event)).status,200);assert.equal((await req('POST',a,event)).status,200);const first=await (await req('GET',a)).json();const second=await (await req('GET',a)).json();const other=await (await req('GET',b)).json();assert.deepEqual(first.events,[event]);assert.deepEqual(first,second);assert.notEqual(first.uid,other.uid);assert.notEqual(first.uid,a);assert.deepEqual(other.events,[])});
test('validate malformed events and method',async()=>{assert.equal((await req('POST',a,{...event,id:crypto.randomUUID(),i:999})).status,400);assert.equal((await req('POST',a,{...event,type:'<img>'})).status,400);assert.equal((await req('DELETE',a)).status,405);assert.equal((await req('GET',a,null,{Origin:'https://other.example'})).status,403);assert.equal((await worker.fetch(new Request(url+'/unknown'),env)).status,404)});
