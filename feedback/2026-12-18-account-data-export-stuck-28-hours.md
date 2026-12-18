# Account Data Export Stuck After 28+ Hours (`accounts.x.ai/account#data`)

- **Date recorded:** 2026-12-18 12:55 PM CST (`America/Chicago`)
- **Author / Account owner:** Richard Collins (`@RichardKCollin2`, The Internet Foundation)
- **License:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
- **Status:** Evidence record for support follow-up (`support@spacexsi.com`) and product improvement tracking. Not yet sent as a support email unless Richard sends the draft.

## Verified Timeline (`America/Chicago`)

- **2026-12-17, ~8:35 AM CST:** Requested full account data export via `https://accounts.x.ai/account#data` ("Download account data").
- **2026-12-18, 12:43 PM CST (~28 hours later):** Checked email; no export notification or download link received.
- **2026-12-18, 12:44 PM CST:** Opened `https://accounts.x.ai/account#data`. The page showed only a bare **Download** button, with no active job indicator, no receipt, and no export history.
- **2026-12-18, 12:46 PM CST:** Clicked **Download**. A red-triangle toast appeared briefly at the bottom-right and disappeared before a user could finish reading it. A screenshot captured the exact wording:
  > "You should wait a bit to perform this operation again. Export operation can take a few minutes. You'll be notified by email when the export is ready."
- **2026-12-18, 12:51 PM CST:** Verified account settings on `accounts.x.ai` and `https://grok.com/`:
  - Email address on file is correct.
  - Sign-in "through X" works.
  - `https://grok.com/` shows the top five truncated X Grok chat titles under **Chats**, confirming the X Grok account is linked properly.
  - Still no email notification in inbox or spam after 28+ hours.

## Specific Usability and Reliability Gaps Observed

- **Stuck / silent export pipeline:** Server still rate-limits a retry 28+ hours after the original request while claiming the export "can take a few minutes."
- **No receipt or job ID:** Clicking Download produces no permanent confirmation, request timestamp, or reference ID.
- **No log record or export history:** The Data page does not list pending, completed, or failed export jobs.
- **No progress, time estimate, or size estimate:** The user has no way to tell whether the job is queued, running, stalled, or failed, or how large the archive is.
- **No basic account inventory summary:** The interface does not even tell the user how many chats exist or the earliest date on file ("how many chats" and "since when have I been using it").
- **Self-erasing status message:** The bottom-right toast vanishes automatically before the user can read or copy it.
