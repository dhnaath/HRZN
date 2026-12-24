import test from 'node:test'
import assert from 'node:assert/strict'
import { app, req } from './harness.mjs'
test('TEST-052 Editor, Markdown + KaTeX, sanitasi, grup, ekspor HTML', () =>
  app(String.raw`
 await navigate({page:'notes'})
 assert.ok($('.sectionnote'));await action('@nAll','');assert.equal($$('input[name=batch]:checked').length,2)
 await action('jNew','');const el=$('#md');assert.ok(el);el.value='## Satu\n\n**Tebal** $x^2$ <script>bad()</scr'+'ipt> ![x](https://example.test/x.png)'
 await action('@nPreview','');assert.ok($('#liveMD .katex'));assert.equal($('#liveMD strong').textContent,'Tebal');assert.equal($('#liveMD script,#liveMD img'),null)
 await action('@nFocus','');assert.ok($('#modal').classList.contains('nfocus'))
 await formAction({title:'Uji',content:el.value,category:'A',lang:'id'})
 let out;downloadBlob=body=>out=body;exportNote(work().notes[0],'html');assert.match(out,/katex-html/);assert.doesNotMatch(out,/bad\(\)/)
 await wact('merge',{notes:[{id:'n1',title:'U1',content:'A'},{id:'n2',title:'U2',content:'B'}]});assert.ok(work().notes.some(n=>n.title==='U2'))
`))
test('TEST-053 Enam templat WPS, HTML campuran, simpan dan buka ulang JSON', () =>
  app(String.raw`
 const out=clean('<p onclick="alert(1)"><b>A</b></p><table><tr><td><a href="javascript:foo()">X</a></td></tr></table><iframe src="https://example.test"></iframe>')
 assert.doesNotMatch(out,/onclick|javascript|iframe/);assert.match(out,/<td>/)
 assert.equal(OFFICE_TEMPLATES.length,6)
 for(const t of OFFICE_TEMPLATES){
 const d=officeImport(t.create())
 const result=await act({op:'doc',data:d},false)
 const wps=toWPS(docBy(result.doc)),restored=officeImport(JSON.parse(JSON.stringify(wps)))
 assert.equal(restored.kind,t.type)
 if(d.sheet){assert.equal(d.sheet.cells.A1,restored.sheet.cells.A1);assert.equal(restored.sheet.engine,'web')}
 if(d.writer)assert.equal(d.writer.html,restored.writer.html)
 if(d.presentation){assert.ok(wps.slides[0].elements.length);assert.match(pageSlide(restored.presentation.slides[0],'light'),/data-layer/)}
 }
`))
test('TEST-054 Rentang, panah, lebar, urutan lapisan dan tayangan HTML', () =>
  app(String.raw`
 const d=newDoc('spreadsheet','Uji'),s=d.sheet
 applyRange(s,{range:'A1:B5',align:'center',replace:true,value:'22',width:160,engine:'web',header:'yes'})
 assert.equal(s.colWidths[1],160);assert.equal(s.cells.B5,'22');assert.throws(()=>applyRange(s,{range:'Z1:Z9'}))
 editDoc=d;state.page='editor';render();const el=$('[data-cell=A1]');el.focus();el.setSelectionRange(2,2);el.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert.equal(cell,'B1')
 editDoc=officeImport(OFFICE_TEMPLATES.find(t=>t.type==='presentation').create());const sl=editDoc.presentation.slides[0]
 const id=sl.elements[0].id;await action('@oReorder','up:0');assert.equal(sl.elements[1].id,id)
 let text;downloadBlob=str=>text=str;download(editDoc);assert.match(text,/data-layer="1"/);assert.match(text,/class="slide /)
`))
test('TEST-055 Navigasi artikel, teks, tautan, infobox dan gambar berdasarkan izin', () =>
  app(String.raw`
 const a=prepareWiki({lang:'id',parse:{text:'<h2>Bab A</h2><p>Isi pertama. Isi kedua.</p><table class="infobox"><tr><td>C</td></tr></table><a href="/wiki/Satu">Tujuan</a><img src="//upload.wikimedia.org/wikipedia/a/f.jpg" onload="no()">',title:'Artikel'}})
 assert.match(a.content,/https:\/\/id.wikipedia.org\/wiki\/Satu/);assert.doesNotMatch(a.content,/onload=/)
 const id=(await wact('note',a,'',false)).id;await goReader(one(notesNow(),id));assert.ok($('.readbox table'));assert.ok($('[data-a=jHead]'));assert.equal($('.readbox img'),null)
 jFind('Isi');assert.equal(xp.hit,0);jFind('Isi',-1);assert.equal(xp.hit,1)
 await goReader(one(notesNow(),'ritme'),id);await webAction('Step','-1');assert.equal(state.article,id)
 await wact('reader',{info:false});assert.equal($('.readbox table'),null)
`))
test('TEST-056 Draf, pilihan tagihan, CSV Valot dan pembacaan ICS independen', () =>
  app(String.raw`
 await navigate({page:'time'});await action('xStart','');const inputTitle=$('[name=title]');inputTitle.value='Draf';inputTitle.dispatchEvent(new Event('input',{bubbles:true}));close();await action('xStart','');assert.equal($('[name=title]').value,'Draf')
 close();await wact('entry',{title:'Uji, teks',start:'2026-10-10T06:00Z',end:'2026-10-10T07:00Z',tags:'x'})
 let text;downloadBlob=str=>text=str;timeExport('csv');assert.match(text,/Duration \(Seconds\)/)
 timeExport('ics');const cal=new ICAL.Component(ICAL.parse(text)),ev=new ICAL.Event(cal.getFirstSubcomponent('vevent'));assert.equal(ev.summary,'Uji, teks');assert.equal(ev.duration.toSeconds(),3600)
 await action('@pAll','');await action('@pBulk','');assert.ok($('#form [name=projectId]'))
 xp.mode='week';await navigate({page:'tasks'});assert.equal($$('[data-hour]').length,168)
 xp.mode='matrix';render();assert.equal($$('[data-a="@pQuad"]').length,4)
`))
test('TEST-057 Saran, tema, pratinjau obrolan, riwayat gulir, ikon dan filter', () =>
  app(String.raw`
 assert.equal(Object.keys(sourceThemes).length,5)
 const el=$('#compose');el.value='@';suggestCompose(el);assert.ok($('#suggestions button'))
 const value=$('#suggestions button').dataset.v;await action('@cSuggest',value);assert.equal(el.value,value+' ')
 $('#feed').scrollTop=75;const p=scrollNow();$('#feed').scrollTop=0;restoreScroll(p);assert.equal($('#feed').scrollTop,75)
 assert.match(richText('**Akun** @satu',true),/<mark>@satu/);assert.match(attachmentStrip({files:[{name:'a',data:'data:image/png;base64,YQ=='}]}),/cthumb/)
 await navigate({page:'inbox',inbox:'Terbaru'});assert.ok($('#recentQuery'))
`))
test('TEST-058 Cuaca rinci, satuan persisten, dua zona waktu dan simulasi', () =>
  app(String.raw`
 await navigate({page:'weather'});const raw=structuredClone(work().weather[0].raw);raw.timezone='Asia/Tokyo';raw.current.wind_direction_10m=30;raw.hourly.precipitation_probability=Array(168).fill(76)
 await wact('weather',{raw,name:'Uji'});assert.equal($$('[data-timezone]').length,2);assert.equal($$('.hourItem').length,24);assert.match($('.personal').textContent,/76% hujan/)
 await wact('settings',{unit:'fahrenheit'});assert.match($('.personal').textContent,/°F/);assert.ok($('.personal polyline'));assert.ok($('[data-a="@wGPS"]'))
`))
test('TEST-059 Koleksi, buka kembali, API media simulasi, PiP dan papan klip', () =>
  app(String.raw`
 state.page='media';render();assert.ok($('[data-a="@mUrl"]'));const m={owner:ID,id:'local',file:{name:'A.webm',size:55},url:'blob:example',urls:[],rotation:0,zoom:0,cues:[],time:17}
 media=[m];currentFile=m;rememberMedia(m);assert.equal(JSON.parse(stash.get(resumeKey(m))).time,17)
 closeItem(m);assert.equal(media.length,0);await action('@mUndo','');assert.equal(currentFile,m)
 const v=$('#stage video');let on=false;v.requestPictureInPicture=()=>on=true;await viewerAction('zPip');assert.equal(on,true)
 m.image={dataUrl:'local'};Photo.copyImageToClipboard=async()=>'unsupported';await assert.rejects(viewerAction('zCopy'))
 Photo.copyImageToClipboard=async()=>'image';await viewerAction('zCopy');assert.match($('#notice').textContent,/Disalin/)
`))

test('TEST-060 Sintesis atmosfer APP10 secara luring dan penghentian audio', async () => {
  const { OfflineAudioContext } = req('web-audio-engine')
  const { ambientAudio } = await import('../../src/ambient.mjs')
  for (const [atmosphere, profile] of [
    ['rain', 'ambient'],
    ['mist', 'score'],
    ['golden', 'focus']
  ]) {
    const ctx = new OfflineAudioContext(2, 16000, 16000)
    globalThis.window = {
      AudioContext: class {
        constructor() {
          return ctx
        }
      }
    }
    try {
      ambientAudio.ctx = null
      ambientAudio.start(atmosphere, profile, 0.3, false)
      const buf = await ctx.startRendering(),
        samples = buf.getChannelData(0)
      assert.ok(samples.some((v) => Math.abs(v) > 0.0001))
      assert.ok(samples.every(Number.isFinite))
      ambientAudio.stop()
      assert.equal(ambientAudio.activeNodes.length, 0)
      assert.equal(ambientAudio.isRunning, false)
    } finally {
      delete globalThis.window
    }
  }
})
test('TEST-061 Persetujuan GPS dan pembaruan berkala sintetis', () =>
  app(String.raw`
 let calls=0,device=0
 globalThis.navigator={geolocation:{getCurrentPosition:ok=>{device++;ok({coords:{latitude:12,longitude:12}})}}}
 globalThis.fetch=async url=>{calls++;assert.ok(url.includes('forecast'));return {ok:true,json:async()=>({...work().weather[0].raw,timezone:'UTC'})}}
 await navigate({page:'weather'});await action('@wGPS','');assert.equal(device,0);assert.equal(calls,0)
 await formAction({});assert.equal(calls,1);assert.equal(work().weather[0].name,'Lokasi perangkat')
 await action('@wAuto','');await formAction({});assert.ok(xp.auto.next>Date.now())
 await weatherFetch(work().weather[0],true);assert.equal(calls,2);assert.equal(work().weather.length,2)
 await action('@wAuto','');assert.equal(xp.auto,null)
`))
test('TEST-062 Lampiran ke koleksi, berkas buatan dan isolasi profil', () =>
  app(String.raw`
 const res=await act({op:'send',c:'launch',files:[{name:'a.webm',data:'data:video/webm;base64,YQ=='},{name:'b.webm',data:'data:video/webm;base64,Yg=='}]},false)
 let picked;openMedia=async files=>{picked=files[0]}
 await action('@cPreview',res.msg+':1');assert.equal(await picked.text(),'b')
 await vault('put','file1',{file:picked});const old=ID;ID='test2'
 assert.equal((await vault('getAll')).length,0);ID=old
 assert.equal((await vault('get','file1')).file.size,1)
 await vault('delete','file1');assert.equal((await vault('getAll')).length,0)
`))
test('TEST-063 Catatan ke tugas ke waktu ke lembar kerja, putar ulang dan isolasi', () =>
  app(String.raw`
 const note=one(work().notes,'rapat')
 await action('xLink','note:'+note.id);await formAction(Object.fromEntries(new FormData($('#form'))))
 const task=work().tasks[0];assert.equal(task.steps.length,3);assert.equal(task.steps[0].done,true)
 await action('xStart',task.id);await formAction(Object.fromEntries(new FormData($('#form'))))
 assert.equal(work().timer.taskId,task.id)
 volatile.users.find(x=>x.id===ID).pref.work2.timer.since-=5000
 await action('xEnd','');assert.ok(timeEntries()[0].seconds>=5)
 await timeExport('sheet');assert.ok(Object.values(editDoc.sheet.cells).includes(note.title))
 assert.equal(scope(volatile,'rio').docs.some(x=>x.id===editDoc.id),false)
 assert.equal(scope(volatile,'rio').me.work.tasks.length,0)
`))
test('TEST-064 Mode baca terpisah, pintasan dan draf percakapan', () =>
  app(String.raw`
 const original=state.c
 const message={op:'send',text:'Isi',c:'launch'}
 const root=command(volatile,'rio',{...message,key:uid()}).msg
 const child=command(volatile,'rio',{...message,root,key:uid()}).msg
 await act({op:'profile',theme:'dark',classicRead:true});assert.equal(document.body.dataset.theme,'dark')
 assert.equal(unread(msg(child)),false);assert.equal(unread(msg(root)),true)
 await act({op:'read',c:'launch'});assert.equal(threadLeft(view.msgs,root,ID,view.me),1)
 await navigate({page:'room',c:'launch',drawer:root});assert.equal(threadLeft(view.msgs,root,ID,view.me),0)
 await navigate({page:'room',c:original});const el=$('#compose');el.value='Draf **tetap**';el.dispatchEvent(new Event('input',{bubbles:true}))
 await action('previewMsg','');assert.equal($('#modal strong').textContent,'tetap');close()
 await navigate({page:'notes'});await action('back','');assert.equal($('#compose').value,'Draf **tetap**')
 document.body.dispatchEvent(new window.KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}));await Promise.resolve();assert.ok($('#matches'))
`))
test('TEST-065 Sunting anotasi, penolakan kuota dan perapian foto', () =>
  app(String.raw`
 const m={id:'sample',file:{name:'doc.pdf',size:42},marks:[{type:'note',pageNumber:1,text:'A'}],owner:ID}
 currentFile=m;await action('@mNote','0');await formAction({text:'Koreksi'})
 assert.equal(JSON.parse(stash.get(resumeKey(m))).marks[0].text,'Koreksi')
 stash.set=()=>{};m.marks[0].text='Lain';rememberMedia(m);assert.ok(m.warned)
 m.image={width:1600,height:900,dataUrl:'blob:sample'};cropWindow(m);assert.ok($('.cropBox'));assert.equal($('#form [name=ratio]').options.length,6)
`))

test('TEST-073 Buat kanal privat, undang dari daftar, arsip dan pemulihan di layar', () =>
  app(String.raw`
 await action('addchan','')
 assert.ok($('input[name=slug]'))
 await formAction({name:'Ruang bersama',private:'yes',slug:'tim satu',header:'Sasaran'})
 const id=state.c
 assert.equal(active().slug,'tim-satu');assert.equal(active().members.length,1)
 await action('members','');assert.ok($('#modal [data-a="@hInvite"]'))
 await action('@hInvite','')
 const inputEl=$('input[name=memberFilter]');inputEl.value='@rio';inputEl.dispatchEvent(new Event('input',{bubbles:true}))
 assert.equal($$('fieldset .tick').filter(l=>!l.hidden).length,1)
 $('input[value=rio]').checked=true
 await formAction({});assert.ok(active().members.includes('rio'))
 await postMessage('Rapat 09.00')
 await action('roommenu','');assert.ok($('#modal [data-a="@hArchive"]'))
 await action('@hArchive','');await formAction({})
 assert.equal(channel(id),undefined);assert.equal(state.team,'orbit')
 await action('workspaces','');assert.ok($('#modal [data-a="@hArchives"]'))
 await action('@hArchives','');assert.equal($('#modal [data-a="@hRestore"]').dataset.v,id)
 await action('@hRestore',id);await formAction({})
 assert.equal(state.c,id);assert.match($('#feed').textContent,/Rapat 09.00/)
`))
test('TEST-074 Favorit, DM, pencarian nama dan navigasi keyboard', () =>
  app(String.raw`
 await action('star','')
 assert.equal($$('#sidebar [data-v=launch]').length,1);assert.ok($('#sidebar [data-v=favorites]'))
 await action('fold','favorites');assert.ok(!$('#sidebar [data-v=launch]'))
 await action('fold','favorites')
 await action('search','')
 const q=$('#modal input[name=query]');q.value='@rio';q.dispatchEvent(new Event('input',{bubbles:true}))
 q.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))
 assert.equal(document.activeElement.dataset.a,'startDM')
 await action('startDM','rio');assert.equal(state.c,'dmrio')
 await action('star','');assert.equal($$('#sidebar [data-v=dmrio]').length,1)
 await action('workspaces','');assert.match($('#modal').textContent,/SO/)
`))
test('TEST-075 Lompatan #kanal dan @orang, salin kode, Markdown tanpa skrip', () =>
  app(String.raw`
 const fence=String.fromCharCode(96).repeat(3)
 const text='@rio #desain @baru <img onerror=alert(1)>\n\n'+fence+'js\n@rio #desain\n'+fence
 await postMessage(text)
 const copy=$$('#feed .copy').at(-1)
 assert.equal($$('.chatlink',copy).length,2);assert.equal($('pre .chatlink',copy),null)
 assert.equal($('img',copy),null);assert.equal($('mark',copy).textContent,'@baru')
 assert.equal($('[data-a=room]',copy).dataset.v,'design')
 const btnEl=$('.copycode',copy);assert.ok(btnEl)
 await action('@hCode','',btnEl)
 assert.match($('#modal textarea').value,/@rio #desain/);close()
 const direct=$('[data-a="@hDirect"]',copy)
 await action('@hDirect',direct.dataset.v,direct)
 assert.equal(active().id,'dmrio')
`))
test('TEST-076 Aktivitas utas, penyaringan peserta dan indikator mengetik terpisah', () =>
  app(String.raw`
 const r=await act({op:'send',c:'launch',text:'Rencana bulan ini'})
 await act({op:'send',c:'launch',root:r.msg,text:'Balasan terakhir'})
 await action('go','threads');await action('filter','Saya ikut')
 assert.match($('.threadbrief').textContent,/Balasan terakhir/)
 await action('thread',r.msg);assert.equal(state.drawer,r.msg)
 indicate({c:'launch',id:'rio',parent:''});assert.equal($('#typing').textContent,'')
 indicate({c:'launch',id:'rio',parent:r.msg});assert.match($('#typing').textContent,/Rio/)
 await postMessage('Setuju');assert.match($('#threadscroll').textContent,/Setuju/)
`))

test('TEST-087 Hari ini, tambah cepat, catat waktu, tutup otomatis dan urungkan', () =>
  app(String.raw`
 await openDayRoute(true)
 assert.equal(state.page,'today');assert.equal($$('.dayChart button').length,7)
 $('#quick').value='Susun laporan #kerja !tinggi'
 await action('xQuick','');const task=work().tasks[0]
 assert.equal(task.title,'Susun laporan');assert.equal(task.dueDate,today());assert.deepEqual(task.tags.join(),'kerja');assert.equal(task.priority,5)
 await action('@dTrack',task.id)
 assert.equal(work().timer.taskId,task.id);assert.ok($('.dayRun'))
 volatile.users.find(x=>x.id===ID).pref.work2.timer.since-=32000
 await action('xOpen',task.id)
 assert.ok($('.taskStrip'));close()
 await action('xDone',task.id)
 assert.equal(work().timer,null);assert.ok(work().entries[0].seconds>=32)
 const undo=$('.undoTime');assert.ok(undo)
 await action(undo.dataset.a,undo.dataset.v,undo)
 assert.equal(one(work().tasks,task.id).status,'todo');assert.equal(work().entries.length,1)
 await action('xOpen',task.id);await action('@dForTask',task.id)
 assert.equal(state.page,'time');assert.equal(timeEntries().length,1)
 await action('@dToggleGroup','');assert.match($('.timeGroup').textContent,/Susun laporan/)
 await action('xOpen',task.id);assert.match($('#modal').textContent,/Waktu tercatat/)
`))
test('TEST-088 Direktori modul, judul bahasa, pengaturan, navigasi dan tindakan Ctrl K', () =>
  app(String.raw`
 await action('go','today')
 await action('@dModules','weather')
 assert.equal($$('.moduleItem').length,9);assert.ok($('#mod-weather').open)
 await action('@dModule','notes');assert.equal(state.page,'notes')
 await action('search','');find('Valot')
 assert.ok($('#matches [data-v=time]'))
 await action('@dLanguage','');assert.equal(prefs().locale,'en')
 await action('go','today');assert.equal($('.dayTitle h1').textContent,'Today')
 await action('@dPreferences','');await formAction({locale:'id',theme:'dark',showCompleted:'yes'})
 assert.equal(document.body.dataset.theme,'dark')
 assert.equal(prefs().stopOnDone,false)
 await action('@dCalendar','')
 assert.equal(xp.mode,'month');assert.equal(state.page,'tasks')
 await action('@dDay',today());assert.equal(state.page,'time');assert.equal(xp.from,today())
`))
test('TEST-089 Cadangan Satu lewat dialog, sesi aktif dan tidak ada penimpaan saat batal', () =>
  app(String.raw`
 let out;downloadBlob=body=>out=JSON.parse(body)
 await action('@dBackup','')
 assert.equal(out.app,'satu');assert.equal(out.tasks.tasks.length,3)
 loadPlannerBackup(out)
 assert.ok($('#modal [data-a="@dReplace"]'));await formAction({})
 assert.equal(work().tasks.length,3)
 await action('@dClear','');await action('close','');assert.equal(work().tasks.length,3)
 await action('@dTrack','awal0');await action('@dTrack','awal1')
 assert.match($('#modal').textContent,/Ganti sesi/);await action('close','');assert.equal(work().timer.taskId,'awal0')
 await action('@dRename',work().timer.id);$('#form [name=title]').value='Sesi revisi'
 await formAction({});assert.equal(work().timer.title,'Sesi revisi')
 await action('@dStop',work().timer.id);assert.ok(!work().timer)
`))
test('TEST-090 Akses modul, filter cerdas, data sintetis dan hapus daftar terarah', () =>
  app(String.raw`
 await action('go','tasks');assert.ok($('.bucket.today'))
 await wact('task',{title:'Cek','list':'Tim','dueDate':Tick.getOffsetDateISO(-2)})
 xp.filter='today';render();assert.ok($('.bucket.overdue'))
 await action('xDict','lists:Tim');assert.ok($('#modal [data-a="@dDetach"]'))
 await action('@dDetach','lists:Tim');await formAction({})
 assert.equal(work().tasks[0].list,'Umum')
 const now=Date.now()
 await wact('entry',{title:'Konsultasi',start:new Date(now-90000).toISOString(),end:new Date(now).toISOString()})
 await action('search','');find('konsultasi')
 assert.ok($('#modal [data-a="@dSearchTime"]'))
 await action('@dSearchTime','Konsultasi');assert.equal(timeEntries().length,1)
 await action('@dToggleGroup','')
 assert.ok($('.timeGroup'));assert.ok($('.timeGroup [name=pickTime]'))
 const q=$('#timeQuery');q.value='zzz';q.dispatchEvent(new Event('input',{bubbles:true}))
 assert.equal(timeEntries().length,0)
 assert.equal(document.activeElement,$('#timeQuery'))
 await action('@dPreferences','');assert.ok($('#modal [data-a="@dSample"]'))
 await action('@dSample','');await action('@dSample','')
 const sample=work().entries.filter(e=>e.title.includes('[Demo]'))
 assert.equal(sample.length,1);assert.equal(sample[0].seconds,900);assert.equal(sample[0].billable,false)
`))

test('TEST-094 Artikel besar dibersihkan sebelum disimpan dan gambar mengikuti persetujuan', () =>
  app(String.raw`
  const raw='<section><style>'+'a'.repeat(330000)+'</style><p>Uji panjang</p><figure><a href="/wiki/Uji"><img src="//thumb.wikimedia.org/wikipedia/commons/thumb/x.png"></a></figure></section>'
  const n=prepareWiki({lang:'id',parse:{title:'Kopi',text:raw}})
  assert.ok(n.content.length<400)
  assert.doesNotMatch(mdHTML(n),/<img/)
  xp.allowImages=true
  await wact('reader',{images:true},'',false)
  const out=mdHTML(n)
  assert.match(out,/thumb\.wikimedia\.org/)
  assert.doesNotMatch(out,/SPHEREWIKIIMAGE/)
  assert.throws(()=>prepareWiki({parse:{title:'Besar',text:'a'.repeat(300001)}}),/300\.000/)
  assert.throws(()=>prepareWiki({parse:{title:'Besar',text:'a'.repeat(2000001)}}),/2 juta/)
  assert.throws(()=>prepareWiki({parse:{title:'Kosong',text:'<style>body{}</style>'}}),/tidak berisi/)
`))
test('TEST-095 Tanpa sinyal, batal, terima, abaikan peristiwa buatan dan baca mode aplikasi', () =>
  app(String.raw`
 await action('settings','')
 assert.ok($('[data-a="@dHealth"]'))
 await action('@dHealth','')
 assert.match($('#appHealth').textContent,/Belum terdeteksi/)
 await action('@dInstall','')
 assert.match($('#installResult').textContent,/dialog/)
 let prompted=0
 for(const outcome of ['dismissed','accepted']){
   const ev=new window.Event('beforeinstallprompt',{cancelable:true})
   ev.prompt=async()=>{prompted++};ev.userChoice=Promise.resolve({outcome})
   window.dispatchEvent(ev)
   await inspectApp()
   assert.equal(ev.defaultPrevented,true)
   assert.match($('#appHealth').textContent,/Siap dipasang/)
   await action('@dInstall','')
   assert.match($('#installResult').textContent,outcome==='accepted'?/diterima/:/dibatalkan/)
   assert.doesNotMatch($('#appHealth').textContent,/Terpasang/)
 }
 assert.equal(prompted,2)
 window.dispatchEvent(new window.Event('appinstalled'))
 assert.equal(installedHere,false)
 window.matchMedia=()=>({matches:true})
 await action('@dHealth','')
 assert.match($('#appHealth').textContent,/Terpasang/)
 assert.equal($('#modal [data-a="@dInstall"]'),null)
`))
test('TEST-096 Laporan cache parsial, lengkap dan jendela mandiri', () =>
  app(String.raw`
 let ready=4, via='cache'
 window.MessageChannel=class {
   constructor(){this.port1={close(){}}
     this.port2={send:data=>this.port1.onmessage({data})}}
 }
 window.navigator.serviceWorker={controller:{state:'activated',postMessage:(msg,[p])=>{
  assert.equal(msg,'sphere:readiness')
  p.send({ready,required:5,via})
 }}}
 await action('@dHealth','')
 assert.match($('#appHealth').textContent,/Belum siap luring/)
 ready=5
 via='unknown'
 window.matchMedia=()=>({matches:true})
 await action('@dReview','')
 const status=$('#appHealth').textContent
 for(const word of ['Cache lokal','5 / 5','Siap digunakan luring','Jendela mandiri'])assert.ok(status.includes(word))
`))

test('TEST-098 Uji ikon memerlukan URL awal, mode mandiri, serta navigasi baru', () =>
  app(String.raw`
 window.history.replaceState(null,'','/?uji=ikon')
 assert.equal(showDeviceCheck(),true)
 assert.ok(Number(stash.get(deviceCheckKey))>0)
 let type='navigate'
 window.performance.getEntriesByType=()=>[{type}]
 window.history.replaceState(null,'','/?source=launcher#/')
 assert.equal(freshAppLaunch(),false)
 window.matchMedia=()=>({matches:true})
 assert.equal(freshAppLaunch(),true)
 type='reload'
 assert.equal(freshAppLaunch(),false)
 type='back_forward'
 assert.equal(freshAppLaunch(),false)
 type='navigate'
 window.history.replaceState(null,'','/')
 assert.equal(freshAppLaunch(),false)
`))
test('TEST-099 Web Install memeriksa identitas manifes dan pembatalan', () =>
  app(String.raw`
 let next
 window.navigator.install=async()=>{if(next==='abort'){throw Object.assign(Error(),{name:'AbortError'})}return {manifestId:next}}
 await statusDialog()
 next='abort'
 await action('@dInstall')
 assert.match($('#installResult').textContent,/dibatalkan/)
 assert.equal(installedHere,false)
 next='http://localhost/other/'
 await action('@dInstall')
 assert.equal(installedHere,false)
 next='http://localhost/'
 await action('@dInstall')
 assert.equal(installedHere,true)
 assert.equal($('#modal [data-a="@dInstall"]'),null)
 assert.match($('#appHealth').textContent,/Terpasang/)
 assert.match($('#appHealth').textContent,/Belum tercatat/)
`))
const pipFixture = String.raw`
 document.body.insertAdjacentHTML('beforeend','<div id="stage"><video></video></div><p id="pipStatus"></p>')
 const v=$('#stage video')
 const status=()=>$('#pipStatus').textContent
 let playback=0
 Object.defineProperties(v,{paused:{value:false},readyState:{value:3},videoWidth:{value:640},currentTime:{get:()=>playback}})
 v.play=async()=>{}
 monitorPip(v)
 const tick=n=>{playback=n;v.dispatchEvent(new window.Event('timeupdate'))}
`
test('TEST-100 PiP ditolak, tidak tersedia atau tanpa elemen aktif', () =>
  app(
    pipFixture +
      String.raw`
 await togglePip(v,false)
 assert.match(status(),/tidak tersedia/)
 v.requestPictureInPicture=async()=>{throw Object.assign(Error(),{name:'NotAllowedError'})}
 await togglePip(v,false)
 assert.match(status(),/NotAllowedError/)
 assert.equal(pipVideo(),undefined)
 v.requestPictureInPicture=async()=>({width:400,height:225})
 await togglePip(v,false)
 assert.match(status(),/tidak terbuka/)
 assert.doesNotMatch(status(),/berjalan/)
 assert.equal(pipVideo(),undefined)
`
  ))
test('TEST-101 PiP video mengukur waktu saat aktif, mengabaikan lompatan lalu kembali', () =>
  app(
    pipFixture +
      String.raw`
 v.requestPictureInPicture=async()=>{document.pictureInPictureElement=v;return {width:320,height:180}}
 document.exitPictureInPicture=async()=>{document.pictureInPictureElement=null;v.dispatchEvent(new window.Event('leavepictureinpicture'))}
 await togglePip(v,false)
 assert.match(status(),/320 × 180/)
 tick(10);assert.doesNotMatch(status(),/berjalan/)
 tick(10.5);tick(11.25)
 assert.match(status(),/berjalan 1 dtk/)
 await togglePip(v,false)
 assert.match(status(),/Kembali ke pemutar/)
 assert.equal(pipVideo(),undefined)
`
  ))
test('TEST-102 PiP jendela memindahkan satu video dan memulihkannya saat jendela ditutup', () =>
  app(
    pipFixture +
      String.raw`
 const child=new window.EventTarget()
 child.innerWidth=480;child.innerHeight=270
 child.document=document.implementation.createHTMLDocument('PiP')
 child.close=()=>{child.closed=true}
 window.documentPictureInPicture={window:child,requestWindow:async()=>child}
 await togglePip(v,true)
 assert.equal(child.document.querySelector('video'),v)
 assert.equal($('#stage video'),null)
 tick(1.1)
 assert.match(status(),/480 × 270.*berjalan 1 dtk/)
 child.dispatchEvent(new window.Event('pagehide'))
 assert.equal($('#stage video'),v)
 assert.equal(child.document.querySelector('video'),null)
 assert.equal(pipVideo(),undefined)
 assert.match(status(),/Kembali ke pemutar/)
`
  ))
test('TEST-103 Mode uji PiP terpisah dari pembukaan film biasa', () =>
  app(String.raw`
 let parsed
 openMedia=async ([file])=>{parsed=currentFile={file,owner:ID}}
 render=()=>{}
 await action('@mFilm','0',document.createElement('button'))
 assert.equal(parsed.pipTest,undefined)
 await action('@dPipTest','')
 assert.equal(parsed.pipTest,true)
 assert.equal(parsed.loop,true)
 assert.match(parsed.file.name,/Fjord Dawn/)
 assert.equal(parsed.file.type,'video/webm')
`))

function simulatedDevice(mode = 'standalone', nav = 'navigate', via = 'cache') {
  return {
    prepareWindow(w) {
      w.history.replaceState(null, '', '/offline/?source=launcher#/')
      w.matchMedia = () => ({ matches: mode === 'standalone' })
      w.performance.getEntriesByType = () => [{ type: nav }]
      w.MessageChannel = class {
        constructor() {
          this.port1 = { close() {} }
          this.port2 = { send: (data) => this.port1.onmessage({ data }) }
        }
      }
      w.navigator.serviceWorker = {
        controller: { state: 'activated', postMessage: (_, [p]) => p.send({ ready: 5, required: 5, via }) }
      }
    }
  }
}
test('TEST-106 Laporan setelah navigasi mandiri, cache dan bukti penanda di IndexedDB', async () => {
  await app(
    String.raw`
 volatile=null
 await storage()
 await deviceRecord({run:'549621',started:Date.now()})
 await statusDialog()
 let status=$('#appHealth').textContent
 assert.match(status,/Jendela mandiri dari cache/)
 assert.match(status,/SIAP-549621/)
 assert.doesNotMatch(status,/hentikan server/)
 await deviceRecord({run:'549621',started:Date.now(),installed:true})
 await inspectApp()
 assert.match($('#appHealth').textContent,/BARU-549621/)
 await deviceRecord({run:'549621',started:Date.now()-1801000})
 await inspectApp()
 assert.doesNotMatch($('#appHealth').textContent,/549621/)
 apiDB.close()
 `,
    simulatedDevice()
  )
})
test('TEST-107 Tab, muat ulang dan akses jaringan tidak mengeluarkan label uji', async () => {
  for (const config of [
    simulatedDevice('tab'),
    simulatedDevice('standalone', 'reload'),
    simulatedDevice('standalone', 'navigate', 'network')
  ]) {
    await app(
      String.raw`
   volatile=null
   await storage()
   await deviceRecord({run:'153877',started:Date.now(),installed:true})
   await statusDialog()
   assert.doesNotMatch($('#appHealth').textContent,/153877|Label uji Windows|Jendela mandiri dari cache/)
   apiDB.close()
  `,
      config
    )
  }
})
test('TEST-108 Penanda uji hanya untuk halaman uji dan event buatan tidak mencatat instalasi', () =>
  app(String.raw`
 volatile=null
 await storage()
 window.history.replaceState(null,'','/offline/?uji=ikon')
 document.documentElement.dataset.run='621782'
 assert.equal(showDeviceCheck(),true)
 await preparingRun
 window.dispatchEvent(new window.Event('appinstalled'))
 assert.equal(await restoredRun(),'SIAP-621782')
 assert.equal(installedHere,false)
 await rememberInstall()
 assert.equal(await restoredRun(),'BARU-621782')
 window.history.replaceState(null,'','/offline/')
 assert.equal(startDeviceRun(),null)
 apiDB.close()
`))

test('TEST-109 Ruang chat, menu kaca, navigasi keyboard dan filter daftar', () =>
  app(String.raw`
 await action('room','dmrio')
 assert.ok($('.glassRoom .chatContact').textContent.includes('Rio Pratama'))
 assert.equal($('#chatPopup').hidden,true)
 await action('attach','')
 assert.equal($('#chatPopup').hidden,false)
 assert.equal($$('#chatPopup button').map(b=>b.textContent).join('/'),'Foto/Kamera/Berkas/GIF/Jadwalkan pertemuan/Bagikan dokumen/Buat tugas dari pesan')
 assert.equal($('#glassAdd').getAttribute('aria-expanded'),'true')
 document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))
 assert.equal(document.activeElement.textContent,'Kamera')
 document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 assert.equal($('#chatPopup').hidden,true)
 assert.equal(document.activeElement.id,'glassAdd')
 await action('@gFilter','Langsung')
 assert.ok($('#chatRows [data-v=dmrio]'))
 assert.ok(!$('#chatRows [data-v=launch]'))
 const find=$('#chatFind')
 find.value='nara'
 find.dispatchEvent(new Event('input',{bubbles:true}))
 assert.equal($$('#chatRows .chatRow').length,1)
 assert.equal($('#chatRows .chatRow').dataset.v,'dmnara')
`))
test('TEST-110 Kutipan langsung, pengiriman, kembali ke pesan asal dan penghapusan', () =>
  app(String.raw`
 await action('room','dmrio')
 await action('@gQuote','q10')
 assert.equal(chatQuoteId(),'q10')
 assert.ok($('.chatDraftRef'))
 const ta=$('#compose')
 ta.value='Uji ulang ruang chat'
 ta.dispatchEvent(new Event('input',{bubbles:true}))
 assert.ok($('.chatPill.ready'))
 await action('send','',$('[data-a=send]'))
 const sent=roots().at(-1)
 assert.equal(sent.quote,'q10')
 assert.equal(sent.text,'Uji ulang ruang chat')
 assert.equal(chatQuoteId(),'')
 assert.ok(!$('.chatDraftRef'))
 await action('@gFind','q10')
 assert.ok($('#m-q10.chatFlash'))
 await act({op:'delete',id:'q10'},false)
 render()
 const reply=document.getElementById('m-'+sent.id)
 assert.match(reply.textContent,/Pesan asal tidak tersedia/)
 assert.equal(reply.querySelector('.chatQuote'),null)
`))
test('TEST-111 Kutipan terpisah per percakapan dan utas', () =>
  app(String.raw`
 await action('room','dmrio')
 await action('@gQuote','q09')
 await action('room','launch')
 assert.equal(chatQuoteId(),'')
 await assert.rejects(act({op:'send',c:'launch',quote:'q09',text:'x'},false),/percakapan lain/)
 await action('room','dmrio')
 assert.equal(chatQuoteId(),'q09')
 await action('thread','q06')
 assert.ok($('.chatThreadCompose'))
 assert.equal(chatQuoteId(),'')
 await assert.rejects(act({op:'send',c:'dmrio',root:'q06',quote:'q09',text:'x'},false),/percakapan lain/)
 await action('@gQuote','q06')
 assert.equal(chatQuoteId(),'q06')
 await action('@gCancel','')
 assert.equal(chatQuoteId(),'')
 await action('closepanel','')
 assert.equal(chatQuoteId(),'q09')
`))
test('TEST-112 Bertemu menyiapkan kalender lokal, tidak otomatis mengirim pesan', () =>
  app(String.raw`
 await action('room','dmrio')
 const amount=view.msgs.length
 await action('attach','')
 await action('@gMeet','')
 await formAction({title:'Diskusi, tim',start:'2026-12-24T15:00',place:'Ruang 2'})
 assert.equal(view.msgs.length,amount)
 assert.ok($('.chatPill.ready'))
 assert.equal(pendingFile[0].name,'Undangan.ics')
 const calendar=new ICAL.Component(ICAL.parse(atob(pendingFile[0].data.split(',')[1])))
 const event=new ICAL.Event(calendar.getFirstSubcomponent('vevent'))
 assert.equal(event.summary,'Diskusi, tim')
 assert.equal(event.location,'Ruang 2')
 assert.equal(event.duration.toSeconds(),3600)
 assert.match($('#compose').value,/Diskusi, tim/)
`))
test('TEST-113 Daftar ponsel, kembali ke ruang, informasi, audio dan panggilan simulasi', () =>
  app(String.raw`
 matchMedia=()=>({matches:true})
 await action('room','dmrio')
 await action('@gList','')
 assert.ok($('.glassRoom.listOpen'))
 await action('room','dmnara')
 assert.ok(!$('.glassRoom.listOpen'))
 assert.match($('.chatContact').textContent,/Nara/)
 await action('roommenu','')
 await action('details','')
 assert.ok(!$('#modal').open)
 assert.ok($('.glassRoom.overlay .details'))
 await action('closepanel','')
 await act({op:'send',c:'dmnara',files:[{name:'Suara.webm',data:'data:audio/webm;base64,QQ=='}]},false)
 render(true)
 assert.equal($('.chatStack audio').hasAttribute('controls'),true)
 await action('call','video')
 assert.match($('#dlgtitle').textContent,/video simulasi/)
 close()
 await action('call','')
 assert.match($('#dlgtitle').textContent,/suara simulasi/)
`))

test('TEST-114 File, GIF, Kamera dan Foto menggunakan pemilih perangkat yang tepat', () =>
  app(String.raw`
 await action('room','dmrio')
 let picker
 window.HTMLInputElement.prototype.click=function(){picker=this}
 for(const [key,type,capture] of [['File','*/*',null],['Gif','image/gif',null],['Camera','image/*','environment'],['Photo','image/*',null]]){
 await action('attach','')
 picker=null
 await action('@g'+key,'')
 assert.ok($('#chatPopup').hidden)
 assert.equal(picker.type,'file')
 assert.equal(picker.accept,type)
 assert.equal(picker.getAttribute('capture'),capture)
 assert.equal(picker.multiple,!capture)
 }
 assert.equal(pendingFile,null)
`))
test('TEST-115 Rekaman simulasi bisa dibatalkan atau dipasang sebagai draf tanpa pengiriman', () =>
  app(String.raw`
 await action('room','dmrio')
 const amount=view.msgs.length
 await action('@gVoice','')
 assert.ok($('#modal [data-a="@gAudio"]'))
 close()
 let stopped=0
 window.navigator.mediaDevices={getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++}}]})}
 window.MediaRecorder=class {
   start(){this.state='recording';this.mimeType='audio/webm;codecs=opus'}
   stop(){
     this.state='inactive'
     this.ondataavailable({data:new window.Blob(['abc'])})
     this.onstop()
   }
 }
 await action('@gVoice','')
 assert.equal(chatCapture.rec.state,'recording')
 close()
 $('#modal').dispatchEvent(new Event('close'))
 assert.equal(chatCapture,null)
 assert.equal(pendingFile,null)
 assert.ok(stopped>0)
 await action('@gVoice','')
 await action('@gStop','')
 await new Promise(done=>window.setTimeout(done,40))
 assert.equal(chatCapture,null)
 assert.equal(pendingFile?.[0]?.name,'Suara.webm')
 assert.equal(pendingFile[0].data,'data:audio/webm;base64,YWJj')
 assert.equal(view.msgs.length,amount)
 assert.ok($('.chatPill.ready'))
`))

test('TEST-116 Pilih pesan, saring, buat tugas pribadi serta pertahankan draf dan kanal', () =>
  app(String.raw`
 await action('room','dmrio')
 const t=$('#compose')
 t.value='Draf tetap di sini'
 t.dispatchEvent(new Event('input',{bubbles:true}))
 const before=view.msgs.length
 await action('attach','')
 await action('@gPick','')
 const field=$('#taskFind')
 const search=text=>{field.value=text;field.dispatchEvent(new Event('input',{bubbles:true}))}
 search('tidak-ada-zzzz')
 assert.equal($('#taskNoMatch').hidden,false)
 search('TIM NANTI SORE')
 assert.equal($('#taskNoMatch').hidden,true)
 assert.equal($$('#taskPickRows button:not([hidden])').length,1)
 assert.equal($('#taskPickRows button:not([hidden])').dataset.v,'q09')
 await action('@gTask','q09')
 assert.equal($('#modal [name=title]').value,msg('q09').text)
 await formAction({title:'Susun bahan diskusi',dueDate:'2026-12-25'})
 assert.equal(view.msgs.length,before)
 assert.equal(state.page,'room')
 assert.equal(state.c,'dmrio')
 assert.equal($('#compose').value,'Draf tetap di sini')
 assert.equal(chatWork()[0].source,'msg:q09')
 assert.equal(chatWork()[0].dueDate,'2026-12-25')
 assert.match($('#m-q09 .chatLinked').textContent,/Susun bahan diskusi/)
 assert.equal($('.roomTasks b').textContent,'1')
 await action('@gTasks','')
 assert.match($('#modal').textContent,/Susun bahan diskusi/)
`))
test('TEST-117 Satu tugas per sumber, status selesai dan penyaringan antarpercakapan', () =>
  app(String.raw`
 await action('room','dmrio')
 await action('@gTask','q09')
 await formAction({title:'Siapkan laporan'})
 const id=chatWork()[0].id
 await action('@gTask','q09')
 assert.equal($('#modal [data-a=xSource]').dataset.v,'msg:q09')
 assert.equal(chatWork().length,1)
 await action('xDone',id)
 assert.match($('#m-q09 .chatLinked').textContent,/Selesai/)
 assert.ok(!$('.roomTasks b'))
 await action('room','dmnara')
 assert.equal(chatWork().length,0)
 await assert.rejects(action('@gTask','q09'),/percakapan lain/)
 await action('room','dmrio')
 await action('xTrash',id)
 assert.equal(chatWork().length,0)
 await action('@gTask','q09')
 assert.match($('#dlgtitle').textContent,/Pulihkan/)
 assert.equal(chatWork().length,0)
 await formAction({})
 assert.equal(chatWork().length,1)
 assert.equal(chatWork()[0].id,id)
`))
test('TEST-118 Navigasi MRDN, balasan terintegrasi dan pemilihan jenis panggilan', () =>
  app(String.raw`
 await action('room','dmrio')
 assert.ok($('.chatIndex .chatBrand'))
 assert.equal($('.conversation nav'),null)
 assert.ok($('#m-q10 .chatBody .chatQuote'))
 assert.ok($('#m-q10 .chatBody .chatText'))
 assert.equal($$('#chatPopup .chatMedia button').length,4)
 assert.equal($$('#chatPopup .chatShortcuts button').length,3)
 await action('@gCall','')
 assert.equal($$('#modal [data-a=call]').length,2)
 assert.match($('#modal').textContent,/Video simulasi/)
 assert.equal($('#modal [data-v=video]').dataset.a,'call')
`))
test('TEST-119 Anotasi tugas menjaga posisi baca dan ujung percakapan', () =>
  app(String.raw`
 await action('room','dmrio')
 const proto=window.HTMLElement.prototype
 Object.defineProperty(proto,'scrollHeight',{configurable:true,get(){return this.id==='feed'?1000+(this.querySelector('.chatLinked')?60:0):0}})
 Object.defineProperty(proto,'clientHeight',{configurable:true,get(){return this.id==='feed'?600:0}})
 $('#feed').scrollTop=400
 await action('@gTask','q09')
 await formAction({title:'Siapkan bahan'})
 assert.equal($('#feed').scrollTop,1060)
 $('#feed').scrollTop=157
 await action('@gTask','q06')
 await formAction({title:'Cek revisi'})
 assert.equal($('#feed').scrollTop,157)
`))

test('TEST-122 Seluruh halaman dan tiga editor tetap terhubung dengan navigasi dan tema MRDN', () =>
  app(String.raw`
 // jsdom lacks innerText. Only the text count in the writer depends on it.
 if(!('innerText' in window.HTMLElement.prototype))
   Object.defineProperty(window.HTMLElement.prototype,'innerText',{get(){return this.textContent},configurable:true})
 await act({op:'profile',theme:'dark'})
 for(const page of ['today', 'room','inbox','threads','saved','docs','books', ...personalPages]){
   await navigate({page})
   assert.equal(document.body.dataset.module,page)
   assert.equal(document.body.dataset.theme,'dark')
   assert.ok($('main > .top') && $('#sidebar nav [aria-current="page"]'),page)
   assert.equal(document.body.classList.contains('chatPage'),page==='room')
   if(page==='room')assert.ok($('.glassRoom .chatInput'))
   else assert.ok($('.view h1'),page)
 }
 for(const [kind,sel] of [['writer','#writer'],['presentation','#previewSlide'],['spreadsheet','#grid']]){
   const d=view.docs.find(x=>x.kind===kind)
   assert.ok(d,kind)
   await navigate({page:'editor',doc:d.id})
   assert.ok($(sel),kind)
   assert.equal($('.officeTabs [aria-pressed=true]').dataset.v,d.id)
   assert.equal($('#sidebar nav [aria-current="page"]').dataset.v,'docs')
 }
`))

test('TEST-123 Kontras aksen impor, tema sumber dan pemulihan palet setelah berganti tema', () =>
  app(String.raw`
 const style=document.body.style
 const colorMeta=document.createElement('meta')
 colorMeta.name='theme-color'
 document.head.append(colorMeta)
 const value=name=>style.getPropertyValue('--'+name)
 work().prefs=prefs()
 for(const color of ['#ffffff','#ffff00','#777777','#00ccaa','#010102']){
   work().prefs.accent=color
   view.me.theme='dark'
   applyTheme()
   assert.equal(colorMeta.content,'#191928')
   assert.equal(work().prefs.accent,color)
   const lum=hex=>hex.slice(1).match(/../g).reduce((v,n,i)=>{
     const c=parseInt(n,16)/255
     return v+[.2126,.7152,.0722][i]*(c<.04045?c/12.92:((c+.055)/1.055)**2.4)
   },0)
   assert.ok(1.05/(lum(value('a'))+.05)>4.5,color)
   assert.ok((lum(value('active'))+.05)/(lum('#302e46')+.05)>4.5,color)
 }
 work().prefs.accent=''
 for(const [key,t] of Object.entries(sourceThemes)){
   view.me.theme=key
   applyTheme()
   assert.equal(value('rail'),t.sidebarBg)
   assert.equal(value('railText'),t.sidebarText)
   assert.equal(document.body.dataset.theme,t.isDark?'dark':key)
 }
 for(const theme of ['iris','mint','rose','blue','system']){
   view.me.theme=theme
   applyTheme()
   assert.equal(document.body.dataset.theme,theme)
   assert.equal(colorMeta.content,'#f6f6fc')
   for(const token of ['rail','railText','active','a','bg']) assert.equal(value(token),'')
 }
`))

test('TEST-124 Tab aktif yang terpotong terlihat kembali tanpa menggeser halaman', () =>
  app(String.raw`
 await navigate({page:'time'})
 const activeTab=$('.xpills [aria-pressed=true]'), strip=activeTab.closest('.xpills')
 assert.equal(activeTab.dataset.v,'time')
 Object.defineProperty(strip,'clientWidth',{value:280})
 Object.defineProperty(strip,'scrollWidth',{value:510})
 strip.getBoundingClientRect=()=>({left:14,right:294})
 activeTab.getBoundingClientRect=()=>({left:275,right:350,width:75})
 $('.view').scrollTop=120
 revealGlassTabs()
 assert.ok(strip.scrollLeft>56 && strip.scrollLeft<260)
 assert.equal($('.view').scrollTop,120)
 activeTab.getBoundingClientRect=()=>({left:52,right:127,width:75})
 const x=strip.scrollLeft
 revealGlassTabs()
 assert.equal(strip.scrollLeft,x)
`))

test('TEST-125 Launcher, ikon, semua modul, pintasan kontekstual dan riwayat', () =>
  app(String.raw`
 await navigate({page:'tools'})
 assert.equal($$('#appGrid [data-tile]').length,12)
 assert.ok($('.desktopDock') && $('.mobileDock') && $('#mrdnRefraction'))
 for(const name of deskIcons)assert.ok(icons[name],name)
 for(const k of deskKeys) {
  const tile=$('[data-tile="'+k+'"]')
  assert.equal($('.tileOpen',tile).dataset.v,k)
  await action('@lFlip',k)
  assert.ok($('.tileFront',tile).hasAttribute('inert')&&!$('.tileBack',tile).hasAttribute('inert'))
  await action('@lDetails',k)
  assert.ok($('#modal.appDetail button.primary'))
  for(const [a,i] of deskModules[k][5])assert.ok(icons[i],k+' '+i)
  await action('go',k)
  assert.equal(document.body.dataset.module,k)
  assert.equal(desk.recent[0],k)
  assert.equal($('.deskBar [data-a=back]').disabled,false)
  await action('back')
  assert.equal(state.page,'tools')
 }
 assert.equal(desk.recent.length,deskKeys.length)
`))

test('TEST-126 Favorit, dock penuh, ganti sematan dan urutan Terakhir', () =>
  app(String.raw`
 await navigate({page:'tools'})
 await action('@lFavorite','habits')
 await action('@lFilter','favorite')
 assert.equal($$('#appGrid .appTile').length,1)
 assert.equal($('#appGrid .appTile').dataset.tile,'habits')
 await action('@lPin','habits')
 assert.ok($('.desktopDock [data-v=habits]'))
 await action('@lPin','projects')
 assert.ok($('#modal [name=old]'))
 await formAction({old:'today'})
 assert.equal(desk.pins.length,8)
 assert.ok(desk.pins.includes('projects')&&!desk.pins.includes('today'))
 await navigate({page:'weather'})
 await navigate({page:'habits'})
 await navigate({page:'tools'})
 await action('@lFilter','recent')
 assert.equal($('#appGrid .appTile').dataset.tile,'habits')
 assert.ok($('.desktopDock [data-v=weather]'))
 assert.equal($$('.desktopDock [data-v=habits]').length,1)
`))

test('TEST-127 Kartu kustom, posisi, tata letak dan pemulihan preferensi per profil', () =>
  app(String.raw`
 await navigate({page:'tools'})
 await action('@lEdit','reader')
 await formAction({icon:'Star',color:'teal',pos:'0',favorite:'yes'})
 await action('@lLayout','icons')
 deskUser=null;desk=deskDefault();render()
 assert.equal($('[data-tile]').dataset.tile,'reader')
 assert.ok($('.launchGrid.icons'))
 assert.equal(desk.custom.reader.icon,'Star')
 assert.equal(desk.custom.reader.color,'teal')
 assert.equal(desk.favorites[0],'reader')
 const before=deskKey(),user=ID
 ID='profil-kedua';prepareDesktop()
 assert.notEqual(before,deskKey())
 assert.equal(desk.view,'cards')
 assert.equal(desk.favorites.length,0)
 ID=user;render()
 assert.equal(desk.order[0],'reader')
 const d=deskRead({order:['room','room','bad'],pins:['bad'],mode:'bad',custom:{tasks:{icon:'invalid',color:'teal'}},blur:400})
 assert.equal(d.order.length,12)
 assert.equal(d.mode,'liquid')
 assert.equal(d.pins.length,0)
 assert.equal(d.blur,40)
 assert.ok(!d.custom.tasks)
`))

test('TEST-128 Bahan navigasi, ringkasan, aksen dan tema sesuai zona waktu', () =>
  app(String.raw`
 await navigate({page:'tools'})
 for(const mode of ['off','frosted','solid','liquid']){
  await action('@lDesign','')
  await formAction({theme:'schedule',mode,zone:'UTC',wall:'mist',accent:'teal',blur:'12',wfocus:'yes',layout:'icons'})
  assert.equal(document.body.dataset.glass,mode)
  assert.equal(document.body.dataset.wall,'mist')
  assert.equal(document.body.style.getPropertyValue('--deskBlur'),'12px')
  assert.equal($$('.widgets .miniPanel').length,1)
  assert.ok($('.focusPanel'))
  assert.equal(view.me.theme,'schedule')
  assert.equal(desktopAccent(),deskColors.teal[1])
 }
 const early=new Date('2026-12-24T05:59:00Z')
 assert.equal(scheduledTheme(early),'dark')
 assert.equal(scheduledTheme(new Date('2026-12-24T06:00:00Z')),'iris')
 assert.equal(scheduledTheme(new Date('2026-12-24T18:00:00Z')),'dark')
 desk.zone='Asia/Pontianak'
 assert.equal(scheduledTheme(early),'iris')
`))

test('TEST-129 Catat cepat menyimpan tugas dan catatan tanpa pindah modul', () =>
  app(String.raw`
 await navigate({page:'projects'})
 await action('@lCapture','')
 await formAction({type:'task',title:'Jadwalkan kunjungan #klien',body:'Lantai 2',dueDate:today()})
 const task=work().tasks.find(t=>t.title.includes('Jadwalkan kunjungan'))
 assert.ok(task.tags.includes('klien'))
 assert.equal(task.dueDate,today())
 assert.equal(task.description,'Lantai 2')
 await action('@lCapture','note')
 assert.equal($('#modal [name=type]:checked').value,'note')
 await formAction({type:'note',title:'Rangkuman diskusi',body:'Agenda tim'})
 assert.ok(work().notes.some(n=>n.title==='Rangkuman diskusi'&&n.content==='Agenda tim'))
 assert.equal(state.page,'projects')
`))

test('TEST-130 Timer fokus beranda dan Waktu mengelola sesi yang sama', () =>
  app(String.raw`
 await navigate({page:'tools'})
 await action('@lFocus','')
 const id=work().timer.id
 assert.ok(id && $('.focusPanel .liveCounter'))
 assert.equal(work().timer.mode,'focus')
 await action('xPause','')
 assert.equal(work().timer.paused,true)
 await navigate({page:'time'})
 assert.equal(work().timer.id,id)
 await action('xPause','')
 assert.equal(work().timer.paused,false)
 await navigate({page:'tools'})
 const elapsedSession=volatile.users.find(x=>x.id===ID).pref.work2.timer
 elapsedSession.since-=5000
 work().timer.since=elapsedSession.since
 await action('@lEnd','')
 assert.ok(!work().timer)
 assert.ok(timeEntries()[0].seconds>=5)
 assert.ok($('.focusPanel .startFocus'))
 const count=timeEntries().length
 await action('@lFocus','')
 Object.assign(work().timer,{ms:0,paused:true})
 await action('@lEnd','')
 assert.ok($('#modal').open && $('#modal').textContent.includes('Batalkan sesi'))
 await formAction({})
 assert.ok(!work().timer)
 assert.equal(timeEntries().length,count)
`))

test('TEST-131 Kategori, pencarian perintah, panel detail dan kalender Tugas', () =>
  app(String.raw`
 await navigate({page:'tools'})
 const category=$('#categoryFilter')
 category.value='Komunikasi'
 category.dispatchEvent(new window.Event('change',{bubbles:true}))
 assert.equal($$('#appGrid .appTile').length,2)
 await action('search','')
 find('proyek')
 assert.ok($('#matches button[data-v=projects]'))
 find('Catat cepat')
 assert.ok($('#matches button[data-a="@lCapture"]'))
 close()
 await action('@lFilter','all')
 await action('@lDetails','tasks')
 assert.ok($('#modal [data-a="@lView"][data-v=month]'))
 await action('@lView','month')
 assert.equal(state.page,'tasks')
 assert.ok($('.xcal'))
`))
