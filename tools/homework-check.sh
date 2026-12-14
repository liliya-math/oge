#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
items=$(mktemp)
trap 'rm -f "$items"' EXIT
HW_ITEMS="$items" node tools/homework-audit.cjs "$@"
python3 tools/homework-arithmetic.py "$items"
python3 tools/homework-files.py
node tools/test_cabinet_homework.cjs
node tools/test_cabinet_workflow.cjs
python3 tools/homework-demo.py
python3 tools/homework-access.py
python3 tools/homework-layout.py
