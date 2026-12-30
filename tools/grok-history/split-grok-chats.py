#!/usr/bin/env python3
# split-grok-chats.py  (MIT license)  Written by Grok Bot for Richard Collins, The Internet Foundation, 2026-12-30.
# Compresses the Grok conversation file of an unzipped X archive, data/grok-chat-item.js,
# with gzip, and splits the compressed copy into pieces small enough to upload.
# The archive file is not changed. Nothing is sent anywhere. Python 3 standard library only.
#
# Run inside the unzipped archive folder (the folder that contains "data"):
#     python3 split-grok-chats.py
# Options:
#     --max-mb N     largest piece, in millions of bytes (default 20)
#     --file PATH    another file to compress and split (default data/grok-chat-item.js)
#
# Writes  <name>-YYYY-MM-DD-part1.gz, part2.gz, ...  and prints only those names.
# If the compressed file fits in one piece, there is one piece.
#
# To join the pieces again and check them (Linux, macOS):
#     cat grok-chat-item-*-part*.gz > joined.gz
#     gzip -dc joined.gz > grok-chat-item-joined.js
#     cmp grok-chat-item-joined.js data/grok-chat-item.js
import datetime
import glob
import gzip
import os
import sys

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
    src = arg('--file', os.path.join('data', 'grok-chat-item.js'))
    if not os.path.isfile(src):
        parts = sorted(glob.glob(os.path.join('data', 'grok-chat-item-part*.js')))
        if len(parts) == 1:
            src = parts[0]
        else:
            name = 'split-grok-chats-error-' + datetime.datetime.now().strftime('%Y-%m-%d-%H%M%S') + '.txt'
            with open(name, 'w', encoding='utf-8') as f:
                f.write('Could not find ' + src + ' in this folder.\n')
                f.write('Run this program inside the unzipped X archive folder, the one that contains "data".\n')
                if len(parts) > 1:
                    f.write('Found several pieces: ' + ', '.join(parts) + '. Join them first, or use --file on each.\n')
            print(name)
            return 1
    max_bytes = int(float(arg('--max-mb', '20')) * 1000 * 1000)
    with open(src, 'rb') as f:
        data = gzip.compress(f.read(), compresslevel=9, mtime=0)
    base = os.path.basename(src)
    if base.endswith('.js'):
        base = base[:-3]
    stamp = datetime.date.today().isoformat()
    names = []
    for i in range(0, max(len(data), 1), max_bytes):
        n = '%s-%s-part%d.gz' % (base, stamp, i // max_bytes + 1)
        with open(n, 'wb') as f:
            f.write(data[i:i + max_bytes])
        names.append(n)
    for n in names:
        print(n)
    return 0


if __name__ == '__main__':
    sys.exit(main())
