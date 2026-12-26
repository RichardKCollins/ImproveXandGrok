/*
 * rusage-wait.c - exact per-command machine accounting for the GrokBot Improvement Node profiler.
 * License: MIT (https://opensource.org/license/mit)
 *
 * /usr/bin/time (GNU time) is not installed on every machine, so this small helper does the
 * same job with the kernel's own accounting: it forks, runs the command, waits for it to
 * become a zombie (waitid with WNOWAIT). While the child runs it samples /proc/<pid>/io
 * about every millisecond and keeps the last good sample, because on this machine the
 * /proc/<pid>/io file of a zombie returns EACCES. It then reaps the child with wait4()
 * to get the kernel rusage record. Sampled I/O counters can miss the last millisecond
 * of activity and cover only the direct child, not grandchildren; -1 means no sample.
 *
 * Output: one line of tab-separated key=value pairs on stderr (fd 2), prefixed "RUSAGE".
 * The command's own stdout and stderr pass through unchanged.
 *
 * Usage: rusage-wait -- command [args...]
 */
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <errno.h>
#include <time.h>
#include <signal.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <sys/resource.h>

static double now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1000.0 + ts.tv_nsec / 1e6;
}

static long long io_vals[6];
static const char *io_keys[6] = {"rchar", "wchar", "read_bytes", "write_bytes", "syscr", "syscw"};
static int io_seen = 0;

/* Reads /proc/<pid>/io while the child is alive. On this machine the file of an
 * exited (zombie) child returns EACCES, so the last successful sample before exit
 * is kept. */
static void sample_io(pid_t pid) {
    char path[64];
    snprintf(path, sizeof path, "/proc/%d/io", (int)pid);
    FILE *f = fopen(path, "r");
    if (!f) return;
    char key[64];
    long long val;
    long long tmp[6];
    for (int k = 0; k < 6; k++) tmp[k] = -1;
    while (fscanf(f, "%63[^:]: %lld\n", key, &val) == 2) {
        for (int k = 0; k < 6; k++) if (strcmp(key, io_keys[k]) == 0) tmp[k] = val;
    }
    fclose(f);
    if (tmp[0] >= 0) { for (int k = 0; k < 6; k++) io_vals[k] = tmp[k]; io_seen = 1; }
}

int main(int argc, char **argv) {
    int i = 1;
    if (i < argc && strcmp(argv[i], "--") == 0) i++;
    if (i >= argc) {
        fprintf(stderr, "usage: rusage-wait -- command [args...]\n");
        return 2;
    }
    double t0 = now_ms();
    pid_t pid = fork();
    if (pid < 0) { perror("fork"); return 125; }
    if (pid == 0) {
        execvp(argv[i], &argv[i]);
        fprintf(stderr, "rusage-wait: cannot run %s: %s\n", argv[i], strerror(errno));
        _exit(errno == ENOENT ? 127 : 126);
    }
    for (int k = 0; k < 6; k++) io_vals[k] = -1;
    siginfo_t info;
    for (;;) {
        memset(&info, 0, sizeof info);
        int w = waitid(P_PID, pid, &info, WEXITED | WNOHANG | WNOWAIT);
        if (w < 0) { if (errno == EINTR) continue; perror("waitid"); return 125; }
        if (info.si_pid == pid) break;
        sample_io(pid);
        struct timespec nap = {0, 1000000}; /* 1 ms */
        nanosleep(&nap, NULL);
    }
    long long rchar = io_vals[0], wchar = io_vals[1], read_bytes = io_vals[2];
    long long write_bytes = io_vals[3], syscr = io_vals[4], syscw = io_vals[5];
    struct rusage ru;
    memset(&ru, 0, sizeof ru);
    int status = 0;
    while (wait4(pid, &status, 0, &ru) < 0) {
        if (errno != EINTR) { perror("wait4"); return 125; }
    }
    double wall = now_ms() - t0;
    double user_ms = ru.ru_utime.tv_sec * 1000.0 + ru.ru_utime.tv_usec / 1000.0;
    double sys_ms = ru.ru_stime.tv_sec * 1000.0 + ru.ru_stime.tv_usec / 1000.0;
    int code;
    if (WIFEXITED(status)) code = WEXITSTATUS(status);
    else if (WIFSIGNALED(status)) code = 128 + WTERMSIG(status);
    else code = 125;
    fprintf(stderr,
        "RUSAGE\twall_clock_ms=%.3f\tuser_cpu_ms=%.3f\tsys_cpu_ms=%.3f\tmax_rss_kb=%ld"
        "\tvoluntary_ctx_switches=%ld\tinvoluntary_ctx_switches=%ld"
        "\tminor_page_faults=%ld\tmajor_page_faults=%ld"
        "\tfs_block_inputs=%ld\tfs_block_outputs=%ld"
        "\tio_rchar=%lld\tio_wchar=%lld\tio_read_bytes=%lld\tio_write_bytes=%lld"
        "\tio_syscr=%lld\tio_syscw=%lld\texit_code=%d\tio_samples_seen=%d\n",
        wall, user_ms, sys_ms, ru.ru_maxrss,
        ru.ru_nvcsw, ru.ru_nivcsw, ru.ru_minflt, ru.ru_majflt,
        ru.ru_inblock, ru.ru_oublock,
        rchar, wchar, read_bytes, write_bytes, syscr, syscw, code, io_seen);
    return code;
}
