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

## Decisions added after handover

| ID | Date | Proposer | Decision | Rationale | Status | Affected | Approver | Evidence / reference |
|---|---|---|---|---|---|---|---|---|
| O-01 | 2026-12-24 | Owner | Knowledge agent works in the app repository on a dedicated branch (`agent-integration`, from `feature/investor-deck-build`), folder `knowledge-agent/`; `master` unchanged | Owner instruction. Differs from handover README, which recommends an independent repo and no write access to the app repo. Mitigation: agent writes only inside `knowledge-agent/`; no app code touched | Owner instruction recorded; confirm whether to keep long-term or split into a separate repo | knowledge-agent/* | Owner (instruction, 2026-12-24) | Owner messages in Claude Code session 2026-12-24 |
| K-01 | 2026-12-24 | Agent | Structure Out-of-Possession Play by stage of the opponent's attack, plus a cross-cutting engagement-height child | Height-based split repeats the same stage problems at every height; FA three-part model merges distinct player questions | Proposed (D-002), awaiting owner review | kp_0bbc79711d2eac46, D-002 | — | D-002 structuring_rationale |
| K-02 | 2026-12-24 | Agent | Hold new source records and candidate edges inside drafts until the draft is approved, rather than writing them to sources.json / cross_links.json | Keeps canonical registers limited to approved content during the pilot | Proposed; owner may allow source records to be added directly (AGENT.md permits it) | knowledge/sources.json, knowledge/cross_links.json | — | AGENT.md authority table |
