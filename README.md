# @kpv1964/dsh-approval-alert

Global alerts for DeepSeek Harness when a session waits for an approval or asks a question, plus a sound when a session finishes its work and delivers a result.

## Behavior

- **Browser open** → centered popup (when you are in another session) + sound.
- **Browser minimized / in another app** → sound only.
- **Session finished** → a distinct sound when the agent becomes idle after a normally completed turn. No popup is shown.

## Features

- Centered popup with a bell icon, backdrop dimming, and a smooth appear animation.
- Detects both approval requests and user questions, across all sessions.
- A button to jump straight to the waiting session.
- A close (×) button to dismiss the popup.
- Server-side sound (Windows) that works even when the browser is minimized.
- Completion sound after a normally completed turn; cancelled, failed and blocked turns stay silent.
- Subagent sessions do not play the completion sound — the parent session notifies when it finishes.
- The interface never blocks: the backdrop is visual only.

## Install

- From the plugin **Discover** tab (add an index that lists this package), or
- `dsh plugin add @kpv1964/dsh-approval-alert`

## Notes

- The sound uses the Windows **system sound**, so it is not muted by Windows **Focus Assist / Do Not Disturb**. If you do not hear it, check that system sounds are enabled and not muted in the volume mixer.
- Approval and question alerts use the `Asterisk` system sound; completed work uses `Exclamation`, so the two events sound different.
- When the browser is minimized, the page's scripts are paused by the browser, so a visual popup cannot appear; the server-side sound still notifies you.

## Requirements

- DeepSeek Harness `>=0.2.2-0 <0.3.0-0 || >=0.3.0-rc.3 <0.4.0-0`
- The sound notification uses Windows PowerShell (`powershell.exe`), so it is Windows-only.

## Source

- Repository: https://github.com/Kpv1964/dsh-approval-alert
- npm: https://www.npmjs.com/package/@kpv1964/dsh-approval-alert
