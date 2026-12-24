#!/usr/bin/env python3
"""Structural checks only. Cannot verify football content or owner approval."""
import json
from pathlib import Path
from collections import Counter
import sys

base = Path(__file__).resolve().parents[1]
def load(rel):
    return json.loads((base / rel).read_text(encoding="utf-8"))
errors = []
def check(cond, msg):
    if not cond:
        errors.append(msg)

tree = load("knowledge/pyramid.json")
nodes = {}
labels = Counter()
allowed = {"defined", "unfinished", "in progress", "proposed"}
def visit(node, path=()):
    label = node.get("name")
    ident = node.get("id")
    loc = " > ".join((*path, str(label)))
    check(isinstance(label, str) and bool(label.strip()), f"Missing name: {loc}")
    check(isinstance(ident, str) and bool(ident), f"Missing ID: {loc}")
    check(ident not in nodes, f"Duplicate ID: {ident} at {loc}")
    nodes[ident] = node
    labels[label] += 1
    check(node.get("status") in allowed, f"Invalid status: {loc}")
    kids = node.get("children")
    check(isinstance(kids, list), f"Missing child list: {loc}")
    if not isinstance(kids, list):
        return
    sib = [str(c.get("name")).casefold() for c in kids]
    check(len(sib) == len(set(sib)), f"Duplicate siblings: {loc}")
    if node.get("status") == "unfinished":
        check(not kids, f"Unfinished node has children; use in progress: {loc}")
    for child in kids:
        visit(child, (*path, str(label)))
visit(tree)
links = load("knowledge/cross_links.json")
edge_ids = set(); edge_keys = set()
for group in ("approved_edges", "candidate_edges"):
    for e in links[group]:
        eid = e.get("edge_id")
        a, b = e.get("from_id"), e.get("to_id")
        check(bool(eid) and eid not in edge_ids, f"Duplicate or missing edge ID: {eid}")
        edge_ids.add(eid)
        check(a in nodes and b in nodes, f"Dangling edge: {eid}")
        check(a != b, f"Self-edge: {eid}")
        if e.get("direction") == "bidirectional":
            a,b = sorted([str(a),str(b)])
        key=(a,b,e.get("relation"))
        check(key not in edge_keys, f"Duplicate link: {eid}")
        edge_keys.add(key)
        check(bool(e.get("rationale")), f"No edge rationale: {eid}")
        check(e.get("status") == ("approved" if group == "approved_edges" else "proposed"), f"Invalid edge status: {eid}")
sources=load("knowledge/sources.json")["sources"]
source_ids=[s.get("source_id") for s in sources]
check(all(source_ids) and len(set(source_ids)) == len(source_ids), "Missing/duplicate source ID")
for n in nodes.values():
    check(all(s in source_ids for s in n.get("source_refs", [])), f"Invalid source ref: {n['name']}")
for group in ("approved_edges", "candidate_edges"):
    for e in links[group]:
        check(all(s in source_ids for s in e.get("source_refs", [])), f"Invalid edge source ref: {e.get('edge_id')}")
queue = load("review/queue.json")
tasks = queue["tasks"]
task_ids = [t.get("id") for t in tasks]
check(all(task_ids) and len(task_ids) == len(set(task_ids)), "Missing/duplicate queue task ID")
drafts = {}
for path in sorted((base / "drafts").glob("*.json")):
    d=json.loads(path.read_text(encoding="utf-8"))
    did=d.get("draft_id")
    check(bool(did) and did not in drafts, f"Missing/duplicate draft ID: {path.name}")
    drafts[did]=d
    check(d.get("target_parent_id") in nodes, f"Draft parent missing: {did}")
    if d.get("base_revision") != tree.get("revision"):
        print(f"REVIEW: {did} base revision differs; reconcile before promotion.")
for task in tasks:
    check(task.get("target_id") in nodes, f"Missing queue target: {task.get('id')}")
    if task.get("draft_id"):
        check(task["draft_id"] in drafts, f"Missing associated draft: {task.get('id')}")
print(f"Nodes: {len(nodes)} | draft files: {len(drafts)} | queue tasks: {len(tasks)} | source records: {len(sources)}")
repeats = [(label, count) for label, count in labels.items() if count > 1]
print(f"Repeated labels (review, not automatic error): {len(repeats)}")
for label,count in sorted(repeats): print(f"  {count}x {label}")
if errors:
    print("\nFAILED:")
    print("\n".join(f"- {err}" for err in errors))
    sys.exit(1)
print("PASS: structural references and basic records. Football quality, sources, and approval require separate review.")
