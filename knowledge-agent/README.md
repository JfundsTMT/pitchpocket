# PitchPocket — Knowledge Development Agent

**Handover:** 24 December 2026 | **Starting mode:** bounded, autonomous draft work with founder review

## What the agent replaces

John and the AI have been collaboratively designing a comprehensive, interconnected football performance knowledge base, working through one branch at a time. The work is not just writing articles: it is defining a taxonomy, distinguishing concepts, identifying relationships, testing it with realistic football situations, and translating that knowledge into useful experiences for Echo and the player. The agent continues this process while John remains the product owner.

## Start here

1. Extract this folder into a dedicated project directory (preferably an independent Git repository).
2. Give an agent operating in that directory the contents of **AGENT.md** as its instructions. This is hosting-neutral; Claude Code or another coding/research agent with read/write and research access can be used. Do not point it at the live app repository for write access.
3. Ask: **"Read the handover, review the open draft D-001 without approving it, and complete one research-backed draft for the next independent branch. Save your work and report the review decisions I need to make."**
4. Review the resulting proposed changes. Approve, revise or reject specific drafts. Start another bounded run, or configure a scheduler in your chosen host after the manual loop works.
5. Use `python3 tools/validate.py` before and after changes. Keep the saved reference snapshot unchanged.

No running agent, API credentials, scheduled jobs, search integration or product integration is provisioned by this package. An agent with no research access must label claims unverified and record source gaps rather than inventing citations.

## Files

| File | Purpose |
|---|---|
| AGENT.md | Agent operating instructions, workflow, authority and quality gates |
| PRODUCT_VISION.md | Agreed experience, boundaries, UX and planned capabilities |
| KNOWLEDGE_STANDARD.md | Hierarchy, graph, node contracts, research and overlap rules |
| ECHO_AND_MASTERY.md | How knowledge powers investigation, explanation, scenarios and learning |
| EVALUATION.md | Quality checklist, stress tests and success measures |
| knowledge/pyramid.json | Continuation copy: all saved Player content plus reconstructed later taxonomy |
| knowledge/cross_links.json | Separate relationship register (initially empty; candidate links are not approved) |
| knowledge/sources.json | Evidence register (initially empty; no invented sources) |
| drafts/D-001-in-possession.json | Pending in-possession breakdown, awaiting review |
| review/queue.json | Prioritised branch queue and later phases |
| review/DECISIONS.md | Design decisions and uncertainties |
| review/RUN_LOG.md | Append-only history of agent runs |
| tools/validate.py | Offline structural checks; not a football correctness test |
| reference/ | Unchanged saved pyramid and practical development action documents |

## Starting state

The continuation tree has **535 nodes including the root**, of which 438 are in The Player (including its domain node) and 92 in The Game (including its domain node). The Player's first-pass hierarchy is structurally populated; it still needs review, consolidation and sources. The Game is partly drafted. Four other top-level domains are deliberately empty. No fixed depth limit. Pending new work remains in drafts.

The saved source tree (Library revision 1) is copied unchanged. Later branches were reconstructed from the conversation, not recovered as a newer saved file. They are a continuation of design work, not independently verified football science. Review exact naming and interpretations where necessary. The 6 proposed in-possession child nodes are kept out of the continuation tree until approved. IDs in the continuation copy are newly generated stable identifiers; confirm/migrate rather than assuming they match the live app.

## Recommended operating rhythm

Start with one branch per run; once quality is established, batch 3–5 independent branches. Each batch produces reviewable changes, concise explanations and a list of decisions. No infinite autonomous expansion; quality matters more than node count. A suggested initial batch limit is 20 new candidate nodes and a research/time budget set in the host. The founder can change these limits. The long-term sequence is breadth → consolidation → cross-links → enrich definitions and scenarios → Echo/Mastery → implementation and testing. Enrichment can happen sooner where it helps validate the structure.

## Source provenance

- `reference/PitchPocket_Knowledge_Pyramid_saved.json`: PitchPocket_Knowledge_Pyramid.json, Library revision 1, SHA-256 35adc05ec2b874d0cdb89c10faaa9d10fd75e561d2b3239cce17cf751dcc85e2.
- `reference/PRACTICAL_DEVELOPMENT_ACTIONS.md`: prior proposed detailed plan, SHA-256 47074c77169b301e3e01110b7b060b5dbaf859c63a2b29e4d3ede7b3175869b1.
- `reference/PRACTICAL_DEVELOPMENT_ACTIONS_HIGH_LEVEL.md`: prior stakeholder plan, SHA-256 bfffa48fe636f30a5703bc984dbb6a32071b5f47dd64130b4b52c7b6fc87e29d.
- Product direction and continuation branches: John and AI's design conversations; reconstructed rather than a verbatim transcript. No repository audit performed.
