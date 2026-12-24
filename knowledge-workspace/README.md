# PitchPocket — Knowledge Workspace

**A file-system-first architecture for football knowledge development.**
Created 24 December 2026 from the existing handover and the first research-informed pilot. Use a persistent project, not one giant conversation or a complex autonomous swarm.

## Start here

1. Read AGENTS.md (the operating guide) and vision/PRODUCT_VISION.md.
2. Inspect development/queue.json and development/drafts/; two proposals await review.
3. Use the commands below to find concepts and retrieve relevant context.
4. Work with ChatGPT/OpenAI on research, analysis, knowledge architecture and Echo/Mastery applications. Claude Code consumes reviewed outputs for engineering. The files are shared memory; do not assume access to ChatGPT or Claude conversations.
5. Try one new draft and repeat the review process before increasing autonomy.

This pack does not connect to an API, start an agent, edit your GitHub repository, or deploy an application. You can use it directly in an environment with file access and a Python 3.9+ standard library interpreter (no package installation required).

## Directory layout

```text
PitchPocket_Knowledge_Workspace/
├── AGENTS.md                # rules and reading order
├── workspace.json           # revision and root identity
├── vision/                  # product vision, decisions, knowledge standards
├── knowledge/               # one canonical node.json in every concept directory
│   ├── node.json
│   ├── the-player/
│   │   ├── perception-and-cognition/
│   │   │   └── visual-scanning-and-exploration/
│   │   │       ├── node.json
│   │   │       ├── scanning-frequency/node.json
│   │   │       ├── scanning-timing/node.json
│   │   │       └── ...
│   │   └── ...
│   ├── the-game/
│   ├── team-and-opposition/
│   ├── performance-environment/
│   ├── training-and-development/
│   └── health-and-readiness/
├── relationships/           # approved and candidate cross-links
├── sources/                 # accepted evidence registry
├── intelligence/            # Echo, Mastery, scenario design
├── development/
│   ├── drafts/              # proposals, not canonical
│   ├── implementation/      # implementation-plan handoff
│   ├── queue.json           # task state / dependencies
│   └── RUN_LOG.md
├── generated/               # derived concept index, navigation, flat export
├── reference/               # immutable migration baseline and previous guide
├── tools/                   # lookup, context, export, integrity checks
└── tests/
```

There is no fixed maximum logical depth; the OS filesystem has practical path length limits. If a very deep branch approaches these, use abbreviated folder names while keeping canonical ID and full label intact. Folder slugs are navigation, not identity.

## Why two formats?

Each node's JSON is its canonical metadata (ID, name, status, parent, ordered children, optional short definition and sources). Later, a sibling analysis.md can hold human-readable football analysis, explanations and scenarios without duplicating the metadata. New concepts and rich analysis begin as drafts.

The generated concept index lets an AI locate the exact path and disambiguate repeated names. The single generated tree remains a convenient export to the app, not an alternate editing surface. Typed cross-links make the knowledge graph more than a directory tree. All relationships, evidence and queue entries use stable IDs, not paths.

## Commands

Run from this folder:

```sh
python3 tools/kb.py check
python3 tools/kb.py lookup "scanning timing"
python3 tools/kb.py context "Scanning Timing"
python3 tools/kb.py lookup "out-of-possession play"
python3 tools/kb.py context kp_0bbc79711d2eac46
python3 tools/kb.py build
python3 -m unittest discover -s tests -v
```

Lookup finds names, aliases and relevant breadcrumb paths. Context gives direct children, parent/siblings, applicable links, source records and pending draft references. Ambiguous terms require the precise ID. The local program validates/reads records to build context; only the selected output goes into the AI context. For small read-only tasks, an agent can simply use the generated index and direct files. This is deterministic retrieval, not yet semantic search.

## Workflow

**Read → analyse → draft → review → promote → rebuild exports.**

For a new section, record a draft JSON and optional analytical Markdown, with exact canonical references and source evidence. The draft is isolated. Reviewing it does not change the knowledge tree. When an owner approves a specific change, create/update only affected canonical records, update revision and decision log, then rebuild and validate. Preserve Git history or snapshots. Do not make wholesale changes after a single approval.

The existing reference/ source snapshot is immutable. The migration preserved the previous continuation tree and concept IDs, with empty incomplete domains rather than invented material. The detailed plans in development/implementation/ are proposals, not verified app functionality. The remaining screen pack and 59 plans were reported to exist only on feature/investor-deck-build and are not part of this pack.

## Git integration

Keep master unchanged initially. Create a dedicated integration branch from the existing feature/investor-deck-build branch after Claude Code verifies branch status and dependencies. Add this folder underneath the repo (or keep it in a dedicated knowledge repo). Avoid overwriting existing files. Audit and map the screen pack/59 plans against the knowledge and implementation task register; do not mark those plans implemented by default. If multiple agents are later used, give them isolated worktrees and draft/file ownership; appoint one integrator for approved canonical changes and exports. No need to run many parallel agents for initial knowledge work.

## Completion state

535 canonical records (including root), 2 pending drafts, 4 unstarted major domains, empty approved cross-link and evidence registers. Prior source-informed D-002 has 18 candidate edges and four sources contained in the draft. The continuation baseline is a design reconstruction, not an expert-validated football corpus. This workspace is organised and structurally validated, not completed football knowledge.
