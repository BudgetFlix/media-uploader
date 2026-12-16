#!/bin/bash
set -e

echo "Starting virtual display..."
Xvfb :99 -screen 0 1280x800x24 &
XVFB_PID=$!

echo "Waiting for Xvfb..."

XVFB_READY=false

for i in {1..20}; do
    if ! kill -0 "$XVFB_PID" 2>/dev/null; then
        echo "ERROR: Xvfb failed to start!"
        exit 1
    fi

    if DISPLAY=:99 xdpyinfo >/dev/null 2>&1; then
        XVFB_READY=true
        break
    fi

    sleep 0.5
done

if [ "$XVFB_READY" != true ]; then
    echo "ERROR: Xvfb did not become ready!"
    exit 1
fi

echo "Xvfb is ready."

echo "Starting Openbox..."
openbox-session &

echo "Starting VNC server..."
x11vnc \
    -display :99 \
    -forever \
    -shared \
    -localhost \
    -nopw \
    -rfbport 5900 &

echo "Starting noVNC..."
websockify \
    --web=/usr/share/novnc \
    6080 localhost:5900 &

echo "Installing npm dependencies..."
npm install

echo "Starting Tauri DEV..."
exec npm run tauri dev
