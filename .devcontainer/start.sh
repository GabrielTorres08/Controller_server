#!/bin/bash
cd /workspaces/Controller_server
{
echo "=== $(date) ==="
echo "usuario: $(whoami)"
echo "python: $(which python) $(python --version 2>&1)"
python -c "import flask; print('flask', flask.__version__)" 2>&1
} >> start.log
setsid nohup python app.py > flask.log 2>&1 < /dev/null &
sleep 5
echo "processos vivos apos 5s: $(pgrep -f app.py)" >> start.log
