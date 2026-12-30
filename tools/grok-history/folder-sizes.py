#!/usr/bin/env python3
# folder-sizes.py  (MIT license)  Written by Grok Bot for Richard Collins, The Internet Foundation, 2026-12-30.
# Lists the size of the current folder and of each folder and file directly inside it.
# Reads only; changes nothing; uses no network. Python 3 standard library only.
#
# Run inside the folder to measure:      python3 folder-sizes.py
# Or name a folder:                     python3 folder-sizes.py "path/to/folder"
#
# Writes folder-sizes-YYYY-MM-DD-HHMMSS.txt in the current folder and prints only that file name.
# Sizes are bytes on disk as the file system reports them (st_size), added up for folders.
# Symbolic links are listed but not followed.
import datetime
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


def folder_size(path):
    total = 0
    files = 0
    for root, dirs, names in os.walk(path):
        dirs[:] = [d for d in dirs if not os.path.islink(os.path.join(root, d))]
        for n in names:
            p = os.path.join(root, n)
            if os.path.islink(p):
                continue
            try:
                total += os.path.getsize(p)
                files += 1
            except OSError:
                pass
    return total, files


def human(n):
    for unit in ('bytes', 'KiB', 'MiB', 'GiB', 'TiB'):
        if n < 1024 or unit == 'TiB':
            return ('%d %s' % (n, unit)) if unit == 'bytes' else ('%.1f %s' % (n, unit))
        n /= 1024.0


def main():
    target = sys.argv[1] if len(sys.argv) > 1 else '.'
    stamp = datetime.datetime.now().strftime('%Y-%m-%d-%H%M%S')
    out = 'folder-sizes-' + stamp + '.txt'
    L = ['Folder sizes, ' + datetime.datetime.now().astimezone().strftime('%Y-%m-%d %H:%M:%S %z') + ' (local time of this computer)',
         'Folder measured: ' + os.path.abspath(target),
         'Sizes are the bytes stored by each file, added up. Symbolic links are not followed.',
         '']
    if not os.path.isdir(target):
        L.append('Not a folder: ' + target)
    else:
        total, files = folder_size(target)
        L.append('Whole folder: %s bytes (%s), %d files' % (format(total, ','), human(total), files))
        L.append('')
        L.append('%-14s %12s %12s  %s' % ('bytes', 'human', 'files', 'name'))
        rows = []
        for n in sorted(os.listdir(target)):
            p = os.path.join(target, n)
            if n == out:
                continue
            if os.path.islink(p):
                rows.append((0, 0, n + '  (symbolic link, not followed)'))
            elif os.path.isdir(p):
                s, f = folder_size(p)
                rows.append((s, f, n + '/'))
            else:
                try:
                    rows.append((os.path.getsize(p), 1, n))
                except OSError:
                    rows.append((0, 0, n + '  (could not read size)'))
        for s, f, n in sorted(rows, key=lambda r: -r[0]):
            L.append('%-14s %12s %12d  %s' % (format(s, ','), human(s), f, n))
    with open(out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print(out)


if __name__ == '__main__':
    main()
