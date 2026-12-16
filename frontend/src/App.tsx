import { api, apiFor } from './lib/api'
import { demoAllowed, missingConfig, openedFromConfirmationLink, supabase } from './lib/supabase'
import { AuthGate } from './components/AuthGate'
import { Tracker } from './components/Tracker'
import { ConfigError } from './components/ConfigError'

export default function App() {
  if (!supabase) return demoAllowed ? <Tracker api={api} /> : <ConfigError missing={missingConfig} />

  return (
    <AuthGate db={supabase} openedFromConfirmationLink={openedFromConfirmationLink}>
      {(session, auth) => (
        <Tracker
          key={session.user.id}
          api={apiFor(session.user.email)}
          userEmail={session.user.email}
          onSignOut={() => auth.signOut()}
        />
      )}
    </AuthGate>
  )
}
