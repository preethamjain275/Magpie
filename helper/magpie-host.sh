#!/bin/sh
cd "$(dirname "$0")"
exec .venv/bin/python native_host.py
