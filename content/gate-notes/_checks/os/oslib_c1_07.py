"""Reference models and POSIX programs for OS Chapter 1, Lesson 7.

The lesson's worked traces, numeric answers and C output are derived here.
The generator uses the same models for its scenes, and the lesson check
recompiles every C block with gcc and compares its stdout byte for byte.
"""
import itertools
import json
import math
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


def save_viz(name, spec):
    """Write a scene with --write; otherwise require the saved JSON to match."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: rerun with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def bounded_buffer(capacity, events):
    """Trace a FIFO message buffer.

    Events are ('send', message, blocking) or ('receive', None, blocking).
    A blocked operation remains pending until the matching queue change; this
    small trace models the instant at which one receive releases one sender.
    """
    queue = []
    pending = None
    trace = []
    for kind, message, blocking in events:
        before = list(queue)
        status = "ok"
        resumed = False
        if kind == "send":
            if len(queue) < capacity:
                queue.append(message)
            elif blocking:
                pending = message
                status = "blocked"
            else:
                status = "EAGAIN"
        elif kind == "receive":
            if queue:
                message = queue.pop(0)
                if pending is not None:
                    queue.append(pending)
                    pending = None
                    resumed = True
            elif blocking:
                status = "blocked"
                message = None
            else:
                status = "EAGAIN"
                message = None
        else:
            raise ValueError(kind)
        trace.append({
            "event": kind,
            "message": message,
            "before": before,
            "after": list(queue),
            "status": status,
            "pending": pending,
            "resumed": resumed,
        })
    return trace


BUFFER_EVENTS = [
    ("send", "M1", True),
    ("send", "M2", True),
    ("send", "M3", True),
    ("receive", None, True),
]


def rendezvous_trace():
    """A zero-capacity logical channel: sender and receiver wait for each other."""
    return [
        {"time": 0, "sender": "ready", "receiver": "away", "channel": "empty"},
        {"time": 1, "sender": "blocked", "receiver": "away", "channel": "empty"},
        {"time": 2, "sender": "handoff", "receiver": "arrived", "channel": "M"},
        {"time": 3, "sender": "running", "receiver": "running", "channel": "empty"},
    ]


def mailbox_delivery(message, receivers, chosen):
    """One indirect message is removed by one receiver, not copied to all."""
    assert chosen in receivers
    delivered = {name: [] for name in receivers}
    delivered[chosen].append(message)
    return delivered


def fd_lifetime_trace():
    """Write-end references in the dup2 example; fork copies descriptor references."""
    return [
        {"action": "pipe", "parent": 1, "child": 0, "total": 1},
        {"action": "fork", "parent": 1, "child": 1, "total": 2},
        {"action": "dup2", "parent": 1, "child": 2, "total": 3},
        {"action": "parent close", "parent": 0, "child": 2, "total": 2},
        {"action": "child close old", "parent": 0, "child": 1, "total": 1},
        {"action": "child exit", "parent": 0, "child": 0, "total": 0},
    ]


def priority_order(messages):
    """POSIX mq_receive: oldest message among the numerically highest priority."""
    remaining = list(messages)
    result = []
    while remaining:
        highest = max(item["priority"] for item in remaining)
        index = next(i for i, item in enumerate(remaining) if item["priority"] == highest)
        result.append(remaining.pop(index))
    return result


QUEUE_MESSAGES = [
    {"name": "low", "priority": 1},
    {"name": "urgent", "priority": 9},
]


def stream_reads(writes, request_sizes):
    """One legal stream trace: concatenate bytes, then honour each read size."""
    data = b"".join(writes)
    reads = []
    for size in request_sizes:
        if not data:
            break
        reads.append(data[:size])
        data = data[size:]
    return reads, data


def message_cost(transfers):
    """Toy cost model only: 8 time units per message transfer."""
    return 8 * transfers


def shared_cost(transfers):
    """Toy cost model only: 40 setup units plus 1 unit per shared access."""
    return 40 + transfers


def first_shared_win():
    n = 1
    while shared_cost(n) >= message_cost(n):
        n += 1
    return n


def atomic_record_orders(writers, record_size, pipe_buf):
    """All one-write record orders when every write is at most PIPE_BUF."""
    assert record_size <= pipe_buf
    return ["".join(order) for order in itertools.permutations(writers)]


def pipe_buffer(capacity, ops):
    """Byte-level pipe trace. ops: ('write', n, blocking) / ('read', n, blocking).

    A blocking write waits while the pipe is full; a blocking read waits while
    it is empty. Non-blocking variants fail with EAGAIN instead. Reads return
    min(n, available) bytes — the stream has no memory of write boundaries.
    """
    data = b""
    trace = []
    for kind, n, blocking in ops:
        status = "ok"
        got = None
        if kind == "write":
            if len(data) + n <= capacity:
                data += bytes([65 + (len(data) % 26)]) * n
            elif blocking:
                status = "blocked"
            else:
                status = "EAGAIN"
        else:
            if data:
                got = data[:n]
                data = data[n:]
            elif blocking:
                status = "blocked"
            else:
                status = "EAGAIN"
        trace.append({"op": kind, "n": n, "status": status, "got": got,
                      "in_pipe": len(data), "data": data.decode("latin1")})
    return trace


def crossover(msg_per, setup, shared_per):
    """Smallest transfer count at which shared memory beats message passing."""
    n = 1
    while setup + shared_per * n >= msg_per * n:
        n += 1
    return n


def signal_table():
    """A few standard signals: (signum, name, default action, typical use)."""
    return [
        (1, "SIGHUP", "terminate", "terminal hung up"),
        (2, "SIGINT", "terminate", "Ctrl-C from the keyboard"),
        (9, "SIGKILL", "terminate", "force kill; cannot be caught"),
        (11, "SIGSEGV", "terminate+core", "invalid memory access"),
        (13, "SIGPIPE", "terminate", "write to a pipe with no readers"),
        (15, "SIGTERM", "terminate", "polite termination request"),
        (10, "SIGUSR1", "terminate", "user-defined signal 1"),
        (12, "SIGUSR2", "terminate", "user-defined signal 2"),
    ]


def link_kinds():
    """The four link properties a communication scheme fixes."""
    return {
        "naming": ["direct (process names)", "indirect (mailbox / port)"],
        "direction": ["simplex", "half-duplex", "full-duplex"],
        "synchrony": ["synchronous (blocking)", "asynchronous (non-blocking)"],
        "buffering": ["zero capacity", "bounded capacity", "unbounded capacity"],
    }


MODEL_CHOICES = {
    "large local frames": "shared memory + synchronization",
    "jobs on different hosts": "message passing over sockets",
}

IPC_CHOICES = {
    "named local byte stream": "FIFO",
    "network byte stream": "TCP socket",
    "shared read-only table": "shared memory",
    "prioritised local messages": "POSIX message queue",
    "small control notification": "signal",
}

PYQ_1999_MAP = {
    "Thread": "CPU",
    "Virtual address space": "Memory",
    "File system": "Disk",
    "Signal": "Interrupt",
}

SIGNAL_2005_PATH = [
    "Ctrl-C from terminal",
    "kernel sends SIGINT",
    "user stack prepared",
    "handler runs in user mode",
    "process exits as designed",
]


SHARED_C = r'''#define _POSIX_C_SOURCE 200809L
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

struct shared { int value; };

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    char name[64];
    snprintf(name, sizeof name, "/nx-ipc-c1-07-%ld", (long)getpid());
    int fd = shm_open(name, O_CREAT | O_EXCL | O_RDWR, 0600);
    if (fd < 0) die("shm_open");
    if (ftruncate(fd, (off_t)sizeof(struct shared)) < 0) die("ftruncate");
    struct shared *mem = mmap(NULL, sizeof *mem, PROT_READ | PROT_WRITE,
                              MAP_SHARED, fd, 0);
    if (mem == MAP_FAILED) die("mmap");
    if (shm_unlink(name) < 0 || close(fd) < 0) die("cleanup name");
    mem->value = 10;
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        mem->value = 42;
        _exit(0);
    }
    if (waitpid(pid, NULL, 0) < 0) die("waitpid");
    printf("shared value: %d\n", mem->value);
    if (munmap(mem, sizeof *mem) < 0) die("munmap");
    return 0;
}
'''

PIPE_C = r'''#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    int fd[2];
    if (pipe(fd) < 0) die("pipe");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        if (close(fd[0]) < 0) die("child close read");
        if (write(fd[1], "hello", 5) != 5) die("write");
        if (close(fd[1]) < 0) die("child close write");
        _exit(0);
    }
    if (close(fd[1]) < 0) die("parent close write");
    char buf[64];
    ssize_t n = read(fd[0], buf, sizeof buf - 1);
    if (n < 0) die("read");
    buf[n] = '\0';
    if (close(fd[0]) < 0) die("parent close read");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    printf("parent received: %s\n", buf);
    printf("child status: %d\n", WEXITSTATUS(status));
    return 0;
}
'''

DUP2_C = r'''#define _POSIX_C_SOURCE 200809L
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    int fd[2];
    if (pipe(fd) < 0) die("pipe");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        if (close(fd[0]) < 0) die("close read");
        if (dup2(fd[1], STDOUT_FILENO) < 0) die("dup2");
        if (close(fd[1]) < 0) die("close original write");
        execl("/bin/echo", "echo", "through-pipe", (char *)NULL);
        die("execl");
    }
    if (close(fd[1]) < 0) die("parent close write");
    char buf[128];
    size_t used = 0;
    ssize_t n;
    while ((n = read(fd[0], buf + used, sizeof buf - 1 - used)) > 0)
        used += (size_t)n;
    if (n < 0) die("read");
    buf[used] = '\0';
    if (close(fd[0]) < 0) die("close read");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    printf("parent: %s", buf);
    return 0;
}
'''

FIFO_C = r'''#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    char path[128];
    snprintf(path, sizeof path, "/tmp/nx-ipc-c1-07-%ld.fifo", (long)getpid());
    if (mkfifo(path, 0600) < 0) die("mkfifo");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        int out = open(path, O_WRONLY);
        if (out < 0) die("open writer");
        if (write(out, "named pipe", 10) != 10) die("write");
        if (close(out) < 0) die("close writer");
        _exit(0);
    }
    int in = open(path, O_RDONLY);
    if (in < 0) die("open reader");
    char buf[32];
    ssize_t n = read(in, buf, sizeof buf - 1);
    if (n < 0) die("read");
    buf[n] = '\0';
    if (close(in) < 0 || unlink(path) < 0) die("cleanup");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    printf("fifo: %s\n", buf);
    return 0;
}
'''

MQUEUE_C = r'''#define _POSIX_C_SOURCE 200809L
#include <fcntl.h>
#include <mqueue.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    char name[64];
    snprintf(name, sizeof name, "/nx-ipc-mq-c1-07-%ld", (long)getpid());
    struct mq_attr attr = {0};
    attr.mq_maxmsg = 4;
    attr.mq_msgsize = 32;
    mqd_t mq = mq_open(name, O_CREAT | O_EXCL | O_RDWR, 0600, &attr);
    if (mq == (mqd_t)-1) die("mq_open");
    if (mq_unlink(name) < 0) die("mq_unlink");
    if (mq_send(mq, "low", 4, 1) < 0) die("mq_send low");
    if (mq_send(mq, "urgent", 7, 9) < 0) die("mq_send urgent");
    for (int i = 0; i < 2; ++i) {
        char buf[33];
        unsigned int priority;
        ssize_t n = mq_receive(mq, buf, sizeof buf, &priority);
        if (n < 0) die("mq_receive");
        buf[n] = '\0';
        printf("priority %u: %s\n", priority, buf);
    }
    if (mq_close(mq) < 0) die("mq_close");
    return 0;
}
'''

SIGNAL_C = r'''#define _POSIX_C_SOURCE 200809L
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

static volatile sig_atomic_t seen = 0;

static void on_usr1(int signal_number) {
    (void)signal_number;
    static const char message[] = "handler: user code\n";
    ssize_t ignored = write(STDOUT_FILENO, message, sizeof message - 1);
    (void)ignored;
    seen = 1;
}

int main(void) {
    struct sigaction action = {0};
    action.sa_handler = on_usr1;
    if (sigemptyset(&action.sa_mask) < 0) return 1;
    if (sigaction(SIGUSR1, &action, NULL) < 0) return 1;
    if (raise(SIGUSR1) != 0) return 1;
    if (seen != 1) return 1;
    printf("main: resumed\n");
    return 0;
}
'''

SOCKET_C = r'''#include <stdio.h>
#include <stdlib.h>
#include <sys/socket.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    int sv[2];
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, sv) < 0) die("socketpair");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        if (close(sv[0]) < 0) die("close parent socket");
        if (write(sv[1], "ab", 2) != 2) die("write ab");
        if (write(sv[1], "cde", 3) != 3) die("write cde");
        if (close(sv[1]) < 0) die("close child socket");
        _exit(0);
    }
    if (close(sv[1]) < 0) die("close child side");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    char first[5], second[5];
    ssize_t n1 = read(sv[0], first, 4);
    ssize_t n2 = read(sv[0], second, 4);
    if (n1 != 4 || n2 != 1) die("short socket read");
    first[n1] = '\0';
    second[n2] = '\0';
    if (close(sv[0]) < 0) die("close parent side");
    printf("socket reads: %s | %s\n", first, second);
    return 0;
}
'''

C_PROGRAMS = {
    "shared": {"source": SHARED_C, "output": "shared value: 42\n", "libs": ["-lrt"]},
    "pipe": {"source": PIPE_C, "output": "parent received: hello\nchild status: 0\n", "libs": []},
    "dup2": {"source": DUP2_C, "output": "parent: through-pipe\n", "libs": []},
    "fifo": {"source": FIFO_C, "output": "fifo: named pipe\n", "libs": []},
    "mqueue": {"source": MQUEUE_C, "output": "priority 9: urgent\npriority 1: low\n", "libs": ["-lrt"]},
    "signal": {"source": SIGNAL_C, "output": "handler: user code\nmain: resumed\n", "libs": []},
    "socket": {"source": SOCKET_C, "output": "socket reads: abcd | e\n", "libs": []},
}


def _self_test():
    trace = bounded_buffer(2, BUFFER_EVENTS)
    assert [s["status"] for s in trace] == ["ok", "ok", "blocked", "ok"]
    assert trace[-1]["after"] == ["M2", "M3"] and trace[-1]["resumed"]
    assert rendezvous_trace()[-1]["channel"] == "empty"
    assert mailbox_delivery("M", ["R", "S"], "R") == {"R": ["M"], "S": []}
    fds = fd_lifetime_trace()
    assert [s["total"] for s in fds] == [1, 2, 3, 2, 1, 0]
    assert [m["name"] for m in priority_order(QUEUE_MESSAGES)] == ["urgent", "low"]
    reads, left = stream_reads([b"ab", b"cde"], [4, 4])
    assert reads == [b"abcd", b"e"] and left == b""
    assert (message_cost(8), shared_cost(8)) == (64, 48)
    assert first_shared_win() == 6
    orders = atomic_record_orders("PQR", 400, 512)
    assert len(orders) == math.factorial(3) == 6 and "QPR" in orders
    assert len(PYQ_1999_MAP) == 4 and PYQ_1999_MAP["Signal"] == "Interrupt"
    assert SIGNAL_2005_PATH[3] == "handler runs in user mode"
    assert len(C_PROGRAMS) == 7
    pb = pipe_buffer(4, [("write", 3, True), ("write", 3, True), ("read", 4, True), ("write", 2, False)])
    assert [s["status"] for s in pb] == ["ok", "blocked", "ok", "ok"]
    assert pb[2]["got"] == b"AAA" and pb[2]["in_pipe"] == 0 and pb[3]["in_pipe"] == 2
    assert crossover(8, 40, 1) == 6 and crossover(10, 50, 2) == 7
    sig = signal_table()
    assert len(sig) == 8 and sig[1][1] == "SIGINT" and sig[2][1] == "SIGKILL"
    lk = link_kinds()
    assert len(lk) == 4 and lk["buffering"][0] == "zero capacity"


if __name__ == "__main__":
    _self_test()
    print("oslib_c1_07: ok")
