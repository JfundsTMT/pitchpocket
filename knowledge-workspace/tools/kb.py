#!/usr/bin/env python3
"""Local knowledge navigation, integrity verification and deterministic exports."""
import argparse
import json
from pathlib import Path
from collections import Counter
import sys

ROOT = Path(__file__).resolve().parents[1]
def read(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))
def encode(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2) + "\n"
def require(condition, message):
    if not condition:
        raise ValueError(message)

def collect():
    config = read("workspace.json")
    nodes, paths = {}, {}
    for f in sorted((ROOT / "knowledge").rglob("node.json")):
        n = json.loads(f.read_text(encoding="utf-8"))
        i = n.get("id")
        require(isinstance(i,str) and i and i not in nodes, f"Missing or duplicate ID: {f}")
        require(isinstance(n.get("name"),str) and n["name"].strip(), f"Missing name: {f}")
        require(n.get("status") in {"defined","in progress","unfinished","proposed"}, f"Invalid status: {f}")
        require(isinstance(n.get("child_ids"),list) and len(n["child_ids"])==len(set(n["child_ids"])), f"Invalid child list: {f}")
        require("parent_id" in n, f"Missing parent_id: {f}")
        require(not(n["status"]=="unfinished" and n["child_ids"]), f"Unfinished node cannot have children: {f}")
        require(n["status"]!="proposed", f"Proposed knowledge belongs in development/drafts, not canonical tree: {f}")
        nodes[i]=n
        paths[i]=f.relative_to(ROOT)
    root=config["root_id"]
    require(root in nodes and nodes[root]["parent_id"] is None and paths[root]==Path("knowledge/node.json"),"Root missing or misplaced")
    for i,n in nodes.items():
        if i!=root:
            parent=n["parent_id"]
            require(parent in nodes,f"Missing parent: {i}")
            require(i in nodes[parent]["child_ids"], f"Parent does not reference child: {i}")
            require(paths[i].parent.parent==paths[parent].parent, f"Directory and parent relationship disagree: {paths[i]}")
        sib=[]
        for cid in n["child_ids"]:
            require(cid in nodes and nodes[cid]["parent_id"]==i,f"Missing child or mismatched parent: {i}->{cid}")
            sib.append(nodes[cid]["name"].casefold())
        require(len(sib)==len(set(sib)),f"Duplicate sibling names: {n['name']}")
    visited=set()
    entries={}
    def tree(i, path=()):
        require(i not in visited,f"Cycle or multiply parented node: {i}")
        visited.add(i)
        n=nodes[i]; labels=(*path,n["name"])
        entry={"name":n["name"],"path":paths[i].as_posix(),"parent_id":n["parent_id"],"child_ids":n["child_ids"],"breadcrumb":list(labels),"status":n["status"]}
        if n.get("aliases"):entry["aliases"]=n["aliases"]
        analysis_file=ROOT/paths[i].parent/"analysis.md"
        if analysis_file.exists():
            entry["analysis_path"]=analysis_file.relative_to(ROOT).as_posix()
        entries[i]=entry
        # Preserve all metadata; analysis.md is optional independent narrative.
        out={k:v for k,v in n.items() if k not in ("parent_id","child_ids")}
        if analysis_file.exists():
            require("analysis_markdown" not in out,f"Duplicate analytical text at {i}")
            out["analysis_markdown"]=analysis_file.read_text(encoding="utf-8")
        out["children"]=[tree(c,labels) for c in n["child_ids"]]
        return out
    export=tree(root)
    require(visited==set(nodes),"Unreachable concept folders")
    export.update({"schema_version":config["schema_version"],"revision":config["knowledge_revision"],"status_legend":config["status_legend"]})
    source_records=read("sources/sources.json")["sources"]
    source_ids=[s.get("source_id") for s in source_records]
    require(all(source_ids) and len(set(source_ids))==len(source_ids),"Missing or duplicate source ID")
    for n in nodes.values():
        require(all(s in source_ids for s in n.get("source_refs",[])),f"Missing source reference: {n['name']}")
    links=read("relationships/cross_links.json")
    edge_ids=set(); keys=set()
    for group in ("approved_edges","candidate_edges"):
        for e in links[group]:
            eid=e.get("edge_id");a=e.get("from_id");b=e.get("to_id")
            require(eid and eid not in edge_ids,f"Missing/duplicate edge ID: {eid}")
            edge_ids.add(eid)
            require(a in nodes and b in nodes and a!=b,f"Invalid edge endpoints: {eid}")
            if e.get("direction")=="bidirectional":a,b=sorted([a,b])
            key=(a,b,e.get("relation"))
            require(key not in keys,f"Duplicate relationship: {eid}")
            keys.add(key)
            require(e.get("rationale") and e.get("status")==("approved" if group=="approved_edges" else "proposed"),f"Missing rationale/invalid status: {eid}")
            require(all(s in source_ids for s in e.get("source_refs",[])),f"Invalid edge source: {eid}")
    drafts={}
    for f in sorted((ROOT/"development/drafts").glob("*.json")):
        d=json.loads(f.read_text(encoding="utf-8"))
        di=d.get("draft_id")
        require(di and di not in drafts and d.get("target_parent_id") in nodes,f"Invalid draft identity/parent: {f}")
        drafts[di]=d
        local_ids={c["draft_local_id"] for c in d.get("children",[]) if "draft_local_id" in c}
        draft_source_ids=set(source_ids)|{s["source_id"] for s in d.get("sources",[])}
        for c in d.get("children",[]):
            require(all(s in draft_source_ids for s in c.get("source_refs",[])),f"Draft source missing: {di}")
        for e in d.get("candidate_edges",[]):
            require(e.get("from_draft_id") in local_ids and e.get("to_id") in nodes,f"Draft edge unresolved: {di}")
            require(all(s in draft_source_ids for s in e.get("source_refs",[])),f"Draft edge source missing: {di}")
    tasks=read("development/queue.json")["tasks"]
    task_ids=[t.get("id") for t in tasks]
    require(all(task_ids) and len(set(task_ids))==len(task_ids),"Missing/duplicate task ID")
    for t in tasks:
        require(t.get("target_id") in nodes,f"Task has no canonical target: {t['id']}")
        require(not t.get("draft_id") or t["draft_id"] in drafts,f"Task draft missing: {t['id']}")
    index={"schema_version":1,"revision":config["knowledge_revision"],"root_id":root,"nodes":entries}
    # Entries are intentionally ordered by canonical depth-first order for efficient browsing.
    return index,export,links,drafts

def derived(index,export):
    domains=export["children"]
    md=["# Knowledge navigation (generated)", "", "Do not edit. Use tools/kb.py build after accepted canonical changes.", "", "| Domain | Status | Direct children |", "|---|---|---:|"]
    for n in domains:
        entry=index["nodes"][n["id"]]
        md.append(f"| [{n['name']}](../{entry['path']}) | {n['status']} | {len(n['children'])} |")
    md += ["","## Navigation","", "Use `python3 tools/kb.py lookup scanning` to find IDs and breadcrumb paths. Then `python3 tools/kb.py context <ID>` to retrieve relevant context without loading the whole tree."]
    return {"generated/concept_index.json":encode(index),"generated/pyramid.json":encode(export),"generated/NAVIGATION.md":"\n".join(md)+"\n"}

def lookup(index, query):
    q=query.strip().casefold()
    if query in index["nodes"]:
        return [(query,index["nodes"][query])]
    exact=[]; partial=[]
    for i,e in index["nodes"].items():
        label=e["name"].casefold()
        aliases=[a.casefold() for a in e.get("aliases",[])]
        breadcrumb=" > ".join(e["breadcrumb"]).casefold()
        if q==label or q in aliases:exact.append((i,e))
        elif q in label or q in breadcrumb or any(q in a for a in aliases):partial.append((i,e))
    return exact+partial

def show_context(index,links,drafts,query):
    results=lookup(index,query)
    require(bool(results),f"No concept matched: {query}")
    matches=[x for x in results if x[0]==query or x[1]["name"].casefold()==query.casefold() or query.casefold() in [a.casefold() for a in x[1].get("aliases",[])]]
    if len(matches)==1:i,e=matches[0]
    elif len(results)==1:i,e=results[0]
    else:
        raise ValueError("Ambiguous concept. Use a canonical ID from lookup:\n"+"\n".join(f"{i} {' > '.join(e['breadcrumb'])}" for i,e in results[:20]))
    nodes=index["nodes"]
    def summary(cid):
        return {k:nodes[cid][k] for k in ("name","path","status")}|{"id":cid}
    parent=e["parent_id"]
    record=read(e["path"])
    relevant_links=[]
    for group in ("approved_edges","candidate_edges"):
        for rel in links[group]:
            if i in (rel["from_id"],rel["to_id"]):
                other=rel["to_id"] if rel["from_id"]==i else rel["from_id"]
                relevant_links.append({"relationship":rel,"related_concept":summary(other)})
    result={"concept":record,"breadcrumb":e["breadcrumb"],"file":e["path"],"parent":summary(parent) if parent else None,
        "siblings":[summary(cid) for cid in nodes[parent]["child_ids"] if cid!=i] if parent else [],
        "children":[summary(cid) for cid in e["child_ids"]],
        "relationships":relevant_links[:20],"relationship_count":len(relevant_links),
        "pending_drafts":[{"draft_id":di,"status":d["status"],"base_revision":d["base_revision"],"stale":d["base_revision"]!=index["revision"]} for di,d in drafts.items() if d["target_parent_id"]==i],
        "source_records":[s for s in read("sources/sources.json")["sources"] if s["source_id"] in record.get("source_refs",[])],
        "note":"No relationship is inferred to exist just because a candidate or neighbouring concept exists."}
    if e.get("analysis_path"): result["analysis_markdown"]=(ROOT/e["analysis_path"]).read_text(encoding="utf-8")
    return result

def main():
    parser=argparse.ArgumentParser()
    sub=parser.add_subparsers(dest="command",required=True)
    sub.add_parser("build");sub.add_parser("check")
    for cmd in ("lookup","context"):
        p=sub.add_parser(cmd);p.add_argument("query")
    args=parser.parse_args()
    try:
        index,export,links,drafts=collect()
        artifacts=derived(index,export)
        if args.command=="build":
            for rel,text in artifacts.items():(ROOT/rel).write_bytes(text.encode("utf-8"))
            print(f"Built {len(index['nodes'])} nodes; {len(drafts)} drafts; canonical files unchanged.")
        elif args.command=="check":
            for rel,text in artifacts.items():
                require((ROOT/rel).is_file() and (ROOT/rel).read_bytes()==text.encode("utf-8"),f"Missing/stale generated file: {rel}; run build")
            repeated=Counter(n["name"] for n in index["nodes"].values())
            print(f"PASS: {len(index['nodes'])} nodes; {len(drafts)} drafts; {sum(c>1 for c in repeated.values())} repeated labels flagged for review; derived files current. Not a content-validation result.")
        elif args.command=="lookup":
            matches=lookup(index,args.query)
            print(encode({"count":len(matches),"matches":[{"id":i,"name":e["name"],"path":e["path"],"breadcrumb":e["breadcrumb"],"status":e["status"]} for i,e in matches[:30]]}))
        else:
            print(encode(show_context(index,links,drafts,args.query)))
        return 0
    except (ValueError,KeyError,OSError,TypeError) as err:
        print(f"ERROR: {err}",file=sys.stderr)
        return 1
if __name__=="__main__":
    sys.exit(main())
