# API contract

The frontend talks to one interface, `TrackerApi` (`backend/services/api.ts`). Every method resolves to:

```ts
type Result<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }
```

Methods **never throw**. `code` is a stable `UPPER_SNAKE` identifier for programs; `message` is safe to show to users.

## Auth (`backend/services/authService.ts`)

`signIn`, `signUp` (returns `{ needsConfirmation }`), `sendPasswordReset`, `updatePassword`, `sendMagicLink` (existing accounts only), `signOut`. Password reset and magic link reply the same whether or not the email has an account.

| Code                  | When                                    |
| --------------------- | --------------------------------------- |
| `INVALID_EMAIL`       | Not an email address                    |
| `PASSWORD_REQUIRED`   | Sign-in without a password              |
| `WEAK_PASSWORD`       | Under 8 characters                      |
| `INVALID_CREDENTIALS` | Wrong email or password                 |
| `EMAIL_NOT_CONFIRMED` | Account not confirmed yet               |
| `EMAIL_IN_USE`        | Sign-up with an existing email          |
| `SAME_PASSWORD`       | New password equals the old one         |
| `RATE_LIMITED`        | Too many attempts or emails             |
| `AUTH_FAILED`         | Anything else (raw message never shown) |

## Applications

| Method                         | Returns         | Error codes                                                                                                                    |
| ------------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `listApplications()`           | `Application[]` | `LOAD_FAILED`                                                                                                                  |
| `createApplication(input)`     | `Application`   | `COMPANY_REQUIRED`, `ROLE_REQUIRED`, `INVALID_STATUS`, `INVALID_URL`, `INVALID_DATE`, `DESCRIPTION_TOO_LONG`, `DATABASE_ERROR` |
| `updateApplication(id, input)` | `Application`   | same as create, plus `APPLICATION_NOT_FOUND` (demo)                                                                            |
| `updateStatus(id, status)`     | `Application`   | `APPLICATION_NOT_FOUND` (demo), `DATABASE_ERROR`                                                                               |
| `deleteApplication(id)`        | `null`          | `DELETE_FAILED`                                                                                                                |
| `importApplications(inputs)`   | `Application[]` | validation codes with `Row N:` prefix in the message, `IMPORT_FAILED`                                                          |

## Usage

`getUsage()` → `Usage` (`applications`, `maxApplications`, `writesToday`, `maxWritesPerDay`). Any write can also fail with a limit code: `APPLICATION_LIMIT`, `RATE_LIMITED`, `DAILY_LIMIT`, `STORAGE_FULL` (see [LIMITS.md](LIMITS.md)). Sign-up can fail with `SIGNUPS_CLOSED`. Any call returns `SERVER_UNAVAILABLE` when the backend can't be reached (offline, or the Supabase project is paused).

`deleteAccount()` → `null`. Revokes Gmail access (when email sync is on), then calls `delete_my_account()` (migration 0014), which deletes the user from `auth.users`; every table cascades, so all of their data goes with it. Demo mode returns `UNAVAILABLE_IN_DEMO`.

## Resume

| Method                        | Returns          | Error codes                                             |
| ----------------------------- | ---------------- | ------------------------------------------------------- |
| `getResume()`                 | `Resume \| null` | `LOAD_FAILED` (no resume is `data: null`, not an error) |
| `saveResume(content, title?)` | `Resume`         | `RESUME_TOO_SHORT`, `RESUME_TOO_LONG`, `SAVE_FAILED`    |

## AI (Edge Functions)

Both functions take `POST` JSON with the user's `Authorization: Bearer <jwt>` (added by `supabase.functions.invoke`) and reply with the same `{ data, error }` body.

### `parseJobPosting({ text } | { url })` → `parse-job`

Returns `ParsedJob`: `company`, `role`, `location`, `salary`, `employmentType`, `requirements[]` (≤ 12), `summary`, `description` (the text that was read).

### `analyzeFit(applicationId)` → `match-resume`

Returns `FitAnalysis`: `id`, `score` (0–100), `matchedSkills[]`, `missingSkills[]`, `summary`, `suggestions[]` (≤ 5), `model`, `createdAt`. The result is also stored in `ai_analyses`.

### `readJobDescription(applicationId)` → `read-posting`

Reads the application's posting link (through a browser page reader for script-only careers sites; no AI call), saves the text as its `job_description` and returns it. Errors: `NO_LINK` (400), `NOT_FOUND` (404), `FETCH_FAILED` (422), `READER_BUSY` (503).

### AI error codes

| Code                     | HTTP    | When                                                      |
| ------------------------ | ------- | --------------------------------------------------------- |
| `NOTHING_TO_PARSE`       | 400     | No text/URL, or under 50 characters                       |
| `INVALID_URL`            | 400     | Not a public `http(s)` URL (SSRF guard)                   |
| `FETCH_FAILED`           | 422     | Page unreachable, not HTML, or too little text (login/JS) |
| `PARSE_FAILED`           | 422     | Model found no company or role                            |
| `INVALID_ID`             | 400     | `applicationId` is not a UUID                             |
| `APPLICATION_NOT_FOUND`  | 404     | Not found or not owned by the caller                      |
| `NO_RESUME`              | 400     | No default resume saved                                   |
| `NO_JOB_DESCRIPTION`     | 400     | Job description under 100 characters                      |
| `AI_DAILY_LIMIT`         | 429     | `AI_DAILY_LIMIT` calls in 24 h (default 50)               |
| `AUTOFILL_LIMIT`         | 429     | Lifetime auto-fill cap used up (default 3, `app_limits`)  |
| `AI_BAD_OUTPUT`          | 502     | Model output failed validation                            |
| `AI_REQUEST_FAILED`      | 502/429 | LLM API error or network failure                          |
| `AI_NOT_CONFIGURED`      | 503     | `GEMINI_API_KEY` secret missing                           |
| `NOT_SIGNED_IN`          | 401     | Missing or invalid JWT                                    |
| `AI_UNAVAILABLE_IN_DEMO` | —       | Demo mode (no backend to hold the key)                    |

## Email sync

Off unless `emailSyncEnabled` (`VITE_ENABLE_EMAIL_SYNC=true`). See [EMAIL_SYNC.md](EMAIL_SYNC.md).

| Method                                           | Returns                   | Backed by                                                |
| ------------------------------------------------ | ------------------------- | -------------------------------------------------------- |
| `getEmailConnection()`                           | `EmailConnection \| null` | `my_email_connection()`                                  |
| `startEmailConnect()`                            | `{ url }`                 | `email-connect` `{ action: 'start' }`                    |
| `disconnectEmail()`                              | `null`                    | `email-connect` `{ action: 'disconnect' }`               |
| `scanEmail()`                                    | `EmailScanResult`         | `email-scan` `{ timeZone }`                              |
| `listEmailUpdates()`                             | `EmailUpdate[]`           | `email_status_updates`, newest 50                        |
| `applyEmailUpdate(id)`                           | `null`                    | `apply_email_update()`                                   |
| `correctEmailUpdate(id, status \| null)`         | `null`                    | `correct_email_update()`                                 |
| `dismissEmailUpdate(id)`                         | `null`                    | `dismiss_email_update()`                                 |
| `listEmailApplications()`                        | `EmailApplication[]`      | `email_new_applications` (added or suggested), newest 50 |
| `addEmailApplication(id, { company?, role? })`   | `null`                    | `add_email_application()`                                |
| `correctEmailApplication(id, { company, role })` | `null`                    | `correct_email_application()`                            |
| `readEmail(messageId)`                           | `EmailMessage`            | `email-connect` `{ action: 'read', messageId }`          |
| `dismissEmailApplication(id)`                    | `null`                    | `dismiss_email_application()`                            |

| Code                          | When                                                                     |
| ----------------------------- | ------------------------------------------------------------------------ |
| `EMAIL_NOT_CONFIGURED`        | A Google or token secret is missing on the server                        |
| `EMAIL_NOT_CONNECTED`         | Scan without a connected Gmail                                           |
| `EMAIL_RECONNECT`             | Google no longer accepts the saved access (7-day expiry in Testing mode) |
| `EMAIL_GMAIL_DISABLED`        | The Gmail API is off in the Google Cloud project                         |
| `EMAIL_AI_REJECTED`           | The model API rejected the key or request                                |
| `EMAIL_SCAN_FAILED`           | Gmail or the model failed                                                |
| `EMAIL_UPDATE_NOT_FOUND`      | Not the caller's update, or a suggestion already handled                 |
| `EMAIL_UPDATE_NOT_APPLIED`    | Editing (or undoing) an update that isn't applied                        |
| `EMAIL_UPDATE_BAD_STAGE`      | Editing an email's stage to Wishlist                                     |
| `EMAIL_NOT_FOUND`             | Opening an email that isn't one of the caller's job emails, or is gone   |
| `EMAIL_READ_FAILED`           | Gmail failed while opening an email                                      |
| `EMAIL_UPDATE_STALE`          | Undo after the status was changed by hand                                |
| `EMAIL_SUGGESTION_NOT_FOUND`  | Not the caller's suggestion, or one already handled                      |
| `EMAIL_SUGGESTION_INCOMPLETE` | Adding a suggestion with no company or role                              |
| `EMAIL_SUGGESTION_NOT_ADDED`  | Undo on an application that wasn't added                                 |
| `EMAIL_SUGGESTION_STALE`      | Undo after the added application moved past Applied                      |
| `EMAIL_UNAVAILABLE_IN_DEMO`   | Demo mode                                                                |
