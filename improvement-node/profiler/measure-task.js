#!/usr/bin/env node
/*
 * measure-task.js - machine-level resource profiler for the GrokBot Improvement Node.
 * License: MIT (https://opensource.org/license/mit)
 * No npm packages, no build step. Needs Node.js and the small helper ./rusage-wait
 * (compiled from ./rusage-wait.c with: gcc -O2 -o rusage-wait rusage-wait.c).
 *
 * It runs any command, records exact wall-clock time, user and system CPU time,
 * peak memory (max RSS), context switches, page faults, and process I/O counters,
 * counts the bytes in output files you name, and prints or appends one row in the
 * task-cost-log.tsv format.
 *
 * Examples:
 *   node profiler/measure-task.js --task-id B1 --task-type tsv_validation -- node profiler/validate-tsv.js
 *   node profiler/measure-task.js --task-id B2 --task-type viewer_build --out index.html --append data/task-cost-log.tsv -- node build-viewer.js
 *   node profiler/measure-task.js --print-header
 *
 * Options:
 *   --task-id ID          id written in the row (default B-<timestamp>)
 *   --task-name TEXT      short name
 *   --task-type TEXT      task type, matched to cost-profiles.tsv
 *   --calls N             API or web calls made by the task, if the caller counted them (default NA)
 *   --x-calls N           X calls, if counted (default NA)
 *   --web-calls N         web searches and fetches, if counted (default NA)
 *   --items N             posts, pages or items read, if counted (default NA)
 *   --out PATH            output file or folder whose size is counted as bytes_written (repeatable)
 *   --notes TEXT          free note
 *   --append FILE         append the row to this TSV instead of printing it
 *   --repeat N            run the command N times and write one row per run (default 1)
 *   --print-header        print the TSV column header and exit
 */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const COLUMNS = [
  "task_id", "date", "task_name", "task_type", "start_ct", "end_ct",
  "wall_clock_ms", "user_cpu_ms", "sys_cpu_ms", "max_rss_kb",
  "voluntary_ctx_switches", "involuntary_ctx_switches",
  "io_rchar", "io_wchar", "bytes_written",
  "api_or_web_calls", "x_calls", "web_calls", "items_read",
  "weekly_pct_before", "weekly_pct_after", "weekly_pct_delta_if_known", "grokbot_pct_delta_if_known",
  "exit_code", "measured_by", "notes", "verification_method"
];

function ctStamp(d) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  }).formatToParts(d).reduce((a, p) => (a[p.type] = p.value, a), {});
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return parts.year + "-" + parts.month + "-" + parts.day + " " + hour + ":" + parts.minute + ":" + parts.second + " CT";
}

function sizeOf(p) {
  let st;
  try { st = fs.statSync(p); } catch (e) { return 0; }
  if (st.isFile()) return st.size;
  if (st.isDirectory()) {
    let total = 0;
    for (const name of fs.readdirSync(p)) total += sizeOf(path.join(p, name));
    return total;
  }
  return 0;
}

function clean(v) {
  if (v === undefined || v === null || v === "") return "NA";
  return String(v).replace(/[\t\r\n]+/g, " ");
}

function parseArgs(argv) {
  const opts = { out: [], repeat: 1 };
  let i = 0;
  for (; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") { i++; break; }
    if (a === "--print-header") { opts.printHeader = true; continue; }
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const val = argv[++i];
      if (key === "out") opts.out.push(val);
      else opts[key.replace(/-/g, "_")] = val;
    }
  }
  opts.cmd = argv.slice(i);
  return opts;
}

function ensureHelper() {
  const dir = __dirname;
  const bin = path.join(dir, "rusage-wait");
  const src = path.join(dir, "rusage-wait.c");
  if (fs.existsSync(bin)) return bin;
  if (!fs.existsSync(src)) throw new Error("Missing " + bin + " and " + src);
  const cc = spawnSync("cc", ["-O2", "-o", bin, src], { encoding: "utf8" });
  if (cc.status !== 0) throw new Error("Could not compile rusage-wait.c: " + (cc.stderr || cc.error));
  return bin;
}

function runOnce(opts, helper, runIndex) {
  const start = new Date();
  const res = spawnSync(helper, ["--", ...opts.cmd], { stdio: ["inherit", "inherit", "pipe"], encoding: "utf8" });
  const end = new Date();
  const errText = res.stderr || "";
  const lines = errText.split("\n");
  const rline = lines.filter(l => l.startsWith("RUSAGE\t")).pop();
  for (const l of lines) if (l && !l.startsWith("RUSAGE\t")) process.stderr.write(l + "\n");
  if (!rline) throw new Error("No RUSAGE line from helper");
  const m = {};
  for (const kv of rline.split("\t").slice(1)) {
    const eq = kv.indexOf("=");
    m[kv.slice(0, eq)] = kv.slice(eq + 1);
  }
  const naIfNeg = v => (v === undefined || Number(v) < 0 ? "NA" : v);
  let bytesWritten = "NA";
  if (opts.out.length) bytesWritten = String(opts.out.reduce((s, p) => s + sizeOf(p), 0));
  const id = (opts.task_id || ("B-" + start.getTime())) + (Number(opts.repeat) > 1 ? "-r" + runIndex : "");
  const row = {
    task_id: id,
    date: ctStamp(start).slice(0, 10),
    task_name: opts.task_name || opts.cmd.join(" "),
    task_type: opts.task_type || "NA",
    start_ct: ctStamp(start),
    end_ct: ctStamp(end),
    wall_clock_ms: Number(m.wall_clock_ms).toFixed(1),
    user_cpu_ms: Number(m.user_cpu_ms).toFixed(1),
    sys_cpu_ms: Number(m.sys_cpu_ms).toFixed(1),
    max_rss_kb: m.max_rss_kb,
    voluntary_ctx_switches: m.voluntary_ctx_switches,
    involuntary_ctx_switches: m.involuntary_ctx_switches,
    io_rchar: naIfNeg(m.io_rchar),
    io_wchar: naIfNeg(m.io_wchar),
    bytes_written: bytesWritten,
    api_or_web_calls: opts.calls,
    x_calls: opts.x_calls,
    web_calls: opts.web_calls,
    items_read: opts.items,
    weekly_pct_before: "NA",
    weekly_pct_after: "NA",
    weekly_pct_delta_if_known: "NA",
    grokbot_pct_delta_if_known: "NA",
    exit_code: m.exit_code,
    measured_by: "profiler/measure-task.js + rusage-wait (kernel wait4 rusage; /proc/<pid>/io sampled)",
    notes: opts.notes || "",
    verification_method: "program_test"
  };
  return { line: COLUMNS.map(c => clean(row[c])).join("\t"), code: Number(m.exit_code) };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.printHeader) { process.stdout.write(COLUMNS.join("\t") + "\n"); return; }
  if (!opts.cmd.length) {
    process.stderr.write("usage: node measure-task.js [options] -- command [args...]\n");
    process.exit(2);
  }
  const helper = ensureHelper();
  const repeat = Math.max(1, Number(opts.repeat) || 1);
  let lastCode = 0;
  for (let r = 1; r <= repeat; r++) {
    const { line, code } = runOnce(opts, helper, r);
    lastCode = code;
    if (opts.append) {
      let prefix = "";
      if (fs.existsSync(opts.append)) {
        const cur = fs.readFileSync(opts.append, "utf8");
        if (cur.length && !cur.endsWith("\n")) prefix = "\n";
      } else {
        prefix = COLUMNS.join("\t") + "\n";
      }
      fs.appendFileSync(opts.append, prefix + line + "\n");
      process.stderr.write("appended " + opts.append + ": " + line + "\n");
    } else {
      process.stdout.write(line + "\n");
    }
  }
  process.exit(lastCode);
}

main();
