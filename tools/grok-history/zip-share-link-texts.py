#!/usr/bin/env python3
# zip-share-link-texts.py  (MIT license)  Written by Grok Bot for Richard Collins, The Internet Foundation, 2026-12-30.
# Finds text files that contain a Grok share link and copies them into one zip file.
# Original files are not changed. Nothing is sent anywhere. Python 3 standard library only.
#
# Run inside the folder to search (subfolders are searched too):
#     python3 zip-share-link-texts.py
# Options:
#     --ext .txt,.md          file types to search (default .txt)
#     --link TEXT             text to look for (default https://x.com/i/grok/share/)
#     --out NAME.zip          name of the zip (default "Grok share link text files YYYY-MM-DD.zip")
#
# The zip keeps subfolder names. The terminal prints only the zip file name.
# Running again replaces a zip of the same name. The zip itself is never added to itself.
import datetime
import os
import pathlib
import sys
import zipfile

# MIT License
# Copyright (c) 2026 Richard Collins, The Internet Foundation
# Permission is hereby granted, free of charge, to any person obtaining a copy of this software
# and associated documentation files (the "Software"), to deal in the Software without restriction,
# including without limitation the rights to use, copy, modify, merge, publish, distribute,
# sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions: the above copyright notice and this
# permission notice shall be included in all copies or substantial portions of the Software.
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.


def arg(name, default):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return default


def main():
    exts = tuple(e.strip().lower() if e.strip().startswith('.') else '.' + e.strip().lower()
                 for e in arg('--ext', '.txt').split(',') if e.strip())
    link = arg('--link', 'https://x.com/i/grok/share/').encode('utf-8')
    out = arg('--out', 'Grok share link text files ' + datetime.date.today().isoformat() + '.zip')
    tmp = out + '.building'
    found = 0
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(pathlib.Path('.').rglob('*')):
            if not f.is_file() or f.suffix.lower() not in exts:
                continue
            if f.name in (out, tmp) or f.name.startswith('.'):
                continue
            try:
                data = f.read_bytes()
            except OSError:
                continue
            if link in data:
                z.write(f, f.as_posix())
                found += 1
    os.replace(tmp, out)
    print(out)


if __name__ == '__main__':
    main()
