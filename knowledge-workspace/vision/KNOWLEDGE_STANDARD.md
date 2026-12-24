# Football knowledge architecture

## Structure and breadth

Root: Football Performance & Player Development.

| Major domain | Primary question |
|---|---|
| The Player | What does the individual bring to and do within football? |
| The Game | How does football operate: space, time, phases, principles, opportunities and situations? |
| Team & Opposition | How do collective systems, roles, interactions and opposition behaviours affect play? |
| Performance Environment | What surrounding conditions and relationships affect performance? |
| Training & Development | How can capabilities be learned, practiced, applied and developed? |
| Health & Readiness | What health, recovery, nutrition and readiness factors may affect participation/performance? |

The Player's eight areas are Technical Abilities, Individual Tactical Intelligence, Perception & Cognition, Physical Capabilities, Movement & Biomechanics, Psychological Performance, Mentality & Character, and Player Identity & Characteristics. Individual tactical intelligence differs from team tactical intelligence (collective). Preserve mentality explicitly, including Ego & Competitive Identity. Definitions should ultimately be reviewed with domain experts.

The hierarchy is a navigation and organisation backbone; the actual knowledge is a graph. Do not enforce a fixed depth, fixed sibling count or artificial equal coverage. Use meaningful subdivisions where the differences matter to explaining, learning or investigating performance. Breadth first; refine each section as we learn.

## Avoid duplicate data without losing useful distinctions

- One canonical concept has one permanent ID, one primary home; context-specific occurrences reference it. Other branches can link to it via typed relationships and contextual explanations.
- Distinguish the individual skill (what a player does), game principle/phenomenon (how football works), team tactical system (collective coordination), development method (how to improve), readiness factor and environment. They can interact while not being identical.
- Example: individual positioning is a capability; accessible/valuable space is a game concept; team compactness is a collective relationship. Link rather than duplicate identical text or collapse distinct concepts.
- Distinguish same labels with different scope (e.g. Execution Mechanics under passing, dribbling, shooting). Treat as overlap candidates; don't merge by string similarity alone. Document intentional scoped nodes and rename/merge proposals during consolidation with owner approval.
- Possession & Control deliberately retains its eight distinguishable aspects (states, retention/loss, quality, progression, territory, tempo/rhythm, control without possession, risk). Broad coverage and mobile UX are not mutually exclusive; list drilldown hides unnecessary detail, not content.

## Logical node record (evolve schema with approval)

The generated tree has name, children, status, id. Canonical on-disk node.json instead uses parent_id and child_ids. Preserve the export structure and use stable IDs. Additional enrichment should be optional because much of the tree is still labels.
```json
{
  "id": "stable canonical ID from tree",
  "name": "Concept label",
  "children": [],
  "status": "defined",
  "definition": "What it is in football",
  "scope": {"includes": [], "excludes": []},
  "player_value": "Why understanding this helps",
  "aliases": [],
  "examples": [],
  "source_refs": [],
  "review_status": "not_reviewed"
}
```
Parent-child is containment or suitable subdivision, not causality. Record parent by nesting; derive index/path at runtime. A label marked defined indicates design completeness at the current level, not research validation. Keep content maturity (not_reviewed, source_checked, expert_reviewed, needs_revision) separate from owner decision and unfinished structural status. A leaf is not necessarily final.

## Graph edge record

```json
{
  "edge_id": "unique stable identifier",
  "from_id": "existing concept ID",
  "to_id": "existing concept ID",
  "relation": "requires | influences | enables | constrains | applies_in | alternative_to | related_to",
  "rationale": "Specific football relationship and why it helps navigation or investigation",
  "conditions": "When this association matters; optional",
  "direction": "directed | bidirectional",
  "source_refs": [],
  "status": "proposed"
}
```
Links between concepts may be useful without a proven causal relationship. Use 'influences' only with source support and qualifications, otherwise 'related_to' or 'applies_in'. No self-link, duplicate edge, dangling endpoint or unjustified crowded link mesh. Record candidates in draft or candidate edge list. Promote only according to authority rules.

## Research workflow

Identify the exact claim. Prefer authoritative coaching material (FIFA Training Centre, England Football Learning, UEFA and appropriate federations), official IFAB Laws for rules, peer-reviewed sports science, cognitive psychology, skill acquisition and biomechanics; assess sources for populations, setting, type of evidence, publication date and applicability to grassroots football. Coaching principles and illustrative examples can be useful even when no controlled trial exists; label appropriately. Do not make a quantitative benchmark up or repeat a viral statistic without checking. For nutrition, clinical eyesight, psychology, injury and training load, use relevant reliable specialist or clinical guidance and avoid prescribing or assuming diagnoses.

Source record fields: source_id, title, authors/organisation, publication_date (or unknown), URL/DOI, date_accessed, source_type, specific supported_claims, population/context, limitations, review_status. Cite sources per claim/node/edge; distinguish direct evidence, practitioner framework, unverified hypothesis and illustrative example. Track retractions/updates and disagreements. Summarise in original language and do not copy protected material. If sources conflict, document why the agent cannot resolve the question yet. No source URL generated from memory as though checked.

## A scanning example

Existing canonical branch: The Player → Perception & Cognition → Visual Scanning & Exploration. It has six child labels in the saved tree: Scanning Frequency, Scanning Timing, Scanning Direction & Coverage, Information Identification, Scanning Under Pressure, Information Updating.

John's earlier mechanical pillars were rate, timing, final/critical pre-reception scan and balance across shoulders. These are a useful exploratory decomposition, not four universally validated pillars or instructions to scan at a specific fixed rate. They map to existing nodes: frequency; timing (consider pre-reception timing in context); direction/coverage. Information gathering and updating matter beyond head movement. Both sets should be reviewed rather than duplicated. Scanning can relate to body orientation, receiving, attention, anticipation, information processing, decisions, movement, game space/time and health/readiness. Vision/peripheral information or visual-motor training are candidate connections: distinguish visual function from tactical perception; no promise that vision therapy improves every player's scanning. Clinical therapy is not a general app exercise and requires professional assessment.

A player can explore each subcomponent and its practical meaning, distinguish likely gaps and strengths, and choose areas to learn. Do not claim a training distribution or ability score without actual supporting data. The complete tree should enable Echo to navigate plausible explanation paths without concluding from one symptom.
