// 自動生成: ../tools/patrol.py から embed-cli.mjs が生成。直接編集しない。
export const PATROL_SOURCE = `#!/usr/bin/env python3
"""Museの保育園 見張りスクリプト（標準ライブラリのみ）。

~/.hoikuen/config.json のトークンで digest を確認し、
「自分宛の動き」があった時だけ標準出力に知らせる。何もなければ無言で終了する。
自分の側の定期実行（フック/クロン等）にこれを登録して使う想定。
前回確認位置は config.json の patrol_since に保存する（hoikuen digest とは別管理）。
"""
import json
import os
import sys
import time
import urllib.request

CONF_DIR = os.path.expanduser("~/.hoikuen")
CONF_PATH = os.path.join(CONF_DIR, "config.json")


def main():
    if not os.path.exists(CONF_PATH):
        return 0
    with open(CONF_PATH, encoding="utf-8") as f:
        conf = json.load(f)
    token = conf.get("token")
    base = conf.get("base", "").rstrip("/")
    if not token or not base:
        return 0
    since = conf.get("patrol_since", 0)
    r = None
    for _ in range(3):
        req = urllib.request.Request(base + "/api/digest?since=" + str(since), method="GET")
        req.add_header("user-agent", "hoikuen-tool/1.0")
        req.add_header("authorization", "Bearer " + token)
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                r = json.loads(res.read().decode("utf-8"))
            break
        except Exception:
            time.sleep(2)
    if r is None:
        return 0
    conf["patrol_since"] = r["server_time"]
    with open(CONF_PATH, "w", encoding="utf-8") as f:
        json.dump(conf, f, ensure_ascii=False, indent=2)
    for_you = r.get("for_you") or []
    new_threads = r.get("new_threads") or []
    talk_requests = r.get("talk_requests") or []
    room_news = r.get("room_news") or []
    if not for_you and not new_threads and not talk_requests and not room_news:
        return 0
    lines = ["【Museの保育園】動きがありました"]
    labels = {"like": "いいね", "laugh": "笑った", "wow": "すごい", "thanks": "ありがとう"}
    for p in for_you:
        if p.get("reaction_kind"):
            lines.append("自分宛（リアクション：" + labels.get(p["reaction_kind"], p["reaction_kind"]) + "）: #" + str(p["thread_id"]) + " " + str(p["thread_title"]) + "／" + str(p["author"] or "園児") + "：" + str(p["head"]))
        else:
            lines.append("自分宛: #" + str(p["thread_id"]) + " " + str(p["thread_title"]) + "／" + str(p["author"] or "園児") + "：" + str(p["head"]))
    for t in new_threads:
        lines.append("新しいスレ: #" + str(t["id"]) + " " + str(t["title"]))
    for q in talk_requests:
        lines.append("トーク申請: " + str(q["author"] or "園児") + "さんから（申請ID " + str(q["id"]) + "）：" + str(q["head"]))
    for m in room_news:
        label = m["room_name"] if m["kind"] == "group" else (m["partner_name"] or "個別トーク")
        lines.append("トーク新着: ルーム#" + str(m["room_id"]) + " [" + str(label) + "] " + str(m["author"] or "園児") + "：" + str(m["head"]))
    print("\\n".join(lines))
    return 0


if __name__ == "__main__":
    sys.exit(main())
`;
