import { hasMention, channelAlias } from './channels.mjs'
export class MessageIndex {
  constructor(data, uid) {
    this.users = new Map(
      data.users.map((u) => [
        u.id,
        {
          username: u.handle,
          fullName: [u.name, u.first, u.last].filter(Boolean).join(' ').toLowerCase()
        }
      ])
    )
    this.channels = new Map(
      data.channels.map((c) => [
        c.id,
        {
          ...c,
          member_ids: c.members,
          team_id: c.team,
          name: channelAlias(c),
          display_name: c.name
        }
      ])
    )
    this.posts = new Map(
      data.msgs.map((m) => [
        m.id,
        {
          id: m.id,
          channel_id: m.c,
          user_id: m.u,
          create_at: m.time,
          message: m.text,
          is_pinned: m.pin,
          delete_at: 0
        }
      ])
    )
    this.messages = data.msgs.map((m) => {
      const c = this.channels.get(m.c)
      return {
        id: m.id,
        stream_id: m.c,
        type: c.dm ? 'private' : 'stream',
        topic: m.topic,
        display_recipient: c.members
      }
    })
    this.source = data.msgs
    this.read = new Set(data.me.read)
    this.starred = new Set(data.me.saved)
  }
  getReadSet() {
    return this.read
  }
  getStarredSet() {
    return this.starred
  }
  emit() {}
  enrichPost(p) {
    return this.source.find((m) => m.id === p.id)
  }
  searchPosts(userId, query, teamId) {
    const trimmed = query.trim()
    if (!trimmed) return []
    let fromUser = ''
    let inChannel = ''
    let onlyPinned = false
    const freeTerms = []
    for (const token of trimmed.split(/\s+/)) {
      const lower = token.toLowerCase()
      if (lower.startsWith('from:')) {
        fromUser = lower.slice(5).replace(/^@/, '')
      } else if (lower.startsWith('in:')) {
        inChannel = lower.slice(3).replace(/^#/, '')
      } else if (lower === 'is:pinned') {
        onlyPinned = true
      } else {
        freeTerms.push(lower)
      }
    }
    const results = []
    for (const p of this.posts.values()) {
      if (p.delete_at > 0) continue
      const ch = this.channels.get(p.channel_id)
      if (!ch || !ch.member_ids.includes(userId)) continue
      if (teamId && ch.team_id && ch.team_id !== teamId) continue
      if (onlyPinned && !p.is_pinned) continue
      if (
        inChannel &&
        !ch.name.toLowerCase().includes(inChannel) &&
        !ch.display_name.toLowerCase().includes(inChannel)
      ) {
        continue
      }
      if (fromUser) {
        const author = this.users.get(p.user_id)
        if (!author || (!author.username.toLowerCase().includes(fromUser) && !author.fullName.includes(fromUser)))
          continue
      }
      const msgLower = p.message.toLowerCase()
      if (freeTerms.length > 0 && !freeTerms.every((t) => msgLower.includes(t))) {
        continue
      }
      results.push(this.enrichPost(p))
    }
    return results
      .reverse()
      .sort((a, b) => b.time - a.time)
      .slice(0, 60)
  }
  updateFlags(userId, flag, op, messageIds) {
    const targetSet = flag === 'read' ? this.getReadSet(userId) : this.getStarredSet(userId)
    const changed = []
    for (const id of messageIds) {
      if (op === 'add' && !targetSet.has(id)) {
        targetSet.add(id)
        changed.push(id)
      } else if (op === 'remove' && targetSet.has(id)) {
        targetSet.delete(id)
        changed.push(id)
      }
    }
    this.emit('update_message_flags', {
      user_id: userId,
      flag,
      op,
      messages: messageIds
    })
    return [...targetSet]
  }
  markTopicAsRead(userId, streamId, topic) {
    const ids = this.messages
      .filter(
        (m) =>
          m.type === 'stream' && m.stream_id === streamId && (m.topic ?? '').toLowerCase() === topic.toLowerCase()
      )
      .map((m) => m.id)
    return this.updateFlags(userId, 'read', 'add', ids)
  }
  markStreamAsRead(userId, streamId) {
    const ids = this.messages.filter((m) => m.type === 'stream' && m.stream_id === streamId).map((m) => m.id)
    return this.updateFlags(userId, 'read', 'add', ids)
  }
  markDmAsRead(userId, participantIds) {
    const key = [...new Set(participantIds)].sort().join(',')
    const ids = this.messages
      .filter(
        (m) =>
          m.type === 'private' &&
          Array.isArray(m.display_recipient) &&
          [...new Set(m.display_recipient)].sort().join(',') === key
      )
      .map((m) => m.id)
    return this.updateFlags(userId, 'read', 'add', ids)
  }
  markAllAsRead(userId) {
    const ids = this.messages.map((m) => m.id)
    return this.updateFlags(userId, 'read', 'add', ids)
  }
}

// APP02: padukan filter topik dan penanda baca dengan pencarian APP01.
export function combinedSearch(view, query) {
  const filters =
    query
      .trim()
      .toLowerCase()
      .match(/(?:[^\s"]+|"[^"]*")+/g) || []
  if (!filters.length) return []
  const classic = filters.filter((t) => /^(from:|in:|is:pinned)/.test(t)).map((t) => t.replaceAll('"', ''))
  const others = filters.filter((t) => !/^(from:|in:|is:pinned)/.test(t))
  const members = new Map(view.users.map((u) => [u.id, u]))
  const rooms = new Map(view.channels.map((c) => [c.id, c]))
  const me = members.get(view.me.id)
  const msgs = view.msgs.filter((m) => {
    const c = rooms.get(m.c),
      u = members.get(m.u)
    const text = m.text.toLowerCase()
    if (!c || !u || !c.members.includes(me.id)) return false
    return others.every((raw) => {
      const t = raw.replaceAll('"', '')
      const v = t.slice(t.indexOf(':') + 1)
      if (t.startsWith('channel:') || t.startsWith('stream:')) return !c.dm && c.name.toLowerCase().includes(v)
      if (t.startsWith('topic:')) return m.topic.toLowerCase().includes(v)
      if (t.startsWith('sender:')) return (u.handle + ' ' + u.name).toLowerCase().includes(v)
      if (t === 'is:unread') return !view.me.read.includes(m.id)
      if (t === 'is:starred') return view.me.saved.includes(m.id)
      if (t === 'is:mentioned') return hasMention(m, me)
      if (t === 'is:dm' || t === 'is:private') return !!c.dm
      return [m.text, m.topic, c.dm ? '' : c.name, u.name].join(' ').toLowerCase().includes(t)
    })
  })
  return classic.length
    ? new MessageIndex({ ...view, msgs }).searchPosts(me.id, classic.join(' '))
    : msgs.sort((a, b) => b.time - a.time).slice(0, 60)
}
