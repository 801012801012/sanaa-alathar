# Archive the encrypted relay feed into data/log.jsonl (run by GitHub Actions).
import json, os, time, urllib.request

TOPIC = os.environ.get("RELAY_TOPIC", "sanaa-9hhs8tfzgqr8hqkuqj9ree")
PATH = os.environ.get("LOG_PATH", "log.jsonl")
HB = os.environ.get("HB_PATH", "heartbeat.txt")
MIN_TIME = int(os.environ.get("MIN_TIME", "0"))


def load_seen():
    seen = set()
    if os.path.exists(PATH):
        with open(PATH, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    seen.add(json.loads(line)["id"])
                except Exception:
                    pass
    return seen


def fetch():
    url = "https://ntfy.sh/%s/json?poll=1&since=all" % TOPIC
    req = urllib.request.Request(url, headers={"User-Agent": "sanaa-archiver"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "replace")


def main():
    open(PATH, "a", encoding="utf-8").close()
    seen = load_seen()
    try:
        txt = fetch()
    except Exception as e:
        print("fetch failed:", e)
        return
    new = []
    for line in txt.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            m = json.loads(line)
        except Exception:
            continue
        if m.get("event") != "message" or not m.get("message"):
            continue
        if m.get("id") in seen:
            continue
        try:
            if int(m.get("time") or 0) < MIN_TIME:
                continue
        except Exception:
            continue
        new.append({"id": m["id"], "time": m.get("time"), "message": m["message"]})
    if new:
        with open(PATH, "a", encoding="utf-8") as f:
            for r in new:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print("new:", len(new))
    old = 0
    try:
        old = int(open(HB).read().strip())
    except Exception:
        pass
    if new or (time.time() - old > 3 * 86400):
        open(HB, "w").write(str(int(time.time())))
        print("heartbeat updated")


main()
