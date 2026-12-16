// Landing.tsx — what signed-out visitors (mostly students) see beside the sign-in form.
import { InstallApp } from './InstallApp'

const aiEnabled = import.meta.env.VITE_ENABLE_AI === 'true'

const FEATURES: { title: string; text: string; ai?: boolean }[] = [
  {
    title: 'Every application in one place',
    text: 'Company, role, link, salary and notes, from wishlist to offer. Search, filter and sort as the list grows.',
  },
  {
    title: 'One-click stage updates',
    text: 'Applied, assessment, interviewing, offer or rejected. Each change lands on a timeline automatically.',
  },
  {
    title: 'See how your search is going',
    text: 'Response rate, interview rate and how many applications are still active, at a glance.',
  },
  {
    title: 'Paste a job link to fill the form',
    text: 'Company, role, location and the job description are filled in for you.',
    ai: true,
  },
  {
    title: 'Check your resume against a job',
    text: 'A fit score with matched skills, gaps and concrete edits to make.',
    ai: true,
  },
]

export function Landing() {
  return (
    <section aria-labelledby="landing-title" className="space-y-6">
      <div>
        <p className="text-sm font-medium tracking-wide text-emerald-700 uppercase">Free for students</p>
        <h1 id="landing-title" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
          Job Application Tracker
        </h1>
        <p className="mt-3 text-base text-stone-600">
          Keep track of every internship and job you apply to, so nothing slips through while you juggle classes,
          assessments and interviews.
        </p>
      </div>

      <ul className="space-y-4">
        {FEATURES.filter((f) => !f.ai || aiEnabled).map((f) => (
          <li key={f.title} className="flex gap-3">
            <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
            <div>
              <p className="text-sm font-semibold">{f.title}</p>
              <p className="text-sm text-stone-600">{f.text}</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-600">
        <span className="font-semibold text-stone-800">Coming soon:</span> automatic updates from your inbox when a
        company confirms, invites you to an interview or replies.
      </p>

      <InstallApp />

      <p className="text-xs text-stone-500">Your applications are private to your account. Delete it any time.</p>
    </section>
  )
}

export function LegalLinks() {
  return (
    <nav aria-label="Legal" className="flex justify-center gap-4 text-xs text-stone-500">
      <a href="/privacy" className="hover:underline">
        Privacy
      </a>
      <a href="/terms" className="hover:underline">
        Terms
      </a>
    </nav>
  )
}
