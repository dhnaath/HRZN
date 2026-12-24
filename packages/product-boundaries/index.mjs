// Canonical product ownership. A route is either a client-service surface,
// an end-user suite surface, or a shared shell. It is not an authorization layer.
export const PRODUCTS = Object.freeze({
  hrzn: { name: 'HRZN', fullName: 'Horizon', port: 3000, purpose: 'Client servicing and advisory' },
  mrdn: { name: 'MRDN', fullName: 'Meridian', port: 4173, purpose: 'End-user workspace' },
  mrdnSuite: { name: 'MRDN', fullName: 'Meridian Life & Learning', port: 3001 }
})
export const WORKSPACE_OWNERS = Object.freeze({
  financial: 'hrzn',
  mode_business: 'hrzn',
  mode_public_affairs: 'hrzn',
  mode_employment: 'split',
  mode_creative: 'mrdn',
  mode_research: 'hrzn',
  mode_personal: 'mrdn',
  mode_networks: 'mrdn',
  mode_sharia: 'hrzn',
  mode_phase_side: 'mrdn'
})
export const HOUSEHOLD_MODULES = Object.freeze([
  'fam-chores','fam-home-maintenance','fam-home-utilities','fam-vehicle-maintenance',
  'fam-mobility-planning','fam-emergency-prep','household-chores','home-maintenance',
  'home-utilities','vehicle-maintenance','mobility-planning','emergency-preparedness',
  'domestic-operations','property-maintenance','family-mobility','emergency-planning','household-operations','vehicle-and-mobility'
])
export const ownsWorkspace = (product, id) => WORKSPACE_OWNERS[id] === product || WORKSPACE_OWNERS[id] === 'split'
export const ownsWorkModule = (product, id) => HOUSEHOLD_MODULES.includes(id) === (product === 'mrdn')
const personalPaths = [
  '/phase-mutual-self-organization','/phase-side','/development','/improvement','/reliance',
  '/sufficient','/insight','/interact','/interdependence','/interest','/intersect','/insider','/outward',
  '/personal','/personal-life-management','/personal-life','/family-records','/family-and-community',
  '/family-community','/household-planning-and-family-records','/home-and-leisure','/home-leisure',
  '/contact-directory-and-social-networks','/contact-directory','/social-networks','/contacts',
  '/creative-workspace-and-media-production','/creative-workspace','/code','/design','/writing',
  '/games','/ideas','/music','/movies','/photography','/podcasts',
  '/knowledge-and-learning','/courses','/exams','/flashcards','/languages','/reading',
  '/health','/journal','/kalkulator','/passwords','/recipes','/shopping','/trips','/workouts',
  '/water','/pouch','/vault','/trunk','/records/vault','/records/budget','/records/insurance',
  '/records/subscriptions','/records/vehicles','/records/family','/countdown','/bookmarks','/web-clipper'
]
const personalDrawers = new Set(['mileage-fuel','circle-groups','gift-tracker','emergency-hub','family-rules','disaster-prep'])
const shared = new Set(['/','/home','/akses-ditolak','/product-boundary','/workspace-directory','/w'])
const segment = (path, base) => path === base || path.startsWith(base + '/')
const workPaths = ['/productivity-workspace-and-workflow-systems','/work-productivity']
export function routeOwner(raw) {
  let url
  try { url = new URL(raw, 'https://local.invalid') } catch { return 'hrzn' }
  let path = url.pathname.replace(/\/+$/,'') || '/'
  if (path.startsWith('/w/')) path = path.slice(2)
  if (shared.has(path)) return 'shared'
  if (workPaths.some(base => segment(path,base))) {
    const module = url.searchParams.get('module')
    const segments = path.split('/')
    if (!module && segments.length <= 3) return 'shared'
    return HOUSEHOLD_MODULES.includes(module) || segments.some(s => HOUSEHOLD_MODULES.includes(s)) ? 'mrdn' : 'hrzn'
  }
  if (personalPaths.some(base => segment(path,base))) return 'mrdn'
  if (path === '/lainnya' && personalDrawers.has(url.searchParams.get('app'))) return 'mrdn'
  return 'hrzn'
}
// A direct link from the personal suite to a generic daily-work tool opens MRDN core.
// HRZN keeps engagement-bound equivalents as service records, not a personal workspace.
export const nativeRoutes = Object.freeze({
  '/planner':'/','/pomodoro':'/waktu?focus=1','/habit-tracker':'/kebiasaan',
  '/eisenhower':'/tugas','/calendar':'/','/kalender':'/','/kanban':'/tugas',
  '/task-manager':'/tugas','/proyek':'/proyek','/time-tracker':'/waktu',
  '/notes':'/catatan','/catatan':'/catatan','/documents':'/dokumen',
  '/collaboration':'/pesan'
})
const nativeOnly = new Set(['/planner','/pomodoro','/habit-tracker','/eisenhower'])
export const nativeDestination = (product, raw) => {
  let path
  try { path = new URL(raw,'https://local.invalid').pathname.replace(/\/+$/, '') || '/' } catch { return null }
  return (product === 'mrdn' || nativeOnly.has(path)) && Object.hasOwn(nativeRoutes,path) ? nativeRoutes[path] : null
}
export const ownsRoute = (product, route) => !nativeDestination(product, route) && ['shared', product].includes(routeOwner(route))
// Neutral, non-credentialed URL validation for product links.
// Environment-specific origins may be configured at build time. No URL from user route input.
export function productOrigin(value, fallback) {
  try {
    const url = new URL(value || fallback)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('invalid')
    return url.origin
  } catch {
    return new URL(fallback).origin
  }
}
export const MRDN_SUITE_LINKS = Object.freeze([
  { id:'life', title:'Life & Household', desc:'Kehidupan, kesehatan, keluarga dan keuangan pribadi', icon:'Heart', path:'/personal-life-management' },
  { id:'learning', title:'Learning & Skills', desc:'Kursus, latihan, bahasa dan koleksi pengetahuan', icon:'GraduationCap', path:'/knowledge-and-learning' },
  { id:'creative', title:'Creative Studio', desc:'Desain, penulisan, produksi media dan eksperimen', icon:'Palette', path:'/creative-workspace-and-media-production' },
  { id:'relations', title:'People & Community', desc:'Kontak, jejaring dan komunitas', icon:'Users', path:'/contact-directory-and-social-networks' },
  { id:'household', title:'Household Operations', desc:'Perawatan rumah, kendaraan dan kesiapan keluarga', icon:'Home', path:'/productivity-workspace-and-workflow-systems' },
  { id:'growth', title:'Personal Growth', desc:'Phase self, mutual dan organization', icon:'Compass', path:'/phase-mutual-self-organization' }
])
