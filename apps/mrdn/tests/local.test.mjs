import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdtempSync,rmSync,existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {scope,seed,command,newDoc,uid,policyKey,slide} from '../src/core.mjs'
import {MessageIndex,combinedSearch} from '../src/adapters.mjs'
import {evaluateCell,formatCellValue,parseCsvToCells,cellKey,parseCellKey,sheetToCsv,safeFileName,escapeHtml} from '../src/office.mjs'
import {docker} from '../src/docker.mjs'
import {localServer} from '../server.mjs'
const fresh=()=>{
 let db=seed()
 const run=(op,args={},id='ayu')=>{
   const next=structuredClone(db),res=command(next,id,{key:uid(),op,...args});db=next;return res
 }
 const view=(id='ayu')=>scope(db,id)
 const send=(text,args={},id)=>run('send',{c:'launch',text,...args},id).msg
 return {run,view,send}
}
test('TEST-001 Profil, preferensi dan status terpisah',()=>{
 const {run,view}=fresh();run('profile',{name:'A',job:'Tim',bio:'Lagi rapat',status:'away',theme:'mint',compact:true,enter:false})
 assert.equal(view().me.theme,'mint');assert.equal(view().me.enter,false);assert.equal(view('rio').me.theme,'iris')
 assert.equal(view('rio').users[0].status,'away');assert.equal(view().users[0].bio,'Lagi rapat')
})
test('TEST-002 Buat tim, kanal privat, tambah dan keluarkan anggota',()=>{
 const {run,view,send}=fresh()
 const {c}=run('team',{name:'Tim A',members:['rio']})
 const team=view().channels.find(k=>k.id===c).team
 assert.ok(!view('dimas').teams.some(t=>t.id===team))
 const priv=run('channel',{name:'#Komite',team,private:true}).c
 assert.throws(()=>run('channel',{team,name:'komite'}))
 assert.throws(()=>send('x',{c:priv},'rio'))
 run('channelEdit',{c:priv,name:'Rapat',members:['rio']})
 send('terbatas',{c:priv},'rio')
 assert.throws(()=>run('channelEdit',{c:priv,name:'Tidak sah'},'rio'))
 run('channelEdit',{c:priv,name:'Komite',members:[]})
 assert.ok(!view('rio').msgs.some(m=>m.c===priv))
 assert.throws(()=>run('send',{actor:'rio',text:'x',c:'launch'}))
})
test('TEST-003 DM dua arah dan kelompok tanpa duplikasi',()=>{
 const {run,view,send}=fresh()
 const dm=(members,id)=>run('dm',{team:'orbit',members},id).c
 assert.equal(dm(['rio']),dm(['ayu'],'rio'))
 const c=dm(['rio','rio','bima']);assert.equal(dm(['bima','ayu'],'rio'),c)
 const k=send('cek',{c});assert.ok(view('rio').msgs.some(x=>x.id===k))
 assert.ok(!view('nara').msgs.some(x=>x.id===k))
 run('read',{c},'rio');assert.ok(view('rio').me.read.includes(k))
})
test('TEST-004 Pesan, edit, reaksi, hapus, dan izin',()=>{
 const {run,view,send}=fresh()
 assert.throws(()=>send('   '));const id=send(' awal ')
 const read=()=>view().msgs.find(m=>m.id===id)
 assert.equal(read().text,'awal');assert.ok(view().me.read.includes(id))
 for(const op of ['edit','delete'])assert.throws(()=>run(op,{id,text:'x'},'rio'))
 run('edit',{id,text:' revisi '});assert.equal(read().text,'revisi')
 run('react',{id,e:'👍'});assert.equal(read().rx.length,1);run('react',{id,e:'👍'});assert.equal(read().rx.length,0)
 run('delete',{id});assert.equal(read(),undefined)
})
test('TEST-005 Utas, pin, ikuti, tersimpan dan bersih setelah hapus',()=>{
 const {run,send,view}=fresh()
 const id=send('utama'),reply=send('balas',{root:id},'rio')
 assert.ok(view('rio').me.follow.includes(id));assert.throws(()=>send('salah',{root:id,c:'design'}))
 run('save',{id:reply});run('pin',{id});run('follow',{id})
 assert.ok(view().msgs.find(m=>m.id===id).pin);assert.ok(view().me.follow.includes(id));assert.ok(!view('rio').me.saved.includes(reply))
 run('delete',{id});assert.ok(!view().me.saved.includes(reply)&&!view().msgs.some(m=>m.id===reply))
})
test('TEST-006 Pencarian gabungan dan filter izin',()=>{
 const {view,send}=fresh();send('rahasia',{c:'internal'})
 const ix=new MessageIndex(view('rio'));assert.equal(ix.searchPosts('rio','rahasia').length,0)
 assert.deepEqual(ix.searchPosts('rio','in:#peluncuran from:@rio is:pinned siap').map(m=>m.id),['a2'])
})
test('TEST-007 Topik, baca per lingkup, kebijakan, pindah dan buka kembali',()=>{
 const {run,send,view}=fresh()
 const id=send('A',{topic:'Rapat'}),z=send('B',{topic:'rapat'}),x=send('C')
 assert.equal(view().msgs.find(m=>m.id===x).topic,'general chat')
 run('read',{c:'launch',topic:'rapat'},'rio');assert.ok([z,id].every(k=>view('rio').me.read.includes(k)));assert.ok(!view('rio').me.read.includes(x))
 run('read',{msg:z,off:true},'rio');assert.ok(!view('rio').me.read.includes(z))
 run('policy',{c:'launch',topic:'rapat',value:'follow'})
 const target=run('resolve',{id});assert.equal(target.topic,'✔ Rapat')
 assert.equal(view().me.policies[policyKey('launch','✔ Rapat')],'follow')
 run('resolve',{id});assert.equal(view().msgs.find(m=>m.id===z).topic,'Rapat')
 run('move',{id,to:'design',topic:'A'});assert.equal(view().msgs.find(m=>m.id===z).c,'launch')
 run('move',{id:z,to:'design',topic:'A',all:true});assert.equal(view().msgs.find(m=>m.id===z).c,'design')
 assert.throws(()=>run('move',{id,to:'internal',topic:'B'}))
 run('read',{c:'design'},'rio');assert.ok(view('rio').me.read.includes(z))
 run('read',{},'rio');assert.ok(view('rio').msgs.every(m=>view('rio').me.read.includes(m.id)))
})
test('TEST-008 Perintah dan polling multiopsi maksimal 8',()=>{
 const {run,view,send}=fresh()
 const id=send('/poll "Jam" "1" "2" "3" "4" "5" "6" "7" "8" "9"')
 const poll=()=>view().msgs.find(m=>m.id===id).poll
 assert.equal(poll().length,8)
 for(const i of [0,1,0])run('vote',{id,i})
 assert.deepEqual(poll()[0].by,[]);assert.deepEqual(poll()[1].by,['ayu'])
 send('/header Tes');send('/purpose Uji');send('/away');assert.equal(view().users[0].status,'away')
 assert.equal(view().channels.find(c=>c.id==='launch').about,'Uji')
 assert.throws(()=>send('/status salah'));assert.ok(run('send',{text:'/help',c:'launch'}).help)
 for(const cmd of ['/me coba','/echo x','/shrug'])assert.ok(send(cmd))
})
test('TEST-009 Playbook, kanal, langkah, tutup dan buka kembali',()=>{
 const {run,view,send}=fresh()
 const {book:id,c}=run('book',{team:'orbit',title:'Rilis A',items:['A','B']})
 const b=()=>view().books.find(x=>x.id===id)
 assert.ok(view().msgs.some(m=>m.book===id&&m.c===c))
 run('check',{id,i:0});assert.ok(b().items[0].done);run('check',{id,i:0});assert.ok(!b().items[0].done)
 run('finish',{id,summary:'OK'});assert.ok(b().end);run('finish',{id});assert.equal(b().end,null)
 send('/playbook Tes');assert.equal(view().books.at(-1).items.length,4)
})
test('TEST-010 Berkas, batas ukuran dan ruang panggilan simulasi',()=>{
 const {run,view,send}=fresh()
 const file={name:'uji.txt',data:'data:text/plain;base64,YWJj'}
 const id=send('',{c:'internal',file})
 assert.ok(!view('rio').msgs.some(m=>m.id===id));assert.equal(view().msgs.at(-1).file.name,'uji.txt')
 assert.throws(()=>send('',{file:{...file,data:'data:;base64,'+'A'.repeat(6990512)}}))
 for(const user of ['ayu','rio','ayu','rio'])run('call',{c:'launch'},user)
 assert.deepEqual(view().channels.find(c=>c.id==='launch').call,[])
})
test('TEST-011 Buat, bagikan, sunting, konflik versi, batalkan dan ulang',()=>{
 const {run,view,send}=fresh()
 const data=newDoc('writer','Memo');data.writer.html='<p>Awal</p>'
 const {doc}=run('doc',{data});assert.ok(!view('rio').docs.find(d=>d.id===doc))
 const key=uid(),id=send('baca',{doc,key,c:'internal'})
 assert.equal(send('baca',{doc,key,c:'internal'}),id);assert.equal(view().msgs.filter(m=>m.id===id).length,1)
 assert.ok(!view('rio').docs.find(d=>d.id===doc))
 assert.throws(()=>send('keluar',{doc},'nara'));assert.throws(()=>run('doc',{id:doc,data,version:1},'rio'))
 data.title='Revisi';run('doc',{id:doc,version:1,data},'nara')
 assert.equal(view().docs.find(d=>d.id===doc).title,'Revisi')
 assert.throws(()=>run('doc',{id:doc,data,version:1}))
 assert.throws(()=>run('deleteDoc',{id:doc},'nara'))
 run('unshare',{id:doc,c:'internal'});assert.ok(!view('nara').docs.find(d=>d.id===doc));assert.equal(view().msgs.find(m=>m.id===id).doc,undefined)
 run('deleteDoc',{id:doc});assert.ok(!view().docs.some(d=>d.id===doc))
})
test('TEST-012 Rumus, batas, siklus dan format angka',()=>{
 const cells={A1:'10',A2:'20',A3:'30',A4:'25%'}
 for(const [f,r] of [['SUM(A1:A3)',60],['AVERAGE(A1:A3)',20],['AVG(A1:A2)',15],['MAX(A1:A3)',30],['MIN(A1:A3)',10],['ROUND(1.567,2)',1.57],['IF(A2>2,"ya","tidak")','ya'],['COUNT(A1:A3)',3],['ABS(-9)',9],['CONCAT("A","B")','AB'],['B2+1',1],['10/0','#DIV/0!'],['Z1','#CYCLE!'],['A4',0.25],['SUM(A1:A3000)',0]])assert.equal(evaluateCell('Z1',{...cells,Z1:'='+f}),r,f)
 assert.equal(formatCellValue(.505,'percent'),'50.5%');assert.equal(formatCellValue(3,'currency'),'$3.00');assert.equal(cellKey(26,9),'AA10');assert.deepEqual(parseCellKey('$AA$10'),{col:26,row:9})
})
test('TEST-013 CSV dengan kutip, baris baru dan hasil perhitungan',()=>{
 const s=parseCsvToCells('"a,b",3,=B1*2\r\n"c""d","x\ny",')
 assert.equal(s.cells.A2,'c"d');assert.equal(sheetToCsv(s),'"a,b",3,6\n"c""d","x\ny",')
 assert.equal(safeFileName('Memo Tim'),'memo-tim');assert.equal(escapeHtml('<x>'),'&lt;x&gt;')
})
test('TEST-014 Duplikat terpisah, ukuran sheet dan minimal satu slide',()=>{
 const {run,view}=fresh()
 for(const data of view().docs){
   const {doc}=run('doc',{data})
   const created=view().docs.find(d=>d.id===doc)
   assert.notEqual(created.id,data.id);assert.deepEqual(created.to,[])
 }
 const data=newDoc('presentation','Pitch')
 data.presentation.slides.push(slide('A','','columns'),slide('B','','metric'),slide('C','','bullets'))
 const {doc}=run('doc',{data});assert.equal(view().docs.find(d=>d.id===doc).presentation.slides.length,4)
 data.presentation.slides=[];assert.throws(()=>run('doc',{data}))
 const sh=newDoc('spreadsheet','Tabel');sh.sheet.rows=1001;assert.throws(()=>run('doc',{data:sh}))
})
test('TEST-015 Docker Compose dan CLI lokal',()=>{
 const d={container:'uji',tz:'Asia/Jakarta',http:'3000',https:'3001',puid:1000,pgid:1000,shm:'1gb',path:'./config',restart:'no',auth:true}
 assert.match(docker(d),/127\.0\.0\.1:3001:3001/);assert.match(docker({...d,format:'cli'}),/^docker run/);assert.throws(()=>docker({...d,http:'3001'}))
})
test('TEST-016 HTTP lokal, registrasi, sesi, SSE, replay, pemulihan setelah restart',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'sphere-')),path=join(dir,'test.json')
 let s,base
 const start=async()=>{s=localServer(path);s.listen(0,'127.0.0.1');await once(s,'listening');base='http://127.0.0.1:'+s.address().port}
 const stop=async()=>{s.closeAllConnections();await new Promise(ok=>s.close(ok))}
 t.after(async()=>{if(s.listening)await stop();rmSync(dir,{recursive:true,force:true})})
 await start()
 const call=async(url,data,cookie='')=>{
  const r=await fetch(base+'/api/'+url,{headers:{cookie,'Content-Type':'application/json'},...(data?{method:'POST',body:JSON.stringify(data)}:{})})
  return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],...await r.json()}
 }
 assert.equal((await call('view')).status,401)
 assert.ok((await (await fetch(base)).text()).includes('data-server="1"'))
 const info={mode:'register',login:'uji',email:'uji@example.test',password:uid()}
 const a=await call('session',info),b=await call('session',{mode:'demo',id:'ayu'})
 assert.equal(a.status,200);assert.equal((await call('session',info)).status,400)
 assert.ok(!JSON.stringify(a.view).includes(info.email));assert.ok(!JSON.stringify(a.view).includes('"auth":'))
 assert.equal((await call('action',{op:'send',key:uid(),text:'x',c:'internal'},a.cookie)).status,400)
 const ac=new AbortController()
 const ev=await fetch(base+'/api/events',{headers:{cookie:a.cookie},signal:ac.signal})
 const reader=ev.body.getReader();await reader.read()
 assert.equal((await call('typing',{c:'internal'},a.cookie)).status,400)
 await call('typing',{c:'launch'},b.cookie)
 const typing=new TextDecoder().decode((await reader.read()).value)
 assert.match(typing,/event: typing/);assert.match(typing,/launch/)
 const packet={op:'send',key:uid(),text:'SSE lokal',c:'launch'}
 const r=await call('action',packet,b.cookie);assert.equal(r.status,200)
 const update=new TextDecoder().decode((await reader.read()).value)
 assert.match(update,/^data: \d+\n\n$/);await reader.cancel();ac.abort()
 assert.deepEqual((await call('action',packet,b.cookie)).result,r.result)
 assert.equal((await call('view',null,a.cookie)).view.msgs.filter(m=>m.text==='SSE lokal').length,1)
 await call('session',{mode:'logout'},a.cookie);assert.equal((await call('view',null,a.cookie)).status,401)
 await stop();assert.ok(existsSync(path));assert.ok(!readFileSync(path,'utf8').includes(info.password));await start()
 const again=await call('session',{...info,mode:'login'})
 assert.equal(again.view.me.id,a.view.me.id)
 assert.ok(again.view.msgs.some(m=>m.text==='SSE lokal'))
})
test('TEST-017 Favorit, bisu, batal, pemisahan per profil',()=>{
 const {run,view}=fresh()
 for(const field of ['stars','muted']){
 run('policy',{c:'launch',field});assert.ok(view().me[field].includes('launch'));assert.ok(!view('rio').me[field].includes('launch'))
 run('policy',{c:'launch',field});assert.deepEqual(view().me[field],[])
 }
})
test('TEST-018 Pencarian lintas aplikasi dan frasa bertanda kutip',()=>{
 const {view}=fresh()
 const find=q=>combinedSearch(view(),q).map(m=>m.id)
 assert.deepEqual(find('topic:"materi presentasi" from:rio is:pinned'),['a2'])
 assert.deepEqual(find('is:dm is:unread'),['priv2'])
 assert.deepEqual(find('channel:peluncuran is:starred'),['a2'])
 assert.deepEqual(find('is:mentioned sender:dimas'),['a3'])
 assert.deepEqual(find('stream:umum "evaluasi mingguan"'),['f1'])
 assert.equal(combinedSearch(view('rio'),'in:internal').length,0)
})
