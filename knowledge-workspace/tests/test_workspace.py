"""Standard-library tests of migration and integrity, not football correctness."""
import copy
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import shutil
import unittest

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("kb",ROOT/"tools/kb.py")
kb=importlib.util.module_from_spec(spec);spec.loader.exec_module(kb)

class WorkspaceTest(unittest.TestCase):
    def test_generated_files_current(self):
        index,export,_,_=kb.collect()
        for path,data in kb.derived(index,export).items():
            self.assertEqual((ROOT/path).read_bytes(),data.encode("utf-8"),path)

    def test_migration_roundtrip(self):
        _,export,_,_=kb.collect()
        baseline=kb.read("reference/PitchPocket_Continuation_Baseline.json")
        if export["revision"]!=baseline["revision"]:
            self.skipTest("Canonical revision changed after handover; compare against reviewed changes instead.")
        self.assertEqual(export,baseline)

    def test_lookup_and_context(self):
        index,_,links,drafts=kb.collect()
        root_decision=kb.read("workspace.json")["root_id"]
        ctx=kb.show_context(index,links,drafts,root_decision)
        self.assertIsNone(ctx["parent"])
        self.assertEqual(len(ctx["children"]),len(index["nodes"][root_decision]["child_ids"]))
        for cid,e in index["nodes"].items():
            if e["parent_id"]:
                ctx=kb.show_context(index,links,drafts,cid)
                self.assertEqual(ctx["concept"]["id"],cid)
                self.assertEqual(ctx["parent"]["id"],e["parent_id"])
                break

    def test_pending_drafts_not_promoted_at_baseline(self):
        index,export,links,drafts=kb.collect()
        baseline=kb.read("reference/PitchPocket_Continuation_Baseline.json")
        if export["revision"]!=baseline["revision"]:
            self.skipTest("Canonical revision changed after handover.")
        self.assertEqual(set(drafts),{"D-001","D-002"})
        self.assertEqual(links["approved_edges"],[])
        for d in drafts.values():
            self.assertEqual(index["nodes"][d["target_parent_id"]]["child_ids"],[])
            self.assertEqual(d["status"],"proposed")

    def test_integrity_detects_dangling_child(self):
        with tempfile.TemporaryDirectory() as td:
            copydir=Path(td)/"work"
            shutil.copytree(ROOT,copydir,ignore=shutil.ignore_patterns("__pycache__"))
            file=copydir/"knowledge/node.json"
            record=json.loads(file.read_text())
            record["child_ids"].append("invalid-test-id")
            file.write_text(json.dumps(record))
            prior=kb.ROOT
            try:
                kb.ROOT=copydir
                with self.assertRaisesRegex(ValueError,"Missing child"):
                    kb.collect()
            finally:
                kb.ROOT=prior

    def test_integrity_detects_stale_generated_export(self):
        with tempfile.TemporaryDirectory() as td:
            copydir=Path(td)/"work"
            shutil.copytree(ROOT,copydir,ignore=shutil.ignore_patterns("__pycache__"))
            p=copydir/"generated/pyramid.json"
            p.write_text("{}")
            result=subprocess.run([sys.executable,str(copydir/"tools/kb.py"),"check"],capture_output=True,text=True)
            self.assertNotEqual(result.returncode,0)
            self.assertIn("stale generated file",result.stderr)

if __name__=="__main__":unittest.main()
