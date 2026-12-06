/**
 * dsh-session-nav, browser half: Alt+Up / Alt+Down open the previous / next
 * session as the sidebar shows them; Alt+Shift+Up / Alt+Shift+Down move to the
 * previous / next workspace.
 *
 * A plain keydown listener, not DSH's shortcuts service: the service reserves
 * arrow keys on Linux, even for bindings a user sets. Sessions open through the
 * official `uiWorkspace` service. The order comes from the sidebar rows'
 * `data-row-key` attributes (what you see, including manual order and grouping);
 * when no rows are rendered it falls back to the session list by recency.
 *
 * Hand-written in the module-loader form DSH client bundles use; there is no
 * build step.
 */
window.__ModuleLoader__.load({
  id: 'dsh-session-nav',
  factory() {
    const OVERLAY = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

    /** Sidebar rows in visual order, as `{ workspace, sessions }` groups. */
    function sidebarGroups() {
      const groups = []
      for (const el of document.querySelectorAll('[data-row-key]')) {
        const key = el.dataset.rowKey
        if (key.startsWith('workspace:')) groups.push({ workspace: key.slice('workspace:'.length), sessions: [] })
        else if (key.startsWith('session:')) {
          if (groups.length === 0) groups.push({ workspace: undefined, sessions: [] })
          const ids = groups[groups.length - 1].sessions
          const id = key.slice('session:'.length)
          if (!ids.includes(id)) ids.push(id)
        }
      }
      return groups
    }

    function apply(ctx) {
      const snapshot = () => ctx.sessions.list.getSnapshot()
      const currentId = list => Object.values(list.byId).find(s => (s.retainedBy?.mainView ?? 0) > 0)?.id

      /** Same membership as the sidebar's own filter: only top-level sessions (no origin, so no subagent or side session), no blank session but the current one. */
      function byRecency(list, current) {
        return list.ids
          .map(id => list.byId[id])
          .filter(s => s !== undefined && s.origin === undefined && (!s.blank || s.id === current))
          .sort((a, b) => b.updatedAt - a.updatedAt || (a.id < b.id ? -1 : 1))
          .map(s => s.id)
      }

      function stepSession(direction) {
        const list = snapshot()
        const current = currentId(list)
        const fromSidebar = sidebarGroups().flatMap(g => g.sessions)
        const order = fromSidebar.length > 0 ? fromSidebar : byRecency(list, current)
        const at = order.indexOf(current)
        const target = at === -1 ? order.at(direction > 0 ? 0 : -1) : order[at + direction]
        if (target === undefined) return false
        ctx.uiWorkspace.openSession(target)
        return true
      }

      function stepWorkspace(direction) {
        const groups = sidebarGroups()
        const current = currentId(snapshot())
        const at = groups.findIndex(g => g.sessions.includes(current))
        if (at === -1) return false
        const target = groups[at + direction]
        if (target === undefined) return false
        if (target.sessions.length > 0) {
          ctx.uiWorkspace.openSession(target.sessions[0])
          return true
        }
        // Collapsed or empty: connecting the workspace opens or creates its session.
        // The Ungrouped section ('') is not a workspace.
        if (!target.workspace) return false
        ctx.uiWorkspace.openWorkspace(target.workspace).catch(error => console.warn('dsh-session-nav: open workspace failed', error))
        return true
      }

      function onKeyDown(event) {
        if (event.defaultPrevented || event.isComposing || !event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
        if (event.target?.closest?.(OVERLAY)) return
        const direction = event.key === 'ArrowDown' ? 1 : -1
        if (event.shiftKey ? stepWorkspace(direction) : stepSession(direction)) event.preventDefault()
      }

      ctx.effect(() => {
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, 'session-nav: keys')
    }

    return { name: 'dsh-session-nav', inject: ['sessions', 'uiWorkspace'], apply }
  },
})
