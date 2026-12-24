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
import {runInNewContext} from 'node:vm'
import {Tick,Ink,Clock,Calc,Movie,Photo,Sky} from '../src/sources.mjs'
import {blankWork,changeWork,asBackup,quickTask,stepsFrom,reportWork,elapsed,readerOptions,offlineArticle,recalcWeather} from '../src/work.mjs'
import {switchSheet,changeGrid,calcCells} from '../src/office.mjs'
import {Papers} from '../src/papers.mjs'
import {PdfKit,Zip} from '../assets/local-pdf.mjs'
const fresh=()=>{
 const db=seed(),v=(who='ayu')=>scope(db,who),w=()=>v().me.work
 const run=(action,data={},id='',rev=w().rev)=>command(db,'ayu',{key:uid(),op:'work',action,data,id,rev})
 return {v,w,run,db}
}
test('TEST-019 HTML terpasang, halaman, mode tugas, pencarian, WPS, dunia',()=>{
 const html=readFileSync('dist/index.html','utf8'),js=html.split('<script>').at(-1).split('\ninit().catch')[0]
 runInNewContext(js+`
 view=scope(seed(),'ayu')
 for(const p of [...personalPages,'room','docs','books','threads','inbox','saved']){state.page=p;assert.ok(page().length>100,p)}
 for(const mode of ['list','board','matrix','week','month']){xp.mode=mode;assert.ok(taskView().length>200)}
 for(const kind of Object.keys(kindMap)){editDoc=newDoc(kind,'Contoh');assert.ok(editor().length>200)}
 assert.ok(worldList(work().weather).includes('28°C'))
 assert.equal(workMatches('ritme').length,1)
 assert.equal(workMatches('periksa desain').length,1)
 const x=officeImport({type:'spreadsheet',title:'Coba',sheets:[{name:'A',rows:5,cols:4,cells:{A1:{value:'17'}}}]})
 assert.equal(x.sheet.cells.A1,'17')
 })()`,{document:{createElement(){return {content:{childNodes:[]},append(){},innerHTML:''}},documentElement:{dataset:{}},addEventListener(){}},window:{addEventListener(){}},setInterval(){},crypto,structuredClone,assert})
})
test('TEST-020 Tambah cepat, tanggal, daftar dan tag',()=>{
 const {w,run}=fresh(),b=quickTask('Satu besok #Studio #studio !high ^Studio',w())
 assert.deepEqual([b.title,b.priority,b.tags,b.list,b.dueDate],['Satu',5,['studio'],'Studio',Tick.getOffsetDateISO(1)])
 assert.throws(()=>run('task',{...b,dueDate:'2026-02-31'}));run('task',b)
 assert.equal(w().tasks[0].title,'Satu');assert.equal(Tick.getMonthGrid(2026,11).length,42)
})
test('TEST-021 Langkah, status, penerus tunggal, pulih dan hapus',()=>{
 const {w,run}=fresh(),{id}=run('task',{title:'Rutin',repeat:'daily',steps:[{title:'A'}]})
 run('sub',{index:0},id);assert.ok(w().tasks[0].steps[0].done)
 for(const status of ['in_progress','done','todo','done'])run('phase',{status},id)
 assert.equal(w().tasks.filter(t=>t.title==='Rutin').length,2);assert.equal(w().tasks[0].steps[0].done,false)
 const k=run('copy',{},id).id;for(let i=0;i<3;i++)run('trash',{},k);run('clear',{},k);assert.ok(!w().tasks.some(x=>x.id===k))
})
test('TEST-022 Sumber berizin, duplikasi dan pemisahan profil',()=>{
 const {w,run,v}=fresh()
 for(const [k,x] of Object.entries({msg:v().msgs[0],note:w().notes[0],book:v().books[0],doc:v().docs[0]})){
 const b={title:'Periksa',source:k+':'+x.id,steps:stepsFrom(x.content||'')}
 const r=run('task',b);assert.equal(run('task',b).id,r.id)
 if(k==='note')assert.deepEqual(w().tasks[0].steps.map(s=>s.done),[true,false,false])
 }
 assert.throws(()=>run('task',{title:'X',source:'msg:tidak-ada'}));assert.equal(v('rio').me.work.tasks.length,0)
})
test('TEST-023 Rekor kebiasaan naik dan turun',()=>{
 const {w,run}=fresh(),dates=()=>w().habits[0].dates
 for(const n of [3,2]){run('streak',{date:Tick.getTodayISO()},'jurnal');assert.equal(Tick.computeStreak(dates()).current,n)}
})
test('TEST-024 Timer jeda, lanjut, pembatalan, istirahat dan batas fokus',()=>{
 const w=blankWork(true),op=(action,t,data={})=>changeWork(w,{action,data,rev:w.rev},{},t*1000)
 op('timer',0,{title:'Uji',taskId:'awal0',mode:'focus'});assert.throws(()=>op('timer',1))
 op('pause',3);assert.equal(elapsed(w.timer,50000),3);op('pause',8);op('end',1520)
 assert.equal(w.entries[0].seconds,1500);assert.equal(w.tasks[0].completedPomos,1)
 op('timer',1521,{title:'rehat',mode:'rest'});op('end',1541);op('timer',1551,{title:'lain'});op('end',1552,{cancel:true});assert.equal(w.entries.length,1)
})
test('TEST-025 Tarif lama, klien dan mata uang terpisah',()=>{
 const {w,run}=fresh(),b={name:'A',client:'K',currency:'IDR',rate:12000},id=run('project',b).id
 const e={projectId:id,title:'Rapat',start:'2026-12-19T10:00',end:'2026-12-19T10:30'}
 run('entry',e);run('project',{...b,rate:10,currency:'USD'},id);run('entry',e)
 assert.deepEqual(reportWork(w().entries,'client').map(x=>x.total),[5,6000]);assert.throws(()=>run('entry',{...e,end:e.start}))
})
test('TEST-026 Format Markdown, daftar centang dan operasi jamak',()=>{
 const {w,run}=fresh();assert.equal(Ink.applyMarkdownFormat('a',0,1,'bold').value,'**a**')
 const id=run('note',{title:'Tes',content:'## A\n- [ ] baca'}).id
 run('mark',{index:0},id);assert.match(w().notes[0].content,/\[x\]/);run('batch',{ids:[id,'rapat'],category:'Berita',favorite:true});assert.equal(w().notes[1].category,'Berita')
})
test('TEST-027 Impor idempoten dan penolakan atomik',()=>{
 const {w,run}=fresh(),b=asBackup(w());assert.equal(run('merge',b).count,0)
 const prev=structuredClone(w());assert.throws(()=>run('merge',{notes:[{id:'ok',title:'OK',content:'ab'},{content:'tanpa id'}]}));assert.deepEqual(w(),prev)
})
test('TEST-028 Rumus, statistik, lembar jamak dan favorit',()=>{
 const s=newDoc('spreadsheet','tes').sheet;s.cells={A1:'2',A2:'4',B1:'=SUMIF(A1:A2,">2")'}
 assert.equal(evaluateCell('B1',s.cells),4);assert.equal(Calc.computeRangeStats(['A1','A2'],calcCells(s.cells)).avg,3)
 const added=switchSheet(s,'add');assert.equal(switchSheet(added,0).cells.A2,'4')
 const {w,run,v}=fresh();run('favorite',{},v().docs[0].id);assert.equal(w().favorites.length,1)
})
test('TEST-029 Prakiraan, unit dan pilihan kota',()=>{
 const {w,run}=fresh(),o=w().weather[0];assert.equal(o.hourly.length,24);assert.equal(o.daily.length,7)
 assert.equal(Sky.formatTemp(0,'fahrenheit',true),'32°F');assert.throws(()=>recalcWeather({}))
 run('weather',{raw:o.raw,name:'Uji'});assert.equal(w().weather[0].name,'Uji')
})
test('TEST-030 Subtitel dan rasio gambar',async()=>{
 for(const s of ['1\n00:00:01,000 --> 00:00:02,000\nTes','WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nTes'])assert.equal(Movie.findActiveCue(Movie.parseSubtitleFile(s),1.5).text,'Tes')
 assert.equal(Photo.formatAspectRatio(96,64),'3:2');await Photo.parseExifFromBuffer(new ArrayBuffer(120))
})
test('TEST-031 Anotasi yang disimpan dapat dibuka kembali',async()=>{
 const p=Papers({GlobalWorkerOptions:{}},'',Zip,PdfKit),d=await PdfKit.PDFDocument.create();d.addPage([200,200])
 const rawBytes=await d.save(),bytes=await p.exportAnnotatedPdf({kind:'pdf',rawBytes},[{pageNumber:1,type:'highlight',x:.1,y:.2,w:.3,h:.05,color:'#ffff00'}])
 const saved=await PdfKit.PDFDocument.load(bytes);assert.equal(saved.getPageCount(),1);assert.ok(saved.getPage(0).node.Contents());assert.ok(bytes.length>rawBytes.length)
})
test('TEST-032 TickTick, Iotas terkunci, Valot',()=>{
 const {run,w}=fresh();run('merge',{tasks:[{id:'u',title:'A',quadrant:'q3',listId:'inbox'}]});assert.equal(w().tasks[0].quadrant,'q3')
 run('merge',[{id:'n',title:'A',content:'x',readOnly:true}]);assert.throws(()=>run('note',{title:'B',content:'b'},'iotas-n'));assert.throws(()=>run('mark',{index:0},'iotas-n'))
 run('merge',{version:'0.9.4',projects:[{id:'p',name:'Urut'}],entries:[{id:'e',taskName:'BBB',projectId:'p',startTime:'2026-12-19T01:00',endTime:'2026-12-19T02:00'}]});assert.equal(w().entries[0].seconds,3600)
})
test('TEST-033 Urut dengan gaya, sisip, hapus dan jumlah',()=>{
 const s={rows:3,cols:2,cells:{A1:'Data',A2:'4',A3:'2'},styles:{A3:{bold:true}}};changeGrid(s,'A2','sort');assert.ok(s.styles.A2.bold)
 changeGrid(s,'A2','addRow');changeGrid(s,'A2','delRow');assert.equal(s.cells.A2,'2')
 changeGrid(s,'A4','sum');assert.equal(evaluateCell('A4',s.cells),6)
})
test('TEST-034 Artikel lokal dan batas gaya baca',()=>{
 const n=offlineArticle({parse:{title:'Satu_dua',text:'<h2>Agenda</h2><p>Periksa</p>'}});assert.equal(n.title,'Satu dua');assert.match(n.content,/## Agenda/)
 assert.equal(readerOptions({fontSize:30}).fontSize,24);assert.throws(()=>offlineArticle({}))
})
test('TEST-035 Dua penulis pada revisi sama, isolasi dan pemulihan server',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'sphere-')),path=join(dir,'test.json')
 let s,base
 const start=async()=>{s=localServer(path);s.listen(0,'127.0.0.1');await once(s,'listening');base='http://127.0.0.1:'+s.address().port}
 const stop=async()=>{s.closeAllConnections();await new Promise(ok=>s.close(ok))}
 t.after(async()=>{if(s.listening)await stop();rmSync(dir,{recursive:true,force:true})})
 const call=(url,data,cookie='')=>fetch(base+'/api/'+url,{headers:{cookie,'Content-Type':'application/json'},...(data?{method:'POST',body:JSON.stringify(data)}:{})})
 await start()
 const login=async id=>(await call('session',{mode:'demo',id})).headers.get('set-cookie').split(';')[0],cookie=await login('ayu')
 const packet={op:'work',action:'note',rev:0,data:{title:'Lokal',content:'cek'},key:uid()}
 const rs=await Promise.all([packet,{...packet,key:uid()}].map(x=>call('action',x,cookie)))
 assert.deepEqual(rs.map(x=>x.status).sort(),[200,400]);assert.equal((await call('action',packet,cookie)).status,rs[0].status)
 await stop();await start()
 const notes=async id=>(await (await call('view',null,await login(id))).json()).view.me.work.notes.filter(n=>n.title==='Lokal')
 assert.equal((await notes('ayu')).length,1);assert.equal((await notes('rio')).length,0)
})
