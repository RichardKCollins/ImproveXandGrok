import csv,io,statistics,re,os,sys
D='/workspace/ImproveXandGrok/studies/effort-and-cost/'
U='unmeasured'
C13='conversations/13-2026-12-26-0600-to-1644-improvement-node-grok-4-7-50-site-audit-xae-bugs-and-read-only-sharing.md'
C15='conversations/15-2026-12-26-1730-to-2026-12-27-1915-grokbot-charter-x-ai-job-description-hex-download-names-visual-banners-logging-images-and-save-and-exit.md'
C16='conversations/16-2026-12-27-2118-to-2026-12-28-0103-dropped-message-red-error-nuclear-chem-pdf-share-link-speech-fft-localhost-and-breaking-up-os-browsers.md'
G='https://github.com/RichardKCollins/'
R=[
('R001','2026-12-26','unmeasured (morning, before 6:25 PM CT reset)','browser-check','X home layout pilot check (hit login wall)','open x.com/home in box browser; detect logged-out page; report',U,U,0,U,U,'0.1','weekly limit 50% -> 50.1% (Grok Bot share 41.7% -> 41.8%), usage report read right after',U,G+'ImproveXandGrok/blob/main/'+C13,C13+' line ~258'),
('R002','2026-12-26','unmeasured start; 99 s duration','audit-and-study','X Today\'s News structural pass (78 stories, duplicate citations)','read Today\'s News stories; count citations and repeats; summarize',0,U,U,U,99,'0.6','weekly limit 50.1% -> 50.7% (Grok Bot share 41.8% -> 42.3%)',U,G+'ImproveXandGrok/blob/main/'+C13,C13+' line ~354'),
('R003','2026-12-26','unmeasured start; 61 s duration','audit-and-study','X Today\'s News second pass (130 posts + 3 web searches)','search X posts about the panel; 3 web searches; summarize with cited posts',0,U,U,U,61,'0.3','weekly limit 50.7% -> 51% (Grok Bot share 42.3% -> 42.6%)',U,G+'ImproveXandGrok/blob/main/'+C13,C13+' line ~382'),
('R004','2026-12-26','unmeasured','audit-and-study','Dec 26 extended audit/experiment push (stopped early of a 10% budget)','continued X/Grok audit work after 10% budget given',U,U,U,U,U,'1.0 (Grok Bot share only)','Grok Bot share 42.6% -> 43.6%; total weekly limit delta not recorded',U,G+'ImproveXandGrok/blob/main/'+C13,C13+' line ~478'),
('R005','2026-12-27','4:40-4:47 PM CT','article-with-banner','X AI job description: 2000x800 vision image, decision log, 42-row matrix TSV','2 repo pulls; ~8 headless Chrome renders to tune layout; PNG metadata embed+verify; 2 copy-button checks; push',U,U,U,U,420,U,'not measured',U,G+'ImproveXandGrok/commit/ad1b2e7',C15+' line ~196 effort note (about 7 min)'),
('R006','2026-12-27','4:59-5:05 PM CT','article-update','Add named PNG download link to x-ai-job-description page','python edit; git; sha256sum; curl checks; TSV validator; viewer build; 1 timed-out headless Chrome check',0,U,U,U,360,U,'not measured',U,'https://richardcollins.org/articles/x-ai-job-description/',C15+' line ~269 effort note (about 6 min)'),
('R007','2026-12-27','about 9:19 PM CT (push 1.608 s)','issue-writeup','Log I059 disappearing red error / dropped message','write study; registry row; viewer rebuild; TODO; push; raw check',0,1,1,21116,U,U,'not measured',U,G+'ImproveXandGrok/commit/38e2f3d',C16+' line ~88 (only push time 1.608 s measured, raw check 0.145 s)'),
('R008','2026-12-27','9:22-9:30 PM CT','article-with-banner','Nuclear-chem Gemini conversation article (9 turns) + 2000x800 visual map','2 text fetches; 1 headless Chrome render; build HTML; 1 push; 14 live checks (5 initial 404s)',U,14,1,64301,540,U,'not measured',U,'https://richardcollins.org/articles/nuclear-chem-industry/',C16+' line ~94 (about 9 min); commit 18dc33b'),
('R009','2026-12-27','9:33-9:36 PM CT','article-update','Nuclear-chem article: add Turn 10 from PDF','read 12-page PDF; 1 public-share re-check; edit HTML; 1 push; 8 live checks',0,8,1,71573,180,U,'not measured',U,'https://richardcollins.org/articles/nuclear-chem-industry/',C16+' line ~127 (about 3 min); commit 4efb2e2'),
('R010','2026-12-28','12:42-12:50 AM CT','article-with-banner','Speech FFT Gemini conversation article (21 turns) + 2000x800 visual map','2 share-link fetches; 3 headless Chrome renders; 1 alias check; 18 screenshot downloads; 1 push; ~20 live checks (7 initial 404s)',U,20,1,77666,480,U,'not measured',U,'https://richardcollins.org/articles/speech-fft-bands/',C16+' line ~171 (about 8 min); commit 5556e79'),
('R011','2026-12-28','12:57-1:02 AM CT','article-with-banner','Breaking up Operating Systems, Browsers and Device Handling (Article #8)','draft HTML+analysis; 2 image generations; 1 push; 10 polling rounds x 3 URLs',2,30,1,41489,330,U,'not measured',U,'https://richardcollins.org/articles/breaking-up-os-browsers/',C16+' line ~204; commit 34dbcf3'),
('R012','2026-12-28','about 5:53-5:57 AM CT','x-article-publish','Morning routine: publish 2 new X articles to richardcollins.org','find new X articles; capture 2 losslessly; build pages; push',0,U,1,U,211,U,'not measured',U,G+'richardcollins.org/commit/9f5a5b7','routine run report relayed by parent agent, Dec 28 2026'),
('R013','2026-12-28','about 5:59-6:09 AM CT','daily-log-archive','Archive conversation log Parts 15-16 with assets and manifests','read transcripts; write Parts 15-16; X Article copies; image assets; manifests; push',0,U,1,U,582,U,'not measured',U,G+'ImproveXandGrok/commit/c46e5b6','routine run report relayed by parent agent; git log c46e5b6'),
('R014','2026-12-28','8:10:40-8:12:53 AM CT','issue-writeup','Log I060-I062 X Chat narrow layout, URL auto-convert, no feedback','review screenprint privately; write study; 3 registry rows; viewer; TODO; push; verify links',0,U,1,18814,133,U,'not measured',U,G+'ImproveXandGrok/commit/5076e1661ca439e33687a4eb5d8ba852657003f7','chat report Dec 28 2026 8:12 AM CT; git log 5076e16'),
('R015','2026-12-28','8:26:05-8:27:42 AM CT','issue-update','Append $Regi cashtag popup detail to I061','edit study; registry row; viewer; TODO; push; verify links',0,U,1,24478,97,U,'not measured',U,G+'ImproveXandGrok/commit/4ad93af9cfbd88c00578045d5f645438edec7592','chat report Dec 28 2026 8:27 AM CT; git log 4ad93af'),
('R016','2026-12-28','8:49-8:58 AM CT','article-with-banner','Counting, Memory, and Lossless Formats (Article #9)','draft Markdown+HTML; 4 scene generations; combine 2000x800 banner; embed metadata; 1 push; ~30 HTTP checks',4,30,1,2377526,570,U,'not measured',U,'https://richardcollins.org/articles/counting-memory-and-lossless-formats/','chat report Dec 28 2026 8:58 AM CT (31,894 HTML + 21,135 MD + 2,324,497 PNG bytes); commit 19d5d8c'),
('R017','2026-12-28','9:31-9:35 AM CT','article-with-banner','Estimating AI and Human Work (Article #10)','draft Markdown; 4 scene generations; combine 2000x800 banner; embed metadata; add X Article Editor copy button; 1 push; ~13 HTTP checks (7 deploy 404s)',4,13,1,2603346,232,U,'not measured',U,'https://richardcollins.org/articles/estimating-ai-and-human-work/','GB-62 run Dec 28 2026 (18,069 HTML + 9,557 MD + 2,575,720 PNG bytes); commit 69ec7b3'),
('R018', '2026-12-28', '5:38:43 PM-5:46:43 PM CT', 'x-article-publish', 'Publish Identifying an MSI.SDR Board, Gravitational Energy Density (31-turn Gemini conversation)', 'inspect two Gemini exports; extract and sanitize 31 turns; extract 6 PDF plots; write HTML and full Markdown; privacy scan; rebuild site; push; verify live pages and images; 3 headless Chrome attempts timed out', 0, 18, 1, 643378, 480, 'unmeasured', 'not measured', 'unmeasured', 'https://richardcollins.org/articles/gravitational-energy-density/', 'GB-63 run Dec 28 2026 (214968 HTML + 147759 Markdown + 280651 six PNG bytes); 8 deploy 404s among 18 HTTP checks; duration ends before effort-log commit; commit aa7bbc0'),
('R019', '2026-12-28', '5:53:07 PM-6:02:55 PM CT', 'article-update', 'Add final PlutoSDR test run and panoramic banner to gravitational energy density paper', 'inspect 13-page follow-up PDF; compare existing turns; append 2 sanitized turns and Richard note; generate and correct 2000x800 banner; update HTML and Markdown; privacy scan; rebuild site; push; verify live pages and banner', 3, 10, 1, 2976003, 588, 'unmeasured', 'not measured', 'unmeasured', 'https://richardcollins.org/articles/gravitational-energy-density/', 'GB-63 run Dec 28 2026 (222552 HTML + 153751 Markdown + 2599700 banner PNG bytes; identical banner copy also saved outside repo); 10 HTTP checks; duration ends before effort-log commit; commit 05bbff4'),
]
cols=['run_id','date_ct','time_window_ct','task_type','title','steps_taken','images_generated','http_checks','git_pushes','output_bytes','wall_clock_sec','weekly_alloc_pct_delta','alloc_basis','implied_usd','evidence_url','source_basis']
rows=[[str(x) for x in r] for r in R]
for r in rows: assert len(r)==16, r[0]
def hdr(title,n,desc):
  return ['# format: TIF-Delimited-Inventory-v0.1 (tab-separated, UTF-8, # header lines)','# title: '+title,'# description: '+desc,'# created: 2026-12-28 (America/Chicago, CT)','# author: Grok Bot with Richard Collins, The Internet Foundation','# license: CC BY 4.0','# missing-values: unmeasured = not measured or not recorded at the time; never estimated','# rows: %d'%n]
with open(D+'task-effort-and-cost-log.tsv','w') as f:
  f.write('\n'.join(hdr('Grok Bot task effort and cost log (actuals)',len(rows),'One row per real measured run, Dec 26-28 2026; implied_usd = (monthly_plan_usd/4.333)*(weekly_alloc_pct_delta/100), unmeasured while plan rate is unverified'))+'\n'+'\t'.join(cols)+'\n'+''.join('\t'.join(r)+'\n' for r in rows))
names={'article-with-banner':'Illustrated article with banner/visual','article-update':'Update an existing article','issue-writeup':'New X/Grok issue write-up','issue-update':'Append detail to an existing issue','daily-log-archive':'Daily conversation log archive','x-article-publish':'Publish new X articles to richardcollins.org','audit-and-study':'Focused audit or study pass','browser-check':'Single browser page check'}
guide={'article-with-banner':'Budget ~6-10 min wall clock plus image generation; most time is drafting and GitHub Pages deploy polling (404s for ~1 min after push)','article-update':'Budget ~3-6 min; dominated by edit, push and deploy polling','issue-writeup':'Budget ~2-3 min for a single-issue study with registry/viewer/TODO update','issue-update':'Budget ~2 min','daily-log-archive':'Budget ~10 min for 2 parts with assets','x-article-publish':'Budget ~4 min for 2 articles','audit-and-study':'Measured 0.3-0.6% weekly limit per 1-2 min focused pass; budget in % with a stop rule','browser-check':'Small; one measured 0.1% (resolution floor)'}
by={}
for r in rows: by.setdefault(r[3],[]).append(r)
def nums(v): return [float(x) for x in v if re.fullmatch(r'[0-9.]+',x)]
rc=['task_type','display_name','typical_steps','sample_runs','min_sec','median_sec','max_sec','typical_images','typical_http_checks','observed_alloc_pct_range','contract_estimate_guidance']
out=[]
def fmt(x): return U if x is None else ('%g'%x)
for t in names:
  g=by.get(t,[]);
  if not g: continue
  w=nums([r[10] for r in g]); im=nums([r[6] for r in g]); hc=nums([r[7] for r in g]); al=nums([r[11].split()[0] for r in g if r[11]!=U])
  out.append([t,names[t],max((r[5] for r in g),key=len),str(len(g)),fmt(min(w) if w else None),fmt(statistics.median(w) if w else None),fmt(max(w) if w else None),fmt(statistics.median(im) if im else None),fmt(statistics.median(hc) if hc else None),(('%g-%g%%'%(min(al),max(al))) if al else U),guide[t]])
with open(D+'task-step-recipes.tsv','w') as f:
  f.write('\n'.join(hdr('Grok Bot task step recipes (computed from task-effort-and-cost-log.tsv)',len(out),'One row per task_type; stats computed by Python from measured values only; unmeasured values excluded'))+'\n'+'\t'.join(rc)+'\n'+''.join('\t'.join(r)+'\n' for r in out))
# validate
for fn,nc in [('task-effort-and-cost-log.tsv',16),('task-step-recipes.tsv',11)]:
  b=open(D+fn,'rb').read(); s=b.decode('utf-8')
  L=s.splitlines(); h=[l for l in L if l.startswith('#')]; d=[l for l in L if l and not l.startswith('#')][1:]
  n=int([l for l in h if l.startswith('# rows:')][0].split(':')[1]); assert n==len(d),fn
  for l in d: assert len(l.split('\t'))==nc,(fn,l[:40])
for fn in os.listdir(D):
  s=open(D+fn,encoding='utf-8').read()
  assert not re.search(r'[\w.+-]+@[\w-]+\.[\w.]+',s),fn
  assert not re.search(r'\b\d{1,3}(\.\d{1,3}){3}\b',s),fn
  if fn.endswith('.md'):
    assert not re.search(r'^\s*\|.*\|\s*$',s,re.M); assert '](http://localhost' not in s and '<http://localhost' not in s
print('OK',len(rows),'runs',len(out),'types')
for r in out: print(r[0],r[3],r[4],r[5],r[6],r[9])
