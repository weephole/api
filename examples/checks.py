#!/usr/bin/env python3
"""The latest released Weephole checks, read through the API. Free, no key, standard library only (Python 3.8+).

    python3 examples/checks.py              newest first
    python3 examples/checks.py tokens       one tab: latest, tokens, sites, repos, posts, highest, most
"""
import json
import os
import sys
import urllib.parse
import urllib.request

API = os.environ.get("WEEPHOLE_URL", "https://weephole.run").rstrip("/")
tab = sys.argv[1] if len(sys.argv) > 1 else "latest"
query = urllib.parse.urlencode({"tab": tab, "limit": 10})

request = urllib.request.Request(f"{API}/v1/checks?{query}", headers={"accept": "application/json", "user-agent": "weephole-api-example"})
with urllib.request.urlopen(request, timeout=30) as response:
    feed = json.load(response)

print(f"{feed['total']} checks in this list, {feed['counts']['all']} in all")
for item in feed["items"]:
    line = f" · {item['line']}" if item.get("line") else ""
    print(f"{item['score']:>3} {item['word']:<12} {item['project']} ({item['group']}){line}")
    print(f"    {API}{item['href']}")
