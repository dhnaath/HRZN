// APP13 · server.ts slugify, markChannelUnreadForOthers, GlobalThreadsView.
// The caller always passes a view already scoped to the authenticated actor.
export const channelSlug = (input) =>
  String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
export const channelAlias = (c) => (c.dm ? '' : c.slug || channelSlug(c.name) || 'kanal-' + c.id)
export const teamCode = (name) =>
  (name.trim().includes(' ')
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => Array.from(w)[0])
        .join('')
    : name.trim().slice(0, 2)
  ).toUpperCase()
export function canArchive(c, channels, id) {
  return (
    c &&
    c.owner === id &&
    !c.dm &&
    !c.home &&
    c.id !== 'general' &&
    channelAlias(c) !== 'town-square' &&
    channels.some(
      (other) => other.id !== c.id && other.team === c.team && !other.private && !other.dm && !other.archivedAt
    ) &&
    !(c.slug === undefined && channelAlias(c) === 'umum')
  )
}
export function hasMention(m, person) {
  if (!person) return false
  const names = new Set(Array.from(m.text.matchAll(/@([a-z0-9._-]+)/gi), (x) => x[1].toLowerCase()))
  return (
    /@(channel|all|here)\b/i.test(m.text) ||
    names.has(person.handle.toLowerCase()) ||
    m.text.toLowerCase().includes('@**' + person.name.toLowerCase() + '**')
  )
}
export function channelCounts(v) {
  const p = v.me,
    user = v.users.find((u) => u.id === p.id)
  const read = new Set(p.read),
    muted = new Set(p.muted),
    unsub = new Set(p.unsub)
  const meta = new Map(
    v.channels.map((c) => [
      c.id,
      { unread_count: 0, mention_count: 0, is_muted: muted.has(c.id), is_favorite: p.stars.includes(c.id) }
    ])
  )
  for (const m of v.msgs) {
    if (m.u === p.id || read.has(m.id) || unsub.has(m.c) || !meta.has(m.c)) continue
    const x = meta.get(m.c),
      rule = p.policies[m.c + '|' + m.topic.toLowerCase()]
    if (hasMention(m, user)) x.mention_count++
    if (p.classicRead && (m.root || m.time <= Number(p.lastRead?.[m.c] || 0))) continue
    if (rule !== 'mute' && (!x.is_muted || ['follow', 'unmute'].includes(rule))) x.unread_count++
  }
  return meta
}
export function activeThreads(v) {
  const byRoot = new Map()
  for (const r of v.msgs)
    if (r.root) {
      if (!byRoot.has(r.root)) byRoot.set(r.root, [])
      byRoot.get(r.root).push(r)
    }
  const read = new Set(v.me.threadRead),
    follow = new Set(v.me.follow)
  return v.msgs
    .filter((m) => !m.root && (byRoot.has(m.id) || follow.has(m.id)))
    .map((root) => {
      const replies = (byRoot.get(root.id) || []).sort((a, b) => a.time - b.time)
      return {
        root,
        replies,
        lastReply: replies.at(-1),
        participantIds: [...new Set([root.u, ...replies.map((r) => r.u)])],
        unread: replies.filter((r) => r.u !== v.me.id && !read.has(r.id)).length
      }
    })
    .sort((a, b) => (b.lastReply || b.root).time - (a.lastReply || a.root).time)
}
