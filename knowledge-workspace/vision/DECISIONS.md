# Decision register (reconstructed at handover)

The rows summarise the founder/AI design conversation. "Direction agreed" is product intent, not independent evidence or implementation verification. Where exact approval is uncertain, mark reviewable.

| ID | Decision | Status / rationale |
|---|---|---|
| P-01 | Figure Out My Game is the focus; not generic AI journaling | Direction agreed; differentiation requires pilot |
| P-02 | Grassroots and casual/training contexts, voice/self-report first | Agreed launch scope; future objective/health data conditional |
| P-03 | One wide knowledge pyramid + typed interconnections; separate personal layer | Agreed; preserve cross-domain coverage without duplication |
| P-04 | Six starting domains and eight Player areas | Existing design; not necessarily final taxonomy |
| P-05 | Indefinite depth; hierarchy/list progressive disclosure, optional map | Direction agreed; no fixed depth and no bulky decorative graph |
| P-06 | General learning available from first use; no fabricated personal history | Direction agreed |
| P-07 | Mastery for strengths, interests, desired skills in addition to investigation | Direction agreed; runtime scope to plan |
| P-08 | Echo can surface focused process maps in chat and from any node | Direction agreed; exact UI/integration pending |
| P-09 | Purposeful questions and useful explanation of why; free text/voice and option to select multiple/none/other | Direction agreed; do not make every question laborious |
| P-10 | Mentality and ego genuinely relevant without compelled disclosure | Direction agreed |
| P-11 | Technical scenario explanations and adaptive illustrations when helpful | Direction agreed; renderer/animation scope not settled |
| P-12 | Action optional, explicitly accepted, then reviewed; reinforce strengths too | Concept agreed; one active priority is proposed and code audit needed |
| P-13 | Personal insight grounded in self-report, no objective score, respect uncertainty and corrections | Direction agreed |
| P-14 | Clarify and review overlap; don't strip useful distinctions to fit phone | Direction agreed; detailed possession split explicitly preferred |
| P-15 | Agent draft vs approval separation, bounded runs, stable IDs and versioned changes | Recommended handover defaults; founder may change |
| P-16 | Existing app code handled by Claude Code; verify actual code before claims | Reported development workflow |

## Unsettled / review queue

- The Player hierarchy is populated, not source-validated; consolidate duplicates and boundary issues only after review.
- Reconstruction from later conversations (Player Identity remainder, Game Foundations & Logic, Space & Time, Phases & Moments of Play outline) should be checked against John's intended labels. Do not treat design agreement as expert validation.
- D-001: proposed child breakdown for In-Possession Play; no explicit approval recorded.
- The Game remaining areas and four other domains remain intentionally unfinished.
- Cross-edge vocabulary and schema are provisional, as is the runtime retrieval architecture. No approved edge inventory yet.
- Which features should ship first versus sit behind later flags, and whether one active focus or more, are review decisions.
- Clinical, visual-training, nutrition, sleep and injury claims require specialist evidence and safe scope; do not infer that every player can or should use vision therapy.
- Exact codebase paths, current data schema, actual feature implementation and future deployment not verified.

Append new decisions: ID, date, proposer, decision, rationale, status, affected node IDs/files, approver (if applicable), evidence or owner reference. Never retroactively label a proposal approved without a recorded decision.

## Founder decisions — 2026-12-24 (repository integration)

| ID | Date | Proposer | Decision | Rationale | Status | Affected | Approver | Evidence / reference |
|---|---|---|---|---|---|---|---|---|
| F-01 | 2026-12-24 | Founder | File-system-first architecture. ChatGPT/OpenAI is the primary generator of football knowledge, analysis, scenarios, Echo intelligence, Mastery and product specification; Claude Code handles engineering, repository organisation, integration, UI, testing, validation and Git. No multi-agent orchestration at this stage | Persistent, reviewable shared memory instead of conversation-bound or swarm workflows | Approved | Whole workspace | Founder | "Revised Development Workflow" brief, 2026-12-24 |
| F-02 | 2026-12-24 | Founder | Workspace lives at `knowledge-workspace/` in the app repo on branch `agent-integration` (from `feature/investor-deck-build`); `master` unchanged | Keeps knowledge and implementation traceable in one repo without touching the live app | Approved | knowledge-workspace/ | Founder | Integration approval, 2026-12-24 |
| F-03 | 2026-12-24 | Founder | ChatGPT's D-002 is the only active Out-of-Possession proposal. The Claude-authored alternative is preserved only in Git history (commit `913e395`, `knowledge-agent/drafts/D-002-out-of-possession.json`) for comparison during review | One active proposal per node; ChatGPT owns knowledge generation (F-01) | Approved | D-002, kp_0bbc79711d2eac46 | Founder | Integration approval, 2026-12-24 |
| F-04 | 2026-12-24 | Founder | Mind Map: distinguish the Football Knowledge Pyramid (general, interconnected football knowledge) from the Personal Player Map (the player's experiences, discoveries, strengths, interests, priorities and emerging patterns). Echo connects the two and may generate suggested personal insights and relationships, but unconfirmed interpretations must not be presented as fact or auto-saved as confirmed personal discoveries. The player should not have to build or maintain the map manually. Existing live behaviour is preserved until the revised experience has a dedicated implementation review | Resolves the discrepancy between CLAUDE.md (player-confirmed nodes) and the screen pack ("AI-generated, not manually maintained") | Approved direction; implementation review pending | Plans 28–36; screen 12; src/features/mind-map, src/lib/mind-map-nodes.ts | Founder | Integration approval, 2026-12-24 |
| F-05 | 2026-12-24 | Founder | "Figure Out My Game" is the primary product promise. "Organise your mind" is a supporting benefit, not the full ambition | The product aims to help players understand, investigate and develop their performance, not only organise thoughts | Approved | PRODUCT_VISION.md, CLAUDE.md | Founder | Integration approval, 2026-12-24 |
| F-06 | 2026-12-24 | Founder | `docs/echo-framework.md` remains authoritative for live Echo behaviour. This workspace holds evolving intelligence and future design; it reaches the live app only through reviewed engineering implementation | Prevents design material silently changing live behaviour, including the crisis override | Approved | intelligence/, docs/echo-framework.md, server/lib/echo-prompt.ts | Founder | Integration approval, 2026-12-24 |
