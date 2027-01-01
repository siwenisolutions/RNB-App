#!/bin/bash
# Runs the Android walkthrough and keeps what it printed.
mkdir -p shots
{ python3 -m venv /tmp/v && /tmp/v/bin/pip install -q websocket-client pillow && APP=zw.co.rnbdancehalllovers.app.debug ACTIVITY=zw.co.rnbdancehalllovers.app.MainActivity ORIGIN=https://app.rnbdancehalllovers.co.zw /tmp/v/bin/python -u .github/scripts/android-walk.py; } 2>&1 | tee shots/walk.txt
grep -q "CHECK|DONE" shots/tester.txt
