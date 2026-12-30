# Grok Bot Chat Bug Report, Issue I046: Long URLs in the X Grok Bot Chat Panel Are Truncated, and Copying Carries the Truncated Text

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Wednesday, December 30, 2026, CT (America/Chicago, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I046, in improvement-node/data/issues-registry.tsv.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Status: open. Severity changed from low to medium on December 30, 2026, because the truncation now breaks copied commands.
- Related: I047 (copying Markdown links drops the underlying URLs), I050 (fenced code blocks require sideways scrolling), I051 ("Copy response" formatting), I061 (forced URL auto-conversion), and I069 (Python attachment needs a download button).
- Nothing in this report has been sent to X, xAI or SpaceXAI.

## 1. Summary

The X Grok Bot chat panel shortens long bare URLs. On December 30, 2026, copying such a URL into a terminal copied the shortened display text, not the full address, and the resulting command failed.

## 2. Investigations

- December 26, 2026: Richard Collins observed that the narrow right-side Grok Bot chat panel on X visually truncates long bare https:// URLs. Earlier evidence in the registry quotes him: "Every url was truncated".
- December 30, 2026, 3:17 AM CT: Richard copied a wget command from the chat into a terminal. The original command contained https://richardcollins.org/tools/xcheck/check-x-archive.py.
- The pasted URL had lost its https:// and its tail was replaced by a single ellipsis character (…). wget requested check-x-%E2%80%A6 and received HTTP 404. %E2%80%A6 is the percent-encoded UTF-8 form of the ellipsis character.
- Conclusion from this observation: in this case, copying carried the truncated display text rather than the full URL. The issue is therefore not only visual.
- The user's private terminal details are omitted.
- Not verified: the exact implementation causing this, whether the command was plain text, inline code or a fenced code block, whether the clickable link target itself remained correct, and whether the same behavior occurs in other browsers, on mobile, or in the standalone Grok Bot app.
- To reproduce: send a test chat message containing the same full URL as a bare link, select and copy it in the narrow chat panel, and paste it into a plain-text editor. Compare the pasted text with the original byte for byte.

## 3. Plannings

1. Until fixed, use short URLs or give commands in a form that has been verified to copy fully, and check commands before relying on them.
2. Reproduce in a test conversation across plain text, inline code, fenced code, and Markdown links.
3. Make copying preserve the original URL, then run the tests below.

## 4. Costings

- Observed: 1 failed wget request on December 30, 2026, involving 1 URL.
- Estimated fix: 0.5 to 1 working day for preserving copied URLs, plus 0.5 to 1 working day for wrapping, display, and cross-client testing.
- User cost: unnoticed failed commands and time spent finding and correcting the full address. Not measured.
- The effort for this write-up is recorded in studies/effort-and-cost/task-effort-and-cost-log.tsv.

## 5. Analyses

- Hypothesis, unverified: the renderer rewrites the URL text itself, removing https:// and inserting an ellipsis, instead of shortening only the visual presentation. A plain-text selection would then copy the rewritten text.
- Another possibility, also unverified, is that a copy handler modifies the clipboard content.
- Impact: users who copy commands, citations, or addresses get broken text without warning. Automated scripts receiving such text would also fail.
- I047 is a related copy failure in which Markdown links lose their underlying URLs.

## 6. Corrections

1. When copying a URL or a command containing one, put the complete original URL, including https://, on the clipboard in both plain-text and HTML formats.
2. Wrap long URLs visually in narrow panels, or provide an obvious way to reveal and copy the full address.
3. Provide a copy button for commands that copies the exact original command.
4. Workaround: Grok Bot published a shorter root path for this script, https://richardcollins.org/xc.py. Other options are clicking through to the page and copying the address from the browser's address bar, or asking for the file as a download once download attachments work reliably (I069).

## 7. Testings

1. In narrow and wide chat panels, copy short and long URLs from plain text, inline code, fenced code, lists, and Markdown links.
2. Paste into a plain-text editor and a terminal. Confirm the full scheme, host, path, query string, and fragment are preserved, including Unicode and percent-encoded characters.
3. Run a harmless wget command copied from chat against a test file and confirm HTTP 200.
4. Test both keyboard selection and copy buttons, and repeat on other browsers and mobile.
5. Regression: clicking links still opens the intended address, and ordinary plain text is not converted into unwanted links (I061).

## 8. Monitorings and Watchings for Changes

- Re-check weekly, starting the week of January 4, 2027, and after X or Grok Bot chat releases, by copying a long bare URL from the narrow chat panel.
- Record new reports here with the time in CT, omitting private terminal details.
- Mark fixed only after the tests in section 7 pass. Reopen if truncated copies return.
- Refresh https://richardcollins.org/improvement-node/ whenever the registry changes.

### 8.1 Monitoring log

- December 26, 2026: visual truncation of long bare URLs recorded as I046.
- December 30, 2026, 3:17 AM CT: a copied wget command contained a truncated URL and returned HTTP 404.

## 9. Provenance

- Source: the I046 registry entry from December 26, 2026, and the report of Richard Collins's copy and terminal use at 3:17 AM CT on December 30, 2026.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
