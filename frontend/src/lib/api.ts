// api.ts — picks the TrackerApi implementation for this build.
import { createSupabaseApi } from '@backend/services/supabaseApi'
import type { TrackerApi } from '@backend/services/api'
import { emailSyncAllowed, parseEmailList } from '@backend/services/emailSyncAccess'
import { createDemoApi } from './demoApi'
import { supabase } from './supabase'

// AI stays off until the edge functions are deployed (docs/AI_FEATURES.md).
const aiEnabled = import.meta.env.VITE_ENABLE_AI === 'true'
// Inbox sync stays off until its edge functions and Google client are set up (docs/EMAIL_SYNC.md).
const emailSyncEnabled = import.meta.env.VITE_ENABLE_EMAIL_SYNC === 'true'

export const api = supabase ? createSupabaseApi(supabase, { aiEnabled, emailSyncEnabled }) : createDemoApi()

// Gmail sync can be limited to invited emails until Google verifies the app.
const emailSyncUsers = parseEmailList(import.meta.env.VITE_EMAIL_SYNC_USERS)

/** The API for one signed-in user: hides Gmail sync unless they're on the invite list. */
export function apiFor(email: string | undefined): TrackerApi {
  if (!api.emailSyncEnabled || emailSyncAllowed(emailSyncUsers, email)) return api
  return { ...api, emailSyncEnabled: false }
}
