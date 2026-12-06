import { execFile } from 'node:child_process'

function playSound() {
  try {
    execFile('powershell.exe', ['-NoProfile', '-Command', '[System.Media.SystemSounds]::Asterisk.Play()'], function () {})
  } catch (error) {
    /* ignore */
  }
}

export function apply(ctx) {
  ctx.on('approval/request', function (req, next) {
    playSound()
    return next()
  }, { prepend: true })
  ctx.on('user-questions/request', function (req, next) {
    playSound()
    return next()
  }, { prepend: true })
}
