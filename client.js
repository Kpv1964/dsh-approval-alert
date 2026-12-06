window.__ModuleLoader__.load({
  id: '@kpv1964/dsh-approval-alert',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'approvalAlert'

    const dictionaries = {
      en: {
        sessionApproval: 'is waiting for approval',
        sessionQuestion: 'is asking a question',
        want: 'Wants to:',
        questionLabel: 'Question:',
        actionFallback: 'action',
        questionFallback: 'a clarifying question',
        openSession: 'Go to session',
        close: 'Close',
        sessionWord: 'Session',
      },
      ru: {
        sessionApproval: 'ждёт разрешения',
        sessionQuestion: 'задаёт вопрос',
        want: 'Хочет:',
        questionLabel: 'Вопрос:',
        actionFallback: 'действие',
        questionFallback: 'уточняющий вопрос',
        openSession: 'Перейти в сессию',
        close: 'Закрыть',
        sessionWord: 'Сессия',
      },
    }

    const CSS = [
      '@keyframes approvalAlertFade{from{opacity:0}to{opacity:1}}',
      '@keyframes approvalAlertPop{from{opacity:0;transform:scale(0.82)}to{opacity:1;transform:scale(1)}}',
    ].join('')

    function firstQuestion(interaction) {
      const questions = interaction.questions
      if (Array.isArray(questions)) {
        for (const q of questions) {
          if (q && typeof q.question === 'string' && q.question) return q.question
        }
      }
      return null
    }

    function describe(interaction, t, resolveText) {
      if (interaction.kind === 'question' || interaction.kind === 'plan-review') {
        const text = firstQuestion(interaction)
        return { verb: t('sessionQuestion'), label: t('questionLabel'), what: text || t('questionFallback') }
      }
      let what = ''
      if (interaction.displayReason && resolveText) {
        what = resolveText(interaction.displayReason) || ''
      }
      if (!what && typeof interaction.reason === 'string' && interaction.reason) what = interaction.reason
      if (!what) what = interaction.toolName || t('actionFallback')
      return { verb: t('sessionApproval'), label: t('want'), what }
    }

    function isRelevant(interaction) {
      return interaction && (
        interaction.kind === 'approval'
        || interaction.kind === 'question'
        || interaction.kind === 'plan-review'
      )
    }

    function bellIcon() {
      return h('svg', {
        viewBox: '0 0 36 36',
        width: 20,
        height: 20,
        style: { flexShrink: 0, marginTop: '1px' },
        'aria-hidden': true,
      },
        h('path', { d: 'M18 5a7 7 0 0 0-7 7v3.2l-2.6 5.1a1 1 0 0 0 .87 1.5h17.46a1 1 0 0 0 .87-1.5l-2.6-5.1V12a7 7 0 0 0-7-7Z', fill: '#4d6bfe' }),
        h('path', { d: 'M14.6 24a3.4 3.4 0 0 0 6.8 0', fill: 'none', stroke: '#4d6bfe', strokeWidth: 2.2, strokeLinecap: 'round' }),
        h('circle', { cx: 25.5, cy: 8.5, r: 5, fill: '#e5484d' })
      )
    }

    function GlobalApprovalAlert(props) {
      const t = props.t
      const resolveText = props.resolveText
      const [dismissed, setDismissed] = React.useState(function () { return new Set() })
      const statusMap = props.useSessionStatus(s => s)
      const sessions = props.useSessions(s => s)
      const openSession = props.openSession

      function dismiss(key) {
        setDismissed(function (prev) {
          const next = new Set(prev)
          next.add(key)
          return next
        })
      }

      let currentId = null
      if (sessions && sessions.byId) {
        for (const id of Object.keys(sessions.byId)) {
          const summary = sessions.byId[id]
          if (summary && summary.retainedBy && (summary.retainedBy.mainView || 0) > 0) {
            currentId = id
            break
          }
        }
      }

      const pending = []
      if (statusMap) {
        statusMap.forEach(function (status, sessionId) {
          const interaction = status && status.pendingInteraction
          if (isRelevant(interaction) && !dismissed.has(interaction.key) && sessionId !== currentId) {
            pending.push({ sessionId, interaction })
          }
        })
      }

      if (pending.length === 0) return null

      return h(React.Fragment, null,
        h('style', { key: 'css' }, CSS),
        h('div', {
          key: 'backdrop',
          style: {
            position: 'fixed',
            top: 0, right: 0, bottom: 0, left: 0,
            background: 'rgba(0,0,0,0.45)',
            zIndex: 2147482990,
            pointerEvents: 'none',
            animation: 'approvalAlertFade 0.3s ease-out',
          },
        }),
        h('div', {
          key: 'center',
          style: {
            position: 'fixed',
            top: 0, right: 0, bottom: 0, left: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2147483000,
            pointerEvents: 'none',
          },
        },
          h('div', {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              maxWidth: '360px',
              pointerEvents: 'auto',
              animation: 'approvalAlertPop 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            },
          }, pending.map(function (entry) {
            const summary = sessions && sessions.byId ? sessions.byId[entry.sessionId] : undefined
            const title = summary && summary.displayTitle ? summary.displayTitle : String(entry.sessionId)
            const d = describe(entry.interaction, t, resolveText)
            return h('div', {
              key: entry.sessionId,
              style: {
                background: 'var(--dsw-alias-surface, #ffffff)',
                color: 'var(--dsw-alias-text, #1f2329)',
                border: '1px solid var(--dsw-alias-border, rgba(0,0,0,0.12))',
                borderRadius: '12px',
                boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              },
            },
              h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: '8px' } },
                bellIcon(),
                h('div', { style: { flex: 1, fontWeight: 600, fontSize: '13px', lineHeight: 1.4 } },
                  t('sessionWord') + ' «' + title + '» ' + d.verb),
                h('button', {
                  onClick: function () { dismiss(entry.interaction.key) },
                  'aria-label': t('close'),
                  title: t('close'),
                  style: {
                    width: '26px',
                    height: '26px',
                    border: 'none',
                    background: 'var(--dsw-alias-surface-hover, rgba(0,0,0,0.08))',
                    color: 'var(--dsw-alias-text-secondary, #6b7280)',
                    fontSize: '18px',
                    lineHeight: 1,
                    padding: 0,
                    cursor: 'pointer',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  },
                }, '×')
              ),
              h('div', { style: { fontSize: '12px', lineHeight: 1.4, opacity: 0.85 } },
                d.label + ' ' + d.what),
              h('button', {
                onClick: function () { openSession(entry.sessionId) },
                style: {
                  alignSelf: 'flex-start',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: 'var(--dsw-alias-primary, #4d6bfe)',
                  color: '#ffffff',
                },
              }, t('openSession'))
            )
          }))
        )
      )
    }

    return {
      inject: ['slots', 'uiWorkspace', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'approval-alert: dictionaries')
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'approval-alert',
          order: 100,
          locale: NS,
          inject: () => ({
            openSession: (sessionId) => ctx.uiWorkspace.openSession(sessionId),
            resolveText: (text) => ctx.locale.resolveText(text),
          }),
        }, GlobalApprovalAlert))
      },
    }
  },
})
