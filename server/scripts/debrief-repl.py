#!/usr/bin/env python3
"""Interactive terminal debrief with Echo, against a live deployed endpoint.

Keeps full conversation state (turns) across exchanges in this session, the
same way a real debrief does — so prompt changes (Decision Framework
pacing, memory behavior, tone) can be judged over a real multi-turn
conversation, not just a single canned message.

Usage:
  python3 server/scripts/debrief-repl.py <base-url>

Commands inside the REPL:
  /quit            exit
  /reset           clear the conversation (keeps player + memory)
  /memory a, b, c   set memory facts for this session (comma-separated)
  /player           print the current player context
"""

import json
import sys
import urllib.request

DEFAULT_PLAYER = {
    "positionLabel": "Central Defender",
    "level": "Semi-pro",
    "archetypeName": "The Wall",
    "archetypeDescription": "Reads the game a step ahead, wins the ball before it becomes a problem.",
    "biggestStrength": "Positioning",
    "greatestWeakness": "Composure under pressure",
    "ambition": "Get a trial at a higher level club",
}


def post_json(base_url: str, path: str, body: dict) -> dict:
    data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        f"{base_url}{path}",
        data=data,
        headers={"Content-Type": "application/json", "X-Device-Id": "debrief-repl"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body_text = e.read().decode("utf-8", errors="replace")
        print(f"  [HTTP {e.code}] {body_text}")
        return {}


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 server/scripts/debrief-repl.py <base-url>")
        sys.exit(1)
    base_url = sys.argv[1].rstrip("/")

    turns = []
    memory = []

    print(f"Debrief REPL — talking to {base_url}")
    print(f"Player: {DEFAULT_PLAYER['positionLabel']}, {DEFAULT_PLAYER['level']}, \"{DEFAULT_PLAYER['archetypeName']}\"")
    print("Type a message as the player. /quit to exit, /reset to clear the thread, /memory a, b, c to set memory facts.\n")

    while True:
        try:
            text = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if not text:
            continue
        if text == "/quit":
            break
        if text == "/reset":
            turns = []
            print("  (conversation cleared)\n")
            continue
        if text == "/player":
            print(f"  {json.dumps(DEFAULT_PLAYER, indent=2)}\n")
            continue
        if text.startswith("/memory"):
            facts_str = text[len("/memory"):].strip()
            memory = [f.strip() for f in facts_str.split(",") if f.strip()] if facts_str else []
            print(f"  memory set to: {memory}\n")
            continue

        result = post_json(base_url, "/api/debrief-response", {
            "transcript": text,
            "player": DEFAULT_PLAYER,
            "memory": memory,
            "turns": turns,
        })
        if not result:
            continue
        echo_response = result.get("echoResponse", "")
        print(f"\nEcho: {echo_response}\n")
        node_offer = result.get("nodeOffer")
        if node_offer:
            print(f"  [node offer: {node_offer.get('label')}]\n")
        turns.append({"transcript": text, "echoResponse": echo_response})


if __name__ == "__main__":
    main()
