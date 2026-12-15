import { execFile } from 'node:child_process'

function playSound(sound) {
  try {
    execFile('powershell.exe', ['-NoProfile', '-Command', `[System.Media.SystemSounds]::${sound}.Play()`], function () {})
  } catch (error) {
    /* ignore */
  }
}

export function apply(ctx) {
  // Sessions whose last closed turn completed normally, awaiting the agent to go idle.
  const completedTurns = new Map()

  ctx.on('approval/request', function (req, next) {
    playSound('Asterisk')
    return next()
  }, { prepend: true })
  ctx.on('user-questions/request', function (req, next) {
    playSound('Asterisk')
    return next()
  }, { prepend: true })

  ctx.on('session/event', function (session, event) {
    if (!session || !event || (session.header && session.header.origin === 'subagent')) return
    if (event.type === 'turn/start') {
      completedTurns.delete(session.id)
    } else if (event.type === 'turn/end') {
      if (event.data && event.data.reason && event.data.reason.kind === 'completed') {
        completedTurns.set(session.id, true)
      } else {
        completedTurns.delete(session.id)
      }
    }
  })

  ctx.on('agent/status', function (payload) {
    if (!payload || payload.status !== 'idle') return
    const agent = payload.agent
    const session = agent && agent.session
    if (!session || (session.header && session.header.origin === 'subagent')) return
    if (completedTurns.get(session.id)) {
      completedTurns.delete(session.id)
      playSound('Exclamation')
    }
  })

  ctx.on('session/disposed', function (session) {
    if (session) completedTurns.delete(session.id)
  })
}
