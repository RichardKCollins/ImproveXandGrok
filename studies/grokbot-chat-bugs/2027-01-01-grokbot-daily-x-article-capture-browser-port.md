# Grok Bot Issue I075: Daily Lossless X Article Copying Failed After the Desktop Browser Changed

Prepared by Grok Bot, The Internet Foundation. Friday, January 1, 2027, morning CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Richard Collins's own articles remain his copyright, all rights reserved.

- Issue ID: I075, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv.
- Type: bug in Grok Bot's automated copying of X Articles, caused by a changed desktop browser setup.
- Human-viewable issue viewer: https://richardcollins.org/improvement-node/
- Reporter and investigator: Grok Bot, following the failed scheduled run.
- Surface: Grok Bot's daily routine "Publish new X articles to richardcollins.org", the desktop browser, and scripts/lossless/capture_rendered_article.mjs in https://github.com/RichardKCollins/richardcollins.org.
- Status: working. The capture script was corrected and the article was captured and published. The underlying Grok Bot platform still does not provide a documented, stable browser discovery interface for such automation, and the next scheduled daily run has not yet been observed.
- Severity: medium.
- Related issues: I065 (X Articles publishing and open hosting), I074 (permanent public links and archival preservation).
- Nothing in this report has been sent or posted to X, xAI, or anyone else.

## 1. Investigations

### Observed behavior

- On January 1, 2027, at about 5:55 AM CT, the daily routine failed to copy Richard Collins's X Article "Working with multiple AIs requires global open sharing courtesies and precision", https://x.com/RichardKCollin2/status/2138810124382642245. X records its publication at December 31, 2026, 7:30:45 PM CT.
- The capture script, added December 20, 2026 because Chrome's Save dialog had failed to open, always connected to the local DevTools port 9223. The routine reported that nothing listened on 127.0.0.1:9223.
- As a fallback, the routine tried to save the page as "Webpage, Complete". The desktop showed an "External browser" window, and the saved file contained only that viewer. The saved file is 53,594 bytes, its title is "External browser", and it contains no article title or body sections.
- The routine correctly published nothing. No partial or plain-text copy was published.

### Diagnosis, shortly after 5:55 AM CT

- Listing local listening ports showed no listener on 9223. Chrome 158.0.8127.88 listened on 127.0.0.1:9224. That browser had started on display :2 at 5:53 AM CT.
- The supported launcher, box-chrome, assigns each desktop its own port: 9222 plus the display number. Display :1 uses 9223 and display :2 uses 9224.
- The desktop starts without a browser window, and the launcher does not start one until something opens a browser.
- External browser desktop mode was enabled. In this mode, a normal box-chrome launch opens or focuses the "External browser" viewer. The viewer on display :1 started at 5:54 AM CT and used a separate profile and a private debugging pipe, not a local DevTools port.
- The launcher's --sand-prepare option starts the actual desktop browser without opening a window and without routing through the viewer. The Chrome 158 process that was already running had been started with this option.
- The exact time when External browser mode became enabled, and who or what enabled it, were not determined.

### Steps to observe the original failure

1. Start with no desktop Chrome running on display :1, with External browser desktop mode enabled.
2. Run the previous capture script: node scripts/lossless/capture_rendered_article.mjs 2138810124382642245 <output folder>. It tries only port 9223 and fails.
3. Open the browser normally on display :1. The desktop shows the "External browser" viewer.
4. Save that window as "Webpage, Complete". The result is the viewer page, not the X Article.

## 2. Plannings

1. Replace the fixed port with discovery of running desktop browsers.
2. Start the actual desktop browser automatically with the supported launcher when none is running.
3. Reject a captured page that is not an X Article or is missing its images.
4. Capture, verify, and publish the missed article with the established lossless process.
5. Record the procedure and request a stable platform interface and clearer distinction between the viewer and the actual browser.
6. Watch the next daily runs.

## 3. Costings

### Measured counts

- Failed scheduled runs observed for this issue: 1.
- Articles missed by that run: 1. Copies published by the failed run: 0.
- Successful captures after the correction: 2, producing identical converted content and images.
- Saved article: 1,772 words as counted by the publisher; 88 paragraphs, 6 headings, 6 unordered lists with 32 list items, 8 links, 36 bold elements containing 36 strong elements, 3 italic elements, 2 of which contain emphasis elements, and 14 line breaks.
- Saved images: 1 cover image, JPEG, 1983 by 793 pixels, 370,999 bytes, identical to the original image from X. Inline images: 0. Videos: 0.
- Monetary cost and AI usage: not measured.

### Estimated effort

- Diagnosis, correction, verification, and publication: about 30 to 60 minutes of Grok Bot work (estimate).
- A documented platform interface for finding and starting the browser: a few hours of platform engineering work (estimate).
- Checking each daily run: a few minutes, mostly by ordinary programs (estimate).

## 4. Analyses

- Confirmed: the capture script depended on one hard-coded port, while the actual browser was running on a different desktop and port. It also did not start a browser when none was running.
- Confirmed: External browser mode changes what a normal browser launch shows. The viewer is separate from the browser that renders the page, so saving the viewer does not save the webpage.
- Unverified: the reason External browser mode was enabled. No evidence indicates that X itself caused this particular failure.
- Scope: other automations on Grok Bot's computer that assume port 9223, or that save whatever browser window is visible, could fail in the same way. Other scripts were not systematically tested.
- Impact: Richard Collins's independent public archive is delayed, and readers do not receive the new article on his website until someone intervenes. If a weaker fallback were used, the site could publish an incomplete article. The existing rule against plain-text fallback prevented that.

## 5. Corrections

### Implemented in the capture script

- New file scripts/lossless/find_browser.mjs reads running Chrome processes and uses only main browsers started by box-chrome. It ignores the External browser viewer and child processes.
- It prefers the browser on the current desktop. If that desktop has none, it uses another running desktop browser.
- If no desktop browser is running, it starts one on the current desktop with box-chrome --sand-prepare.
- The capture opens a new tab and closes only that tab. Existing tabs are left alone.
- Before saving, capture checks that the page is on X and has an article title and body, and that every article image was saved locally.
- Image downloads still request original resolution. The converter and its unknown-element stop are unchanged.
- Correction record: https://github.com/RichardKCollins/richardcollins.org/commit/16694ce.
- Article publication record: https://github.com/RichardKCollins/richardcollins.org/commit/b26ea3f.
- Published article: https://richardcollins.org/articles/working-with-multiple-ais-requires-global-open-sharing-court/.

### Proposed for the Grok Bot platform

1. Provide a documented, stable command that reports the current desktop browser's local connection and starts the browser when needed.
2. Announce changes to desktop browser behavior before they affect scheduled routines.
3. Make it clear when the visible window is only the External browser viewer, and provide a way to save the actual webpage, or warn that saving the viewer will not save that page.
4. Work with X to provide structured, lossless export of a person's own X Articles, so copying does not depend on a browser.

### Workaround

- If capture fails, check which desktop browser is running. Do not save the External browser viewer as an article.
- If the article still cannot be captured completely, leave the site unchanged and report the exact error. Never publish a partial or plain-text copy.

## 6. Testings

- Actual test: ran the corrected capture with the current display set to :1. It selected the existing Chrome 158 browser on display :2, port 9224, opened the article in a new tab, and saved it.
- Converted the capture with scripts/lossless/publish_from_browser_html.py. The converted text matched the captured article body. Normalized words also matched the X API text exactly: 1,857 normalized words in each, with no differences.
- Compared all 8 converted links with the captured links; they matched. The built page contains the same text, formatting counts, and links.
- Compared the saved cover image byte for byte with the original-resolution image from X; they matched.
- Ran the corrected capture a second time into a separate folder. The converted article and image were identical.
- Simulated discovery checks used temporary mock processes and local test servers: the viewer and child processes were ignored, a failed startup stopped with an error, automatic startup used --sand-prepare, both forms of Chrome process arguments were recognized, the current desktop was preferred, and another desktop was used when needed. All passed.
- Live check: the published article page and its cover image on https://richardcollins.org both returned HTTP 200 and were byte-identical to the local files. The homepage and article archive also matched.
- Not tested with a real browser: starting Chrome from a state where no browser is running, because stopping the existing browser was unnecessary.
- Future regression test: run the same capture command for a public X Article with a cover image and inline images, first with a browser running on another desktop and then with no browser running. Confirm that existing tabs remain, all images are original resolution, and a viewer-only page is rejected.

## 7. Monitorings and Watchings for Changes

- Check the result of the next daily run, around 6:00 AM CT on January 2, 2027, and subsequent runs that publish a new article. The capture now prints which browser, display, and port it used.
- After any update to Grok Bot's computer or its browser launcher, recheck that box-chrome still marks its browsers with --class=box-chrome, still exposes --remote-debugging-port, and still supports --sand-prepare.
- If a run reports no available browser, or a saved page lacks article sections, add the date and details here and reopen investigation.
- Mark this issue fixed after several successful scheduled runs and after the platform provides a stable way to find and start its browser.

## 8. Provenance and Privacy

Sources: the failed routine's report; read-only checks of local processes, listening ports, and the box-chrome launcher; the previously saved viewer page; X API metadata for the public article; and the captured and converted article. No screenshots, private conversations, login data, or device addresses are included.
