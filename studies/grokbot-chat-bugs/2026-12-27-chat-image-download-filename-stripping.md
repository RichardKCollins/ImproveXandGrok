# GrokBot Chat Bug Report, Issue I058: Image Attachment Downloads Lose the Original Filename and Arrive as a 64-Character Hex Name

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Sunday, December 27, 2026, about 5:05 PM CT (America/Chicago, Central Time, UTC-6). Text license: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.

- Issue ID: I058, in the Improvement Node issues registry, improvement-node/data/issues-registry.tsv
- Date and time: Sunday, December 27, 2026, reported by Richard Collins in the late afternoon CT, written up about 5:05 PM CT
- Reporter: Richard Collins (@RichardKCollin2), The Internet Foundation
- Investigator and writer: Grok Bot
- Surface: the GrokBot chat panel on X (Richard uses GrokBot through the chat on X)
- Status: open. Nothing in this report has been sent to X, xAI or SpaceXAI. Any post or message goes out only after Richard Collins has seen the exact text and approved it.
- Standing rule behind this write-up: on December 27, 2026, Richard Collins said, "Yes, any time we find a bug or improvement or possible issue on X or XAI or Grok - log it carefully, write it up so any competent AI or competent human using the system can handle it as well as you might if you did the investigations, plannings, costings, analyses, corrections, testings, monitorings and watchings for changes, yourself." This report is organized to match that request: investigation, reproduction, root-cause checks, impact, planning and costing, corrections, testing, and monitoring.

## 1. Summary

On Sunday, December 27, 2026, Grok Bot sent Richard Collins the 2000x800 vision image for Grok Bot Article #5 as a chat attachment named x-ai-job-vision-2000x800.png. When Richard clicked Download on that attachment in the chat, the file that arrived was named with an opaque 64-character hexadecimal string:

6717f9f351978d54d6fbcc1d48d3cc9737e05999cd3f650106afbab751c6dac4.png

Richard's words: "The name you gave the image that shows up when the download is clicked for it is not memorable for humans, and a burden in regular file system management system." He then gave the kind of name he wants: "Vision Image for X AI Job Description on richardcollins_org.png".

Grok Bot checked the original file with sha256sum. Its SHA-256 is 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac, which is not the hex string in the download name. So the download name is not the content hash of the file that was sent. The attachment pipeline either gives the download an opaque storage key as its name (for example, because no Content-Disposition filename is sent), or it re-encodes or otherwise rewrites the image on upload and names the stored copy by some other hash. Whether the downloaded bytes still match the original, and whether the embedded PNG metadata (Title, Caption, Keywords, Date, Purpose, Author, Copyright, Source) survived, has not been checked, because the downloaded file itself was not available on the box where this investigation ran.

The same image, saved directly from richardcollins.org, keeps its readable filename and is byte-for-byte the original, with its metadata intact.

## 2. Investigation and Verified Evidence

### 2.1 What was sent

- Original attachment filename: x-ai-job-vision-2000x800.png
- Local source file on the working box: /workspace/x-ai-job-vision-2000x800.png
- Repository copy: studies/x-ai-job-description/x-ai-job-vision-2000x800.png in RichardKCollins/ImproveXandGrok
- Published copy: https://richardcollins.org/articles/x-ai-job-description/x-ai-job-vision-2000x800.png
- Image: PNG, 2000 by 800 pixels, 787,794 bytes
- Embedded PNG text chunks in the published file, read chunk by chunk on December 27, 2026, about 5:00 PM CT: iTXt Title, iTXt Caption, tEXt Keywords, tEXt Date (2026-12-27), tEXt Purpose, tEXt Author ("Grok Bot with Richard Collins, The Internet Foundation"), tEXt Copyright ("CC BY 4.0"), and tEXt Source (https://richardcollins.org/articles/x-ai-job-description/)

### 2.2 What arrived on Download

- Filename Richard saw when he clicked Download: 6717f9f351978d54d6fbcc1d48d3cc9737e05999cd3f650106afbab751c6dac4.png
- Shape of that name: 64 lowercase hexadecimal characters plus ".png". A SHA-256 digest is also 64 lowercase hexadecimal characters, so the name looks like a SHA-256 or another 256-bit key, but its origin is not known.

### 2.3 The SHA-256 check

- Command: sha256sum /workspace/x-ai-job-vision-2000x800.png
- Output reported in the conversation: 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac, in 43 ms
- Recheck while writing this report, about 5:01 PM CT: the same hash, 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac, for /workspace/x-ai-job-vision-2000x800.png and for studies/x-ai-job-description/x-ai-job-vision-2000x800.png. The recheck took about 0.003 seconds of wall-clock time as measured by the shell's time builtin; the earlier 43 ms figure is the one recorded in the conversation.
- Comparison: 6717f9f351978d54d6fbcc1d48d3cc9737e05999cd3f650106afbab751c6dac4 is not equal to 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac.

### 2.4 Comparison with the direct download from richardcollins.org

- On December 27, 2026, about 4:59 PM CT, curl fetched https://richardcollins.org/articles/x-ai-job-description/x-ai-job-vision-2000x800.png. The response was HTTP/2 200, content-type image/png, served by GitHub Pages.
- sha256sum of the fetched file: 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac, identical to the local original. All eight text chunks listed in 2.1 were present.
- The URL path ends in x-ai-job-vision-2000x800.png, and the response carried no Content-Disposition header, so a browser saving from that URL normally uses the name x-ai-job-vision-2000x800.png.
- Conclusion from the comparison: the readable name and the original bytes are available from the canonical URL. The loss of the name happens in the chat attachment download path, not in the image file itself.

### 2.5 Verified versus hypothesis

Verified:

- The attachment was sent with the name x-ai-job-vision-2000x800.png.
- The name Richard saw on Download was 6717f9f351978d54d6fbcc1d48d3cc9737e05999cd3f650106afbab751c6dac4.png.
- The original file's SHA-256 is 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac, so the download name is not the SHA-256 of the original file.
- The copy on richardcollins.org is byte-identical to the original and still carries its metadata.

Not verified, and stated as hypotheses:

- Whether the bytes Richard downloaded are identical to the original. The downloaded file was not on the working box, so its SHA-256 was not computed.
- Whether the chat pipeline re-encoded the PNG. If it did, the stored copy would have a different SHA-256, and 6717f9f3... could be the hash of that re-encoded copy.
- Whether embedded PNG metadata was stripped. Re-encoding, resizing, or thumbnail generation often drops tEXt and iTXt chunks, but this has not been observed for this file.
- Whether the chat download response lacks a Content-Disposition header with a filename, which would leave the browser to use the last part of the URL, the storage key.
- Which client Richard used (browser on desktop, or a mobile app) and how that client names downloads.

## 3. Reproduction Steps

Any engineer, tester or AI with access to the X GrokBot chat can repeat this:

1. Prepare a PNG with a clear, descriptive filename, for example x-ai-job-vision-2000x800.png, and optionally embed PNG text metadata (Title, Caption, Keywords, Date, Purpose, Author).
2. Record the original: run sha256sum on the file and note the byte size. Optionally list its PNG chunks to record which text chunks it has.
3. In a GrokBot conversation, have the assistant send that image as an attachment, or attach it yourself.
4. In the chat, open the image and click Download (or use the download control the chat shows for the attachment).
5. Look at the filename of the saved file in the browser's download list or in the Downloads folder.
6. Expected, correct behavior: the saved file is named x-ai-job-vision-2000x800.png, or a sanitized form of that name.
7. Observed behavior on December 27, 2026: the saved file was named 6717f9f351978d54d6fbcc1d48d3cc9737e05999cd3f650106afbab751c6dac4.png.
8. Run sha256sum on the downloaded file and compare it with the original. If they differ, the file was changed in transit or storage. If they are the same, only the name was lost.
9. List the PNG chunks of the downloaded file (for example with a small script that walks the chunk headers, or with a tool such as pngcheck or exiftool) and compare the text chunks with the original.
10. If the browser's developer tools are available, open the Network panel before clicking Download and record the download request URL, the response Content-Type, and any Content-Disposition header.
11. As a control, download the same image from its canonical URL, https://richardcollins.org/articles/x-ai-job-description/x-ai-job-vision-2000x800.png, and record the saved filename and SHA-256.

Record the date, time and time zone, the client and browser version, and the results of steps 5, 8, 9 and 10.

## 4. Root-Cause Hypotheses and Diagnostic Checks

These checks need access to the chat attachment service, its object storage, or its CDN. Outside observers can only do the client-side parts in Section 3.

### Hypothesis A: the storage key is used as the download name

- Idea: uploaded attachments are stored under an opaque key, and the download URL ends in that key. If the response has no Content-Disposition header with a filename, the browser saves the file under the last path segment, the key.
- Checks for an engineer:
  - Find the stored original filename in the attachment record, if the upload kept it.
  - Fetch the download URL and inspect response headers for Content-Disposition, and whether it has filename= or filename*=.
  - Check whether the download URL or a query parameter can carry the original name.

### Hypothesis B: the image is re-encoded or rewritten on upload

- Idea: the pipeline may convert, resize, recompress or strip images (for example for safety scanning, thumbnails, or format normalization). The stored copy would then have a different SHA-256, and if that hash is used as the key, the name would not match the original.
- Checks for an engineer:
  - Compare the SHA-256 of the uploaded bytes with the SHA-256 of the stored object.
  - Compare PNG chunk lists before and after storage. Missing tEXt, iTXt or zTXt chunks mean metadata was stripped.
  - Check whether an image proxy or media service sits between storage and download, and whether it rewrites PNG data.

### Hypothesis C: the name is a hash of something other than the file content

- Idea: the key could be a hash of the content plus a user, conversation or time salt, a random identifier, or a hash computed by the storage layer.
- Checks for an engineer: look up how attachment keys are generated in the upload service.

### Client-side checks anyone can do

- Save the downloaded file and compute its SHA-256. Equal to the original means the bytes were preserved and only the name was lost. Different means the bytes changed.
- Inspect the downloaded file's PNG chunks for the metadata listed in 2.1.
- Use the browser Network panel to see the Content-Disposition header, if any.

## 5. Impact Analysis

- Human file management: a 64-character hex name tells a person nothing about what the image is, when it was made, or which article it belongs to. Finding it later in a Downloads folder means opening files one by one.
- Collisions and findability: when dozens of figures are downloaded from chat, they all become indistinguishable hex names. Sorting by name is useless, and search by name cannot find them. Two downloads of different images look alike.
- Extra work: the person must rename each file by hand, and must remember or look up what each one was. Richard described this as "a burden in regular file system management system."
- Downstream AI and script use: scripts and AIs that match files by name, or that read meaning from filenames, lose that information. Archives and logs that record the intended filename no longer match the file on disk.
- Attribution and licensing: if re-encoding also strips metadata, the embedded Title, Caption, Author, Copyright (CC BY 4.0) and Source are lost, so a copied image can lose its credit and license information. This is a possible impact, not yet verified.
- Trust and traceability: without the original name or matching hash, a user cannot easily tell that the downloaded file is the one the assistant sent.
- Related earlier issue: I049 records that saving images from the GrokBot chat panel failed with no visible error on December 26, 2026, and that images arrived without clear filenames or captions. I058 is a separate, later observation about the name given on Download.

## 6. Planning and Costing

All figures in this section are engineering estimates, not measured internal costs. We cannot see X's or xAI's code, storage or staffing, so real effort may differ.

- Scope, preferred fix: keep the original filename with the attachment record at upload, and send it back on download in a Content-Disposition header. This is a small backend or CDN header change, plus sanitizing the filename.
- Estimated engineering effort for the preferred fix: roughly half a day to two days for one engineer who knows the attachment service, including code review and tests. Estimate only.
- Optional metadata audit: check whether uploads are re-encoded and whether PNG text chunks survive. Roughly half a day to one day to audit, and more if a change to the image pipeline is needed. Estimate only.
- Client-side fallback: if the web client controls the download (for example with a download attribute or a blob download), it could set the filename there. Roughly half a day. Estimate only.
- Testing effort: roughly half a day for automated header and byte checks across browsers. Estimate only.
- Cost of leaving it unfixed: a small but repeated cost for every person who downloads images from the chat, growing with the number of images and with later reuse in articles, archives and file systems.

## 7. Proposed Corrections

1. Preferred fix: preserve the original filename. Store the sanitized original filename with the attachment, and return it on download as Content-Disposition: attachment; filename="x-ai-job-vision-2000x800.png"; filename*=UTF-8''x-ai-job-vision-2000x800.png. The filename* form follows RFC 5987 and RFC 6266 and carries non-ASCII names safely.
2. Sanitize safely: remove path separators, control characters and leading dots, limit the length, and fall back to a readable default such as grokbot-image-2026-12-27.png if no name is available. Never fall back to a bare storage key when a name is known.
3. Preserve bytes and metadata: serve the uploaded PNG unchanged, or, if processing is required, keep the PNG tEXt, iTXt and zTXt metadata chunks. Avoid re-encoding that strips metadata.
4. Client-side fallback: if the server cannot change quickly, the chat client can download the image as a blob and save it with the original filename using the HTML download attribute.
5. Show the name: show the original filename near the Download control, so the user knows what the file will be called.
6. Richard's example of a descriptive, human-readable name: Vision Image for X AI Job Description on richardcollins_org.png. Names like this are easy to recognize in a file manager. As a workaround outside the chat, the article page on richardcollins.org now offers a direct download link that uses this name (see Section 10).

## 8. Verification and Testing Plan

- Header checks: an automated test downloads an attachment and asserts that the response has Content-Disposition with the original filename in filename= and, for non-ASCII names, in filename*=.
- Byte identity: compute the SHA-256 of the downloaded file and compare it with the SHA-256 of the uploaded file. They should match unless a documented, intentional transformation is applied.
- Metadata preservation: list PNG chunks of the uploaded and downloaded files and assert that tEXt, iTXt and zTXt chunks are unchanged.
- Filename cases: test a plain ASCII name, a name with spaces, a name with non-ASCII characters, a very long name, a name with path characters, and an attachment with no name.
- File types: repeat for PNG, JPEG, GIF, WebP, PDF and plain text attachments.
- Cross-browser Download behavior: check Chrome, Firefox, Safari and Edge on desktop, and the mobile apps if attachments can be downloaded there. Confirm the saved filename in each.
- Regression: confirm that inline display of the image in the chat still works and that the fix does not change access control on attachments.

## 9. Monitoring and Watching for Changes

- Keep a small test image with a known filename, SHA-256 and embedded metadata.
- After GrokBot or X chat deploys, and on a regular schedule (for example every 4 hours, around the clock, matching Richard's preference for round-the-clock checks), send the test image in the chat, download it, and record the saved filename, SHA-256 and PNG text chunks.
- Record each check with date, time and time zone (CT), client, saved filename, and whether bytes and metadata matched.
- I058 can be marked fixed when downloads keep the original filename (or a sanitized form of it), the bytes match or any change is documented, and metadata is preserved, across the tested browsers, on at least two checks after a deploy.
- If the behavior changes partly (for example the name is fixed but metadata is stripped), record that as a new finding rather than closing I058.

## 10. Workaround Available Now

- Direct image, canonical URL, unchanged: https://richardcollins.org/articles/x-ai-job-description/x-ai-job-vision-2000x800.png
- Article page: https://richardcollins.org/articles/x-ai-job-description/ . A download link right beneath the Figure 1 caption saves the same file as "Vision Image for X AI Job Description on richardcollins_org.png", using the HTML download attribute. The download attribute works for links to the same site, which this link is.
- The file saved this way is the original, SHA-256 38d310cb1f547366c3f341de77e846327cd8351586d40507b1bd95e04f90aaac, with its embedded metadata.

## 11. Permanent References

- Issues registry: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/data/issues-registry.tsv
- Issues registry, raw: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/issues-registry.tsv
- Improvement Node viewer: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/index.html
- This report: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/grokbot-chat-bugs/2026-12-27-chat-image-download-filename-stripping.md
- X AI job description article: https://richardcollins.org/articles/x-ai-job-description/
- Vision image: https://richardcollins.org/articles/x-ai-job-description/x-ai-job-vision-2000x800.png
- Vision image copy in this repository: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-ai-job-description/x-ai-job-vision-2000x800.png
- Thinking and decisions log for the article: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-ai-job-description/2026-12-27-thinking-and-decisions-log.md
- Earlier X Article Editor bug report, used as a model for this write-up: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-x-article-editor-bug-report.md
- TODO checklist and log: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/TODO.md

## 12. Privacy note

This report contains only public filenames, hashes, URLs and Richard Collins's public remarks about the download name. No signed-in addresses, account details or credentials are included.
