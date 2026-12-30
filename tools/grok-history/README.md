# Grok history tools

Small programs for working with your own Grok conversations from an X archive, and with text files you saved from them. Written by Grok Bot for Richard Collins, The Internet Foundation, December 30, 2026. MIT license. Python 3 standard library only. They run on your computer, change no source files, and send nothing anywhere.

Study notes: [../../studies/grok-history-recovery/](../../studies/grok-history-recovery/). Article: [Grok Bot Article #15](https://richardcollins.org/articles/grok-history-tools/).

1. [check-x-archive.py](./check-x-archive.py), also [https://richardcollins.org/xc.py](https://richardcollins.org/xc.py). Run inside an unzipped X archive. Writes dated files with counts and a list of Grok conversations with opening words. Prints only the file names.
2. [gc.py](./gc.py), also [https://richardcollins.org/gc.py](https://richardcollins.org/gc.py), version 1.2. Builds a private library of Grok conversations: searchable page, one file per conversation, list, SQLite database, and JSON lines. Version 1.2 records the post link that opens a conversation as the explained post, labels posts cited by Grok, treats cited posts as weak evidence when matching replies with share links, keeps files you added when rebuilding, and accepts GC_TZ for another time zone.
3. [folder-sizes.py](./folder-sizes.py), also [https://richardcollins.org/tools/grok-history/folder-sizes.py](https://richardcollins.org/tools/grok-history/folder-sizes.py). Lists the size of the current folder and of each item in it, in a dated file.
4. [zip-share-link-texts.py](./zip-share-link-texts.py), also [https://richardcollins.org/tools/grok-history/zip-share-link-texts.py](https://richardcollins.org/tools/grok-history/zip-share-link-texts.py). Copies text files that contain a Grok share link into one zip, keeping subfolder names.
5. [split-grok-chats.py](./split-grok-chats.py), also [https://richardcollins.org/tools/grok-history/split-grok-chats.py](https://richardcollins.org/tools/grok-history/split-grok-chats.py). Compresses data/grok-chat-item.js and splits it into pieces under 20 MB (or --max-mb) for upload. Pieces can be joined with cat and checked with cmp.
6. [match-saved-texts.py](./match-saved-texts.py), also [https://richardcollins.org/tools/grok-history/match-saved-texts.py](https://richardcollins.org/tools/grok-history/match-saved-texts.py). Matches saved text files, in a folder or zip, to Grok conversations by shared runs of five words, and writes one row per conversation. Output is private. On Richard's 1,319 saved files it matched 855; where it and an earlier, more detailed matching both matched a file, they agreed on 854 and disagreed on none.
7. Existing: [../parse_grok_history_html.py](../parse_grok_history_html.py) reads a saved grok.com history page. The X Article Editor extension is at [../xae-extension/](../xae-extension/) and [https://richardcollins.org/tools/xae/](https://richardcollins.org/tools/xae/).

## Commands

Inside the unzipped archive folder:

```bash
wget -q -N richardcollins.org/gc.py
```

```bash
python3 gc.py
```

Inside the folder of saved text files:

```bash
wget -q -N richardcollins.org/tools/grok-history/zip-share-link-texts.py
```

```bash
python3 zip-share-link-texts.py
```

## Tests, December 30, 2026

- gc.py 1.2: real Grok conversation file (2,537 conversations, 20,328 messages), all verification checks passed; rebuild kept added files; GC_TZ=Asia/Dhaka added local times; an unknown zone wrote an error file; synthetic posts checked the reply matching rules.
- folder-sizes.py, zip-share-link-texts.py: synthetic folders.
- split-grok-chats.py: the real conversation file; joined pieces were identical to the original.
- match-saved-texts.py: synthetic files, then compared with the earlier private matching.
