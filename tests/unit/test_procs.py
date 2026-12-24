import os
import subprocess
import sys
import time

from posesim.procs import terminate_all


def test_terminate_all_stops_a_running_process():
    p = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(60)"])
    terminate_all([p])
    assert p.poll() is not None


def test_terminate_all_kills_one_that_ignores_the_request():
    code = (
        "import signal, time; signal.signal(signal.SIGTERM, signal.SIG_IGN); "
        "print('up', flush=True); time.sleep(60)"
    )
    p = subprocess.Popen([sys.executable, "-c", code], stdout=subprocess.PIPE)
    assert p.stdout is not None
    p.stdout.readline()  # the handler is installed
    terminate_all([p], grace_s=0.5)
    assert p.poll() is not None


def test_terminate_all_also_stops_what_the_process_started():
    """npx starts vite as a child: stopping only npx left a dev server running per run."""
    code = (
        "import subprocess, sys, time; "
        "c = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)']); "
        "print(c.pid, flush=True); time.sleep(60)"
    )
    p = subprocess.Popen(
        [sys.executable, "-c", code], stdout=subprocess.PIPE, text=True, start_new_session=True
    )
    assert p.stdout is not None
    child = int(p.stdout.readline())
    terminate_all([p])
    for _ in range(50):
        try:
            os.kill(child, 0)
        except ProcessLookupError:
            return
        time.sleep(0.1)
    os.kill(child, 9)
    raise AssertionError("the child of the stopped process is still running")
