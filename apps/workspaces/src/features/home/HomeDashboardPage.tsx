import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Activity, ArrowRight, BookOpen, Briefcase, CalendarDays, CheckSquare, ClipboardCheck, CloudSun, Ellipsis, FileText, FolderKanban, GraduationCap, Heart, LayoutGrid, ListChecks, ListFilter, List as ListIcon, MessageCircle, NotebookPen, Palette, Pause, Play, Plus, RotateCcw, SlidersHorizontal, Star, Timer, Users, Wallet, Image, X, type LucideIcon } from "lucide-react";
import { AppShell } from "@/app/app-shell";
import { IS_MRDN, MRDN_NATIVE_URL, PRODUCT_NAME } from "@/core/product";
import { getRaw, setRaw } from "@/core/rawStorage";
import { useProfil } from "@/lib/profile";
import { tasksQuery } from "@/lib/data";
import "./home.css";

type Tile = { id: string; title: string; desc: string; category: string; icon: LucideIcon; color: string; to: string; native?: boolean };
const tile = (id: string,title: string,desc: string,category: string,icon: LucideIcon,color: string,to: string,native=false): Tile => ({id,title,desc,category,icon,color,to,native});
const personal = [
  tile("messages","Pesan","Chat dan kanal","Komunikasi",MessageCircle,"#2388ca","/pesan",true),
  tile("tasks","Tugas","Daftar dan papan","Produktivitas",ListChecks,"#7952d5","/tugas",true),
  tile("documents","Dokumen","Teks, tabel dan slide","Pustaka",FileText,"#2288db","/dokumen",true),
  tile("notes","Catatan","Catatan dan ide","Pustaka",NotebookPen,"#d89830","/catatan",true),
  tile("today","Hari ini","Agenda harian","Produktivitas",CalendarDays,"#cc5b82","/",true),
  tile("time","Waktu","Fokus dan laporan","Produktivitas",Timer,"#e17b50","/waktu",true),
  tile("projects","Proyek","Proyek pribadi","Produktivitas",FolderKanban,"#199b9a","/proyek",true),
  tile("habits","Kebiasaan","Rutinitas harian","Produktivitas",Activity,"#1e9b82","/kebiasaan",true),
  tile("life","Kehidupan","Keluarga dan personal","Kehidupan",Heart,"#7967ce","/personal-life-management"),
  tile("reading","Bacaan","Artikel dan koleksi","Pustaka",BookOpen,"#c95b92","/bacaan",true),
  tile("files","Berkas","Foto, PDF dan media","Pustaka",Image,"#169baf","/berkas",true),
  tile("weather","Cuaca","Prakiraan tersimpan","Kehidupan",CloudSun,"#238ead","/modul?m=weather",true),
  tile("learning","Pendidikan","Pengetahuan dan belajar","Kehidupan",GraduationCap,"#6d67d8","/knowledge-and-learning"),
  tile("creative","Kreatif","Studio produksi media","Kehidupan",Palette,"#bc6ac3","/creative-workspace-and-media-production"),
  tile("family","Keluarga","Rumah dan komunitas","Kehidupan",Users,"#2f9d94","/family-and-community"),
];
const business = [
  tile("clients","Klien","Hub dan relasi klien","Konsultasi",Users,"#2388ca","/klien"),
  tile("tasks","Tugas","Prioritas dan tenggat","Produktivitas",ListChecks,"#7952d5","/task-manager"),
  tile("documents","Dokumen","Arsip digital","Operasional",FileText,"#2288db","/documents"),
  tile("notes","Catatan","Dokumentasi kerja","Operasional",NotebookPen,"#d89830","/notes"),
  tile("calendar","Agenda","Pertemuan dan jadwal","Produktivitas",CalendarDays,"#cc5b82","/calendar"),
  tile("time","Waktu","Jam kerja proyek","Produktivitas",Timer,"#e17b50","/time-tracker"),
  tile("projects","Proyek","Eksekusi dan monitoring","Konsultasi",FolderKanban,"#199b9a","/proyek"),
  tile("finance","Keuangan","Perencanaan dan analitik","Keuangan",Wallet,"#1e9b82","/financial-planning"),
  tile("deliverables","Deliverables","Serah terima klien","Konsultasi",ClipboardCheck,"#7967ce","/deliverable-manager"),
  tile("research","Riset","Kajian dan referensi","Konsultasi",BookOpen,"#c95b92","/research-manager"),
  tile("approvals","Persetujuan","Alur persetujuan","Operasional",CheckSquare,"#169baf","/approval-manager"),
  tile("collab","Kolaborasi","Ruang kerja tim","Komunikasi",MessageCircle,"#238ead","/collaboration"),
  tile("executive","Ringkasan eksekutif","Klien, proyek dan kinerja","Konsultasi",Briefcase,"#495b94","/executive-dashboard"),
];
const apps = IS_MRDN ? personal : business;
type Preferences = { favorites: string[]; recent: string[]; widgets: string[]; view: "cards"|"icons"; wallpaper: boolean; minutes: number; remaining: number; end: number | null };
const defaultPrefs: Preferences = { favorites:[], recent:[], widgets:["agenda","focus","weather"], view:"cards", wallpaper:true, minutes:25,remaining:1500,end:null };
const key = "sphere-home-v1-" + PRODUCT_NAME;
function readPrefs(): Preferences { try { const p=JSON.parse(getRaw(key)||"null"); if(p&&typeof p==="object") return {...defaultPrefs,...p, favorites:Array.isArray(p.favorites)?p.favorites:[], recent:Array.isArray(p.recent)?p.recent:[], widgets:Array.isArray(p.widgets)?p.widgets:defaultPrefs.widgets}; } catch {} return defaultPrefs; }
type Agenda = { title: string; date: string; done: boolean };
type StudioSummary = { name?: string; tasks: Agenda[]; ready: boolean };
function readStudio(): Promise<StudioSummary> {
  return new Promise((resolve)=>{ const empty={tasks:[],ready:false}; try {
    const id=localStorage.getItem("spherelocal-v1:id")||"ayu";
    const req=indexedDB.open("SphereStudioLocal-v1",1);
    req.onupgradeneeded=()=>{req.transaction?.abort();resolve(empty)};
    req.onerror=()=>resolve(empty);
    req.onsuccess=()=>{const db=req.result; if(!db.objectStoreNames.contains("work")){db.close();resolve(empty);return;}
      const r=db.transaction("work","readonly").objectStore("work").get("root");
      r.onerror=()=>{db.close();resolve(empty)};
      r.onsuccess=()=>{try { const user=r.result?.users?.find((u:any)=>u.id===id); const tasks=user?.pref?.work2?.tasks||[];
        resolve({name:user?.name,ready:!!user,tasks:tasks.filter((t:any)=>!t.deleted&&t.dueDate).map((t:any)=>({title:t.title,date:t.dueDate,done:t.status==="done"}))});
      } catch {resolve(empty)} finally {db.close()} };
    };
  } catch {resolve(empty)} });
}
function dateParts(now:number) { const tz=getRaw("aio_region_timezone")||"UTC+07:00";const m=tz.match(/^UTC([+-])(\d\d):(\d\d)$/);const n=new Date(now+(m?(m[1]==="+"?1:-1)*(Number(m[2])*60+Number(m[3]))*60000:0));const h=n.getUTCHours();return { greeting: h<11?"pagi":h<15?"siang":h<18?"sore":"malam",date:n.toISOString().slice(0,10),display:new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(n),time:new Intl.DateTimeFormat("id-ID",{hour:"2-digit",minute:"2-digit",hour12:getRaw("aio_time_format")==="12h",timeZone:"UTC"}).format(n)}; }
const href=(nativePath:string)=>MRDN_NATIVE_URL+"#"+nativePath;
export function HomeDashboardPage() {
  const {profile}=useProfil();
  const [pref,setPref]=useState(readPrefs),[now,setNow]=useState(Date.now),[tab,setTab]=useState<"all"|"favorite"|"recent">("all"),[category,setCategory]=useState(""),[custom,setCustom]=useState(false),[menu,setMenu]=useState<string|null>(null),[studio,setStudio]=useState<StudioSummary>({tasks:[],ready:false});
  const tasks=useQuery({...tasksQuery,enabled:!IS_MRDN});
  useEffect(() => {
    let handle: number;
    const tick = () => {
      window.clearTimeout(handle);
      if (document.hidden) return;
      const time = Date.now();
      setNow(time);
      const step = pref.end && pref.end > time ? 1000 : 60000;
      handle = window.setTimeout(tick, step - time % step);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(handle);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [pref.end]);

  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: Event) => {
      if (!(event.target instanceof Element && event.target.closest(".home-tile-menu,.home-tile-more"))) setMenu(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      document.querySelector<HTMLButtonElement>('.home-tile-more[aria-expanded="true"]')?.focus();
      setMenu(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  useEffect(()=>{setRaw(key,JSON.stringify(pref))},[pref]);
  useEffect(()=>{if(!IS_MRDN)return;let active=true;const refresh=()=>{void readStudio().then(v=>{if(active)setStudio(v)})};refresh();window.addEventListener("focus",refresh);return ()=>{active=false;window.removeEventListener("focus",refresh)}},[]);
  const minute = Math.floor(now / 60000);
  const dates = useMemo(() => dateParts(minute * 60000), [minute]);
  const agenda=useMemo(()=>IS_MRDN?studio.tasks:(tasks.data??[]).filter(t=>t.tenggat).map(t=>({title:t.judul,date:t.tenggat!.slice(0,10),done:t.status==="selesai"})),[studio.tasks,tasks.data]);
  const due=agenda.filter(t=>t.date<=dates.date&&(!t.done||t.date===dates.date));const done=due.filter(t=>t.done).length;const left=due.length-done;const next=due.find(t=>!t.done);
  const remaining=pref.end===null?pref.remaining:Math.max(0,Math.ceil((pref.end-now)/1000));const running=pref.end!==null&&remaining>0;
  const timerText=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");
  function update(p:Partial<Preferences>){if (p.end) setNow(Date.now());setPref(v=>({...v,...p}))}
  function mark(id:string){setPref(v=>({...v,recent:[id,...v.recent.filter(x=>x!==id)].slice(0,24)}))}
  function favorite(id:string){setPref(v=>({...v,favorites:v.favorites.includes(id)?v.favorites.filter(x=>x!==id):[...v.favorites,id]}));setMenu(null)}
  const shown=(tab==="recent"?pref.recent.map(id=>apps.find(a=>a.id===id)).filter((a):a is Tile=>!!a):apps).filter(a=>(tab!=="favorite"||pref.favorites.includes(a.id))&&(!category||a.category===category));
  return <AppShell title="Beranda" subtitle="">
    <section className={"sphere-home "+(pref.wallpaper?"sphere-home-wall":"")}>
      <div className="sphere-home-inner">
        <div className="sphere-home-welcome">
          <div><h1>Selamat {dates.greeting}, {(IS_MRDN?studio.name||profile.name:profile.name).split(" ")[0]}</h1><p>{dates.display} · {dates.time}</p></div>
          <button className="home-pill home-custom" onClick={()=>setCustom(v=>!v)} aria-expanded={custom}><SlidersHorizontal size={19}/> <span>Sesuaikan</span></button>
        </div>
        {custom&&<div className="home-custom-panel"><div className="home-custom-head"><h2>Sesuaikan Beranda</h2><button aria-label="Tutup pengaturan" onClick={()=>setCustom(false)}><X size={20}/></button></div>
          <div className="home-custom-controls">{[["agenda","Agenda hari ini"],["focus","Sesi fokus"],["weather","Cuaca (demo)"]].map(([id,label])=><label key={id}><input type="checkbox" checked={pref.widgets.includes(id)} onChange={()=>update({widgets:pref.widgets.includes(id)?pref.widgets.filter(x=>x!==id):[...pref.widgets,id]})}/>{label}</label>)}<label><input type="checkbox" checked={pref.wallpaper} onChange={()=>update({wallpaper:!pref.wallpaper})}/>Wallpaper Aurora</label><label>Durasi fokus <select value={pref.minutes} onChange={e=>update({minutes:Number(e.target.value),remaining:Number(e.target.value)*60,end:null})}>{[15,25,40,50].map(n=><option key={n} value={n}>{n} menit</option>)}</select></label></div>
        </div>}
        {!!pref.widgets.length&&<div className="home-widgets">
          {pref.widgets.includes("agenda")&&<article className="home-widget"><div className="home-widget-head"><span><CalendarDays size={21}/> Agenda hari ini</span>{IS_MRDN?<a className="home-icon-btn" title="Tugas baru" aria-label="Tugas baru" href={href("/tugas?new=1")}><Plus size={20}/></a>:<Link className="home-icon-btn" title="Kelola tugas" aria-label="Kelola tugas" to="/task-manager"><Plus size={20}/></Link>}</div>
            <div className="home-agenda"><div className="home-ring" style={{"--progress":(due.length?done/due.length:0)*360+"deg"} as React.CSSProperties}><strong>{done}<small>/{due.length}</small></strong></div><div className="home-agenda-text"><b>{IS_MRDN&&!studio.ready?"Agenda Studio":left?left+" tugas tersisa":done?"Semua selesai":"Agenda kosong"}</b>{IS_MRDN?<a href={href("/")}>{next?.title||"Buka agenda"}</a>:<Link to="/task-manager">{next?.title||"Lihat tugas"}</Link>}</div></div>
          </article>}
          {pref.widgets.includes("focus")&&<article className="home-widget"><div className="home-widget-head"><span><Timer size={21}/> Sesi fokus</span><button title="Reset sesi" className="home-icon-btn" onClick={()=>update({remaining:pref.minutes*60,end:null})}><RotateCcw size={18}/></button></div><div className="home-focus"><div><b>{timerText}</b><p>{remaining===0?"Sesi selesai":"Pomodoro · Beranda"}</p></div><button className="home-play" aria-label={running?"Jeda fokus":"Mulai fokus"} onClick={()=>running?update({remaining,end:null}):update({remaining:remaining||pref.minutes*60,end:Date.now()+(remaining||pref.minutes*60)*1000})}>{running?<Pause size={22} fill="currentColor"/>:<Play size={22} fill="currentColor"/>}</button></div></article>}
          {pref.widgets.includes("weather")&&<article className="home-widget home-weather"><div className="home-widget-head"><span><CloudSun size={22}/> Jakarta</span></div><div><b>28°C</b><p>Berawan sebagian · Demo</p></div></article>}
        </div>}
        <div className="home-app-heading"><div className="home-app-heading-left"><h2>Aplikasi</h2><div className="home-pill home-tabs">{([["all","Semua"],["favorite","Favorit"],["recent","Terakhir"]] as const).map(([v,t])=><button key={v} aria-pressed={tab===v} onClick={()=>setTab(v)}>{t}</button>)}</div></div><div className="home-app-controls"><label className="home-pill home-category"><ListFilter size={17}/><select aria-label="Kategori aplikasi" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Semua kategori</option>{[...new Set(apps.map(a=>a.category))].map(c=><option key={c}>{c}</option>)}</select></label><div className="home-pill home-tabs"><button aria-label="Kartu" aria-pressed={pref.view==="cards"} onClick={()=>update({view:"cards"})}><ListIcon size={18}/></button><button aria-label="Ikon" aria-pressed={pref.view==="icons"} onClick={()=>update({view:"icons"})}><LayoutGrid size={18}/></button></div></div></div>
        <div className={"home-app-grid "+(pref.view==="icons"?"home-icons":"")}>{shown.map(a=>{const Icon=a.icon;const content=<><span className="home-glyph" style={{background:a.color}}><Icon size={25}/></span><span className="home-tile-text"><b>{a.title}</b><span>{a.desc}</span></span></>;return <article className="home-tile" key={a.id}>{a.native?<a href={href(a.to)} onClick={()=>mark(a.id)}>{content}</a>:<Link to={a.to as any} onClick={()=>mark(a.id)}>{content}</Link>}<button className="home-tile-more" aria-label={"Opsi "+a.title} aria-expanded={menu===a.id} onClick={()=>setMenu(menu===a.id?null:a.id)}><Ellipsis size={19}/></button>{pref.favorites.includes(a.id)&&<Star className="home-favorite-indicator" size={13} fill="currentColor"/>}{menu===a.id&&<div className="home-tile-menu"><button onClick={()=>favorite(a.id)}><Star size={16}/>{pref.favorites.includes(a.id)?"Hapus favorit":"Jadikan favorit"}</button></div>}</article>})}</div>
        {!shown.length&&<div className="home-empty">{tab==="favorite"?"Belum ada aplikasi favorit.":tab==="recent"?"Belum ada aplikasi terakhir.":"Tidak ada aplikasi di kategori ini."}</div>}
        <div className="home-bottom"><Link className="home-pill" to="/"><LayoutGrid size={18}/> Buka Launcher <ArrowRight size={16}/></Link>{IS_MRDN?<a className="home-pill" href={MRDN_NATIVE_URL+"#/ruang"}>Studio Produktivitas <ArrowRight size={16}/></a>:<Link className="home-pill" to="/executive-dashboard">Ringkasan eksekutif <ArrowRight size={16}/></Link>}</div>
      </div>
    </section>
  </AppShell>;
}
