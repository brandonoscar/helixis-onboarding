import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
// The site's faces (the same as the app): Plex Sans for text, Plex Mono for
// keys and IDs. Fraunces is imported by Site.tsx, which the headings use.
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/400.css'
import { ConsentBar } from './ConsentBar'
import { initAnalytics, watchLinkClicks } from './lib/analytics'
import { rememberFirstTouch } from './lib/firstTouch'
import { rescueAuthLanding } from './lib/authRescue'
import { maybeLoadVisitorTracker } from './lib/visitorTracking'
import { isInvitedPath, takeInviteFromUrl, type Arrival } from './lib/invite'
import { pageFor } from './pages'
import { tokensCss } from './theme'

// The router. Marketing pages are PRERENDERED to static HTML at build time
// (scripts/prerender.mjs), each with its own title, description and canonical
// from src/seo/routes.ts, and this renders the same page over it in the
// browser. vercel.json sends only the client-only paths to the app shell:
//   /start          → the setup wizard (App.tsx), never prerendered
//   /oauth/callback → Composio OAuth popup return, auto-closes (below)
//   anything else   → its prerendered page, or the static 404 page
//
// Marketing paths live in src/pages.tsx, matched exactly. Before 2026-09 every
// URL got index.html and the homepage's canonical, which is why /features was
// never indexed; see src/seo/routes.ts.
//
// ⚠ THE WIZARD IS LOADED ONLY ON /start. App.tsx brings the Supabase client
// (about 500 KB of source), which no marketing page uses; importing it here
// made every visitor download it before the home page could run.
const App = lazy(() => import('./App'))
// The owner and tenant invite page: client-only like /start, and like it the
// only other page that loads the Supabase client.
const Invited = lazy(() => import('./Invited'))

function route(invite: Arrival | null) {
  const p = window.location.pathname
  if (p.startsWith('/start')) {
    return (
      <Suspense fallback={null}>
        <App />
      </Suspense>
    )
  }
  if (invite) {
    return (
      <Suspense fallback={null}>
        <Invited arrival={invite} />
      </Suspense>
    )
  }
  return pageFor(p)
}

// ⚠ FIRST BRANCH, ABOVE EVERYTHING, AND THAT ORDER IS LOAD-BEARING TWICE.
// A Supabase invite whose `redirect_to` was not allowlisted lands HERE holding
// a live session in the fragment — GoTrue falls back to the Site URL rather
// than erroring, and since the 2026-09-15 swap that can be this site. See
// lib/authRescue for the whole mechanism. Forwarding first is what stops the
// invite being silently dead, AND what keeps the access token out of the
// analytics pageview: posthog builds $current_url from location.href, fragment
// included. `rescueAuthLanding` returns true only when it has navigated.
if (rescueAuthLanding()) {
  // Navigating away. Nothing else may run — rendering or counting a pageview
  // underneath a redirect is exactly what this branch exists to prevent.
}
// Composio OAuth callback — the channels step passes this URL as
// ``callbackUrl`` so the consent popup redirects here on success instead of
// parking on Composio's hosted success page. Auto-close returns the user to
// the wizard tab, where the poll loop picks up the new connection.
else if (window.location.pathname.startsWith('/oauth/callback')) {
  document.body.style.background = '#0a0910'
  document.body.innerHTML =
    '<div style="font: 14px \'IBM Plex Sans Variable\', system-ui, sans-serif; padding: 48px; text-align: center; color: #9a97ad">Connected. You can close this window.</div>'
  setTimeout(() => window.close(), 250)
} else {
  // ⚠ BEFORE ANALYTICS, AND THE ORDER IS LOAD-BEARING. On /invited the
  // fragment holds an owner's or a tenant's invite token (lib/invite.ts):
  // it leaves the address here, into memory, before initAnalytics or any
  // other script can read location.href.
  const invite = isInvitedPath(window.location.pathname) ? takeInviteFromUrl() : null
  // ⚠ INSIDE the else, deliberately. The branch above is the Composio OAuth
  // popup: it belongs to an authenticated wizard session, auto-closes in
  // 250ms, and is not a page anybody visits. Counting it would inflate every
  // marketing figure with a window the visitor never sees, and it is the one
  // path here that carries a signed-in person's context.
  initAnalytics()
  watchLinkClicks()
  // Where this visit came from (utm_* tags, another site's referrer, the first
  // path), kept for the tab's session and sent only with a sign-up
  // (lib/firstTouch). After the invite token has left the address, like
  // everything here that reads it.
  rememberFirstTouch()
  // ⚠ Called here as well as from the consent bar's accept handler, and it is
  // a no-op in every state that has not earned it (see lib/visitorTracking).
  // A returning visitor who already said yes must not be asked again, so the
  // load cannot live only behind the bar.
  maybeLoadVisitorTracker()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <style>{tokensCss}</style>
      {route(invite)}
      <ConsentBar />
    </StrictMode>,
  )
}
