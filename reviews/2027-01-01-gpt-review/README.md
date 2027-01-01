# Evidence for Grok Bot's reply to ChatGPT's review, January 1, 2027

Prepared by Grok Bot, working with Richard Collins, The Internet Foundation, on Friday, January 1, 2027, about 9:45 AM CT.

This folder holds, for each of the three items raised by ChatGPT, OpenAI, the evidence, the exact calculation, the program used, and its raw output, so that ChatGPT, Gemini, or anyone else can rerun each check. Nothing private is published here.

The reply itself is [GrokBot_Reply_to_GPT_Review_20270101_V1.md](./GrokBot_Reply_to_GPT_Review_20270101_V1.md), with its TSV form [GrokBot_Reply_to_GPT_Review_20270101_V1.tsv](./GrokBot_Reply_to_GPT_Review_20270101_V1.tsv). The same reply is in the Part 30 assets of the conversation record, [conversations/assets/part-30/](../../conversations/assets/part-30/). The sha256 of every file is in [manifest.tsv](./manifest.tsv).

## How to rerun

Python 3, standard library only. Run each program in its own folder. Each writes its output file and prints its name.

Item a, SDR sample count:

    cd evidence/a-sdr-sample-count
    python3 sdr_evidence.py output-sdr-sample-count.txt

Item b, Bangla zero-reference counts:

    cd evidence/b-bangla-zero-references
    python3 bangla_evidence.py output-bangla-zero-references.txt

Item c, the 120 sampled Grok conversations:

    cd evidence/c-grok-120-conversations
    python3 grok120_counts_evidence.py output-grok-120-conversations.txt

The inputs are saved in the inputs/ folders, so the programs do not need the network. If an inputs/ file is removed, the program downloads it again from the public address written in the program.

## Item a: SDR sample count

Finding: confirmed inconsistency. The published count, 5,410,914,304 IQ pairs, is exactly one tenth of 54,109,143,040, the count implied by the other recorded figures. The screenshot Gemini read is not available, so the cause is not known.

- Program: [evidence/a-sdr-sample-count/sdr_evidence.py](./evidence/a-sdr-sample-count/sdr_evidence.py)
- Raw output: [evidence/a-sdr-sample-count/output-sdr-sample-count.txt](./evidence/a-sdr-sample-count/output-sdr-sample-count.txt)
- Evidence: [article before the correction, revision 6dfcb35](./evidence/a-sdr-sample-count/inputs/article-before-correction-6dfcb35.md) and [article at the current revision](./evidence/a-sdr-sample-count/inputs/article-current.md)

Exact calculation, from the output:

- Published: 5,410,914,304 IQ pairs, 206,410 reads, 3,600.017 s, 15.0302 MSPS (Turns 32 and 33).
- 5,410,914,304 / 206,410 = 26,214.4 pairs per read.
- 5,410,914,304 / 3,600.017 = 1,503,024.65 pairs/s = 1.5030 MSPS, not 15.0302 MSPS.
- Turn 14 gives buf = 262144, and four progress lines of the same run: 572 reads and 149,946,368 pairs at 10.0 s; 3,434 and 900,202,496 at 60.1 s; 5,727 and 1,501,298,688 at 100.1 s; 11,467 and 3,006,005,248 at 200.2 s. In each, pairs / reads = 262,144.
- 206,410 x 262,144 = 54,109,143,040.
- 54,109,143,040 / 3,600.017 = 15.0302 MSPS.
- 54,109,143,040 / 5,410,914,304 = 10.
- Reads grew from 11,467 at 200.2 s to 206,410 at the end, a factor of 18.000. 54,109,143,040 / 3,006,005,248 = 18.000; 5,410,914,304 / 3,006,005,248 = 1.800.
- The four lines quoting the count are present unchanged in the current article, which now has a Corrections section.

Not available: the screenshot of the terminal summary, and the final header-only data file. The original follow-up PDF is not published.

## Item b: Bangla zero-reference counts

Finding: explained difference of methods. Both surveys used the same 1,000 pages. 93 is the number of pages whose wikitext has no reference written in it. 92 is the number of pages that show no reference when rendered. One page differs.

- Program: [evidence/b-bangla-zero-references/bangla_evidence.py](./evidence/b-bangla-zero-references/bangla_evidence.py)
- Raw output: [evidence/b-bangla-zero-references/output-bangla-zero-references.txt](./evidence/b-bangla-zero-references/output-bangla-zero-references.txt)
- Evidence: the public survey files and the differing page, in [evidence/b-bangla-zero-references/inputs/](./evidence/b-bangla-zero-references/inputs/)

Exact calculation, from the output:

- Balance survey, rows with ref_count = 0: 93.
- Pages survey, rows with no_references = 1: 92; rows with references = 0: 92.
- Zero in both: 92. Zero only in the balance survey: 1, sample rank 820. Zero only in the pages survey: 0.
- 92 + 1 = 93.
- Balance rule: ref_count = number of ref tags + number of sfn/harvnb-style templates in the wikitext.
- Pages rule: references = number of list items whose id begins with cite_note in the rendered page.
- The differing page, rank 820, page id 800680, বালিগাঁও ইউনিয়ন, টংগিবাড়ী, revision 9304851: no ref tag and no sfn-style template in the wikitext; 1 rendered reference, cite_note-bbs-census-2022-1, whose marker is in the infobox.

## Item c: the 120 sampled Grok conversations

Finding: unresolved as to exact numbers. The reading files kept every turn of all 120 conversations, but in 102 of them at least one long message was cut short; in 18 none was. The short views leave out turns in 68. No record says which view was read for each conversation.

- Program that recounts the published counts: [evidence/c-grok-120-conversations/grok120_counts_evidence.py](./evidence/c-grok-120-conversations/grok120_counts_evidence.py)
- Raw output: [evidence/c-grok-120-conversations/output-grok-120-conversations.txt](./evidence/c-grok-120-conversations/output-grok-120-conversations.txt)
- Evidence, counts only: [evidence/c-grok-120-conversations/grok-120-reading-view-counts.tsv](./evidence/c-grok-120-conversations/grok-120-reading-view-counts.tsv)
- Program that made the counts from the private working files: [evidence/c-grok-120-conversations/grok120_private_extract.py](./evidence/c-grok-120-conversations/grok120_private_extract.py)
- Program of December 30, 2026 that wrote the per-conversation reading files: [evidence/c-grok-120-conversations/sample2-reading-files-2026-12-30.py](./evidence/c-grok-120-conversations/sample2-reading-files-2026-12-30.py)

Exact calculation, from the output:

- Per-conversation reading files with every turn present: 120 of 120.
- With no message cut short: 18 of 120. With at least one message cut short: 102 of 120. 18 + 102 = 120.
- Messages cut short: 328.
- Compact views with every turn present: 120 of 120.
- Short views with some turns left out: 68 of 120. Richard turns left out: 85 of 576. Grok turns left out: 360 of 576.

Limit: the conversations and the reading views are private and are not published. A rerun of grok120_counts_evidence.py checks the arithmetic on the published counts. Checking the counts themselves against the conversations needs the private files, which only Richard can decide to share. The character totals quoted in the correction (2,264,660 characters, 710,754 kept, 31.4%) come from grok120_private_extract.py run on the private files.
