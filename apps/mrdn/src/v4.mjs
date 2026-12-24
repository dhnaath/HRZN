// Local compatibility boundary for APP13. Authorize via the Sphere cookie only.
// Never spread the user, personal workspace or raw database into responses.
import { check, uid } from './core.mjs'
import { channelAlias, channelCounts, channelSlug, teamCode } from './channels.mjs'
import { MessageIndex } from './adapters.mjs'
const mapUser = (u) => ({
  id: u.id,
  username: u.handle,
  first_name: u.first || u.name.split(' ')[0],
  last_name: u.last ?? u.name.split(' ').slice(1).join(' '),
  nickname: u.nick,
  position: u.job,
  roles: 'system_user',
  status: u.status,
  custom_status: { emoji: u.emoji || '', text: u.bio || '' },
  create_at: u.createdAt || 0
})
const mapPost = (m) => ({
  id: m.id,
  channel_id: m.c,
  user_id: m.u,
  message: m.action ? m.text.slice(1, -1) : m.text,
  root_id: m.root || '',
  type: m.system || (m.action ? 'me' : ''),
  create_at: m.time,
  update_at: m.editedAt || m.time,
  edit_at: m.editedAt || 0,
  delete_at: 0,
  is_pinned: !!m.pin,
  reactions: m.rx.flatMap((r) =>
    r.by.map((k) => ({ user_id: k, post_id: m.id, emoji_name: r.e, create_at: r.times?.[k] || m.time }))
  ),
  attachments: (m.files || [m.file].filter(Boolean)).map((f, i) => ({
    id: m.id + '-' + i,
    name: f.name,
    data_url: f.data,
    mime_type: f.data.slice(5, f.data.indexOf(';')),
    size: Buffer.from(f.data.split(',')[1], 'base64').length
  }))
})
export function bootstrap(v) {
  const p = v.me,
    users = v.users.map(mapUser),
    last = new Map()
  for (const m of v.msgs) last.set(m.c, Math.max(last.get(m.c) || 0, m.time))
  return {
    server_info: { version: '0.8.0', edition: 'Local API v4', site_name: 'MRDN · Meridian' },
    current_user: users.find((x) => x.id === p.id),
    users,
    teams: v.teams.map((t) => ({
      id: t.id,
      name: t.slug || channelSlug(t.name),
      display_name: t.name,
      initials: teamCode(t.name),
      description: t.about || '',
      create_at: t.createdAt || 0
    })),
    channels: v.channels.map((c) => {
      const peers = c.dm ? users.filter((u) => u.id !== p.id && c.members.includes(u.id)) : []
      return {
        id: c.id,
        team_id: c.team,
        name: c.dm ? c.members.slice().sort().join('__') : channelAlias(c),
        display_name: c.dm ? peers.map((u) => (u.first_name + ' ' + u.last_name).trim()).join(', ') : c.name,
        type: c.dm ? 'D' : c.private ? 'P' : 'O',
        header: c.header || '',
        purpose: c.about || '',
        creator_id: c.owner,
        create_at: c.createdAt || 0,
        last_post_at: last.get(c.id) || 0,
        member_ids: c.members,
        dm_user_id: peers.length === 1 ? peers[0].id : undefined
      }
    }),
    posts: v.msgs.map(mapPost),
    saved_post_ids: p.saved,
    channel_meta: Object.fromEntries(
      [...channelCounts(v)].map(([key, value]) => [
        key,
        { ...value, channel_id: key, user_id: p.id, last_viewed_at: p.lastRead?.[key] || 0 }
      ])
    ),
    preferences: {
      theme: p.theme,
      message_display: p.compact ? 'compact' : 'standard',
      sidebar_collapsed_favorites: !!p.folds?.favorites,
      sidebar_collapsed_channels: !!p.folds?.rooms,
      sidebar_collapsed_dms: !!p.folds?.private
    }
  }
}
export function apiRead(v, url, raw) {
  if (url === '/api/v4/posts/search')
    return new MessageIndex(v)
      .searchPosts(v.me.id, new URL(raw, 'http://localhost').searchParams.get('terms') || '')
      .map(mapPost)
  const state = bootstrap(v)
  return new Map([
    ['bootstrap', state],
    ['users', state.users],
    ['users/me', state.current_user],
    ['teams', state.teams],
    ['preferences', state.preferences]
  ]).get(url.slice(8))
}
export function apiSession(url, d) {
  if (url.endsWith('register'))
    return {
      mode: 'register',
      login: d.username,
      password: d.password,
      email: d.email,
      first: d.first_name,
      last: d.last_name,
      job: d.position
    }
  return d.user_id ? { mode: 'demo', id: d.user_id } : { mode: 'login', login: d.login_id, password: d.password }
}
export function apiChange(v, method, url, d) {
  const [kind, id, cmd, ...rest] = url.slice(8).split('/').map(decodeURIComponent)
  const me = v.me.id
  const start = v.msgs.length,
    ok = () => ({ status: 'OK' })
  const spec = (op, args, format = ok, status = 200) => ({ packet: { op, key: uid(), ...args }, format, status })
  const post = (b, r) => b.posts.find((x) => x.id === (r.msg || id))
  const room = (b, r) => b.channels.find((x) => x.id === (r.c || id))
  const meta = (b) => b.channel_meta[id]
  const created = (b, r) => ({ channel: room(b, r), post: b.posts[start] })
  if (kind === 'users' && id === me) {
    if (method === 'PUT' && cmd === 'patch') {
      const u = v.users.find((x) => x.id === me)
      const first = d.first_name?.trim() || u.first || u.name.split(' ')[0]
      const last = d.last_name ?? u.last ?? u.name.split(' ').slice(1).join(' ')
      return spec(
        'profile',
        {
          first,
          last,
          name: (first + ' ' + last).trim(),
          job: d.position,
          ...('custom_status' in d
            ? { emoji: d.custom_status?.emoji || '', bio: d.custom_status?.text || '' }
            : {})
        },
        (b) => b.current_user
      )
    }
    if (method === 'PATCH' && cmd === 'status') {
      check(['online', 'away', 'dnd', 'offline'].includes(d.status))
      return spec('profile', { status: d.status }, (b) => ({ user_id: id, status: b.current_user.status }))
    }
    if (method === 'DELETE' && cmd === 'posts' && rest[1] === 'reactions' && rest[2])
      return spec('react', { id: rest[0], e: rest[2], on: false })
  }
  if (kind === 'preferences' && method === 'PUT')
    return spec(
      'profile',
      {
        theme: d.theme,
        compact: ['compact', 'standard'].includes(d.message_display)
          ? d.message_display === 'compact'
          : undefined,
        folds: {
          favorites: d.sidebar_collapsed_favorites,
          rooms: d.sidebar_collapsed_channels,
          private: d.sidebar_collapsed_dms
        }
      },
      (b) => b.preferences
    )
  if (kind === 'teams' && method === 'POST')
    return spec(
      'team',
      { name: d.display_name, slug: d.name, about: d.description, members: d.member_ids },
      (b, r) => ({ ...created(b, r), team: b.teams.find((t) => t.id === room(b, r).team_id) }),
      201
    )
  if (kind === 'channels') {
    if (method === 'POST' && !id) {
      check(['O', 'P'].includes(d.type), 'Pilih kanal umum atau privat.')
      return spec(
        'channel',
        {
          name: d.display_name,
          slug: d.name,
          team: d.team_id,
          private: d.type === 'P',
          about: d.purpose,
          header: d.header
        },
        created,
        201
      )
    }
    if (method === 'POST' && id === 'direct')
      return spec(
        'dm',
        {
          members: [d.peer_user_id],
          team: d.team_id || v.teams.find((t) => t.members.includes(d.peer_user_id))?.id
        },
        room
      )
    if (method === 'PUT' && !cmd)
      return spec(
        'channelEdit',
        {
          c: id,
          name: d.display_name || v.channels.find((c) => c.id === id)?.name,
          header: d.header,
          about: d.purpose
        },
        (b, r) => ({ channel: room(b, r), system_posts: b.posts.slice(start) })
      )
    if (method === 'DELETE' && !cmd) return spec('channelArchive', { c: id })
    if (method === 'POST' && cmd === 'restore') return spec('channelRestore', { c: id }, room)
    if (method === 'POST' && cmd === 'members')
      return spec('channelInvite', { c: id, members: [d.user_id] }, room)
    if (method === 'POST' && cmd === 'read') return spec('read', { c: id }, meta)
    if (method === 'POST' && ['mute', 'unmute', 'favorite', 'unfavorite'].includes(cmd))
      return spec(
        'policy',
        { c: id, field: cmd.endsWith('mute') ? 'muted' : 'stars', on: !cmd.startsWith('un') },
        meta
      )
  }
  if (kind === 'posts') {
    if (method === 'POST' && !id)
      return spec(
        'send',
        {
          c: d.channel_id,
          text: d.message,
          root: d.root_id,
          literal: true,
          files: d.attachments?.map((f) => ({ name: f.name, data: f.data_url }))
        },
        post,
        201
      )
    if (method === 'PUT' && !cmd) return spec('edit', { id, text: d.message }, post)
    if (method === 'DELETE' && !cmd) return spec('delete', { id })
    if (method === 'POST' && ['pin', 'unpin'].includes(cmd)) return spec('pin', { id, on: cmd === 'pin' }, post)
    if (method === 'POST' && ['save', 'unsave'].includes(cmd))
      return spec('save', { id, on: cmd === 'save' }, (b) => ({
        post_id: id,
        saved: b.saved_post_ids.includes(id)
      }))
  }
  if (kind === 'reactions' && method === 'POST')
    return spec(
      'react',
      { id: d.post_id, e: d.emoji_name, on: true },
      (b) =>
        b.posts
          .find((x) => x.id === d.post_id)
          .reactions.find((r) => r.user_id === me && r.emoji_name === d.emoji_name.trim()),
      201
    )
  if (kind === 'commands' && id === 'execute' && method === 'POST') {
    check(d.command?.trim().startsWith('/'))
    return spec('send', { c: d.channel_id, root: d.root_id, text: d.command }, (b, r) =>
      r.msg
        ? { response_type: 'in_channel', post: post(b, r) }
        : {
            response_type: 'ephemeral',
            text: r.help
              ? '/shrug /me /echo /online /away /dnd /offline /header /purpose /help /poll /playbook'
              : r.notice || 'Selesai.'
          }
    )
  }
  throw Error('Operasi tidak tersedia untuk sesi ini.')
}
