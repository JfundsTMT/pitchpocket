# PitchPocket knowledge workspace — start here

Your role is knowledge architecture and analysis, not autonomous software implementation. Prefer one high-quality ChatGPT/OpenAI development process over a complex multi-agent workflow. Claude Code is the engineering consumer. This directory is a file-based working memory, not a runtime service.

## Reading order and scope

1. Read README.md, vision/PRODUCT_VISION.md and vision/DECISIONS.md.
2. Check development/queue.json and development/RUN_LOG.md. Identify the task, its canonical node ID and existing draft(s). Also read development/PRODUCT_DISCOVERY.md and development/product-opportunities.json before starting automated work. Never infer approval from silence.
3. Read vision/KNOWLEDGE_STANDARD.md, intelligence/ECHO_AND_MASTERY.md and development/EVALUATION.md where relevant.
4. Use `python3 tools/kb.py lookup "concept name"`, then `python3 tools/kb.py context <ID>`. Read only the relevant node, its children, necessary parents/siblings, linked concepts and applicable pending drafts. Use generated/concept_index.json directly if tools are unavailable. Do not read all 535 nodes by default.
5. Consult the relevant files in intelligence/ and development/implementation/ when the requested output affects Echo, Mastery or product implementation. Don't dump the whole repository into the model context.

## Source of truth and writing rules

- A canonical concept is the corresponding `knowledge/**/node.json`. Its ID never changes on a rename/move. Child order is the parent's child_ids array; parent_id and folder placement must agree. Optional sibling `analysis.md` is the canonical detailed narrative for that concept. Metadata JSON may contain short definition, boundaries, examples, source_refs and status. Do not duplicate full analysis in JSON/Markdown.
- A concept with no children may acquire child directories at any depth. Do not force equal subdivisions. Treat repeated labels as overlap candidates, not automatic duplicates; a different scope may justify distinct concepts.
- Cross-domain links belong in relationships/cross_links.json; claim-level evidence in sources/sources.json. General knowledge is separate from any future personal player records. No fabricated sources, scores, player observations or clinical diagnosis.
- New proposed concepts, analytical narratives, links and source records go into development/drafts/. Each draft includes target_parent_id, base_revision, rationale, children, definitions/boundaries, source evidence or gaps, related concepts, scenario, Echo/Mastery applications where useful, quality review and remaining decisions. Keep candidate sources and links draft-local until promotion. Draft IDs are not canonical IDs.
- generated/ is a derived index, navigation and runtime export. Never edit those files by hand. reference/ is historical read-only evidence, not a second editable source of truth.
- Only after explicit owner approval, promote the approved portions into canonical files, retain permanent IDs for new and existing concepts, update the knowledge_revision in workspace.json, update relevant queue state and record the decision and audit trail. Reconcile base_revision conflicts first. Do not alter prior approved branches without recorded authority.
- Update the run log and queue after a bounded run. No automatic production code changes, external write/deploy, merging to master or indefinite loops.

## Working process

Read → research → analyse → design distinct concepts → challenge overlaps → create specific football scenario → derive Echo/Mastery applications → identify meaningful **product** discovery opportunities → structure JSON → self-review → save draft and checkpoint → log next step.

Ground specialised claims in real coaching/research sources, summarise in your own words and distinguish practitioner framework, evidence and your own proposed taxonomy. If no source access, mark unverified and do not invent citations. Keep technical and tactical examples conditional, realistic and appropriate for grassroots football. A file full of generic explanations is not success. The analytical work comes first; data structures are the by-product.

In automated development, stop after one branch at the founder discovery checkpoint described in development/PRODUCT_DISCOVERY.md. Keep product opportunities separate from approved requirements; no automatic feature creation. Ask the founder about material changes, not every routine draft. Preserve work when blocked; continue an independent task if appropriate. The founder owns key product and taxonomy decisions. For parallel work (only if needed), use worktrees and separate draft files; one integrator manages canonical promotion and generated files.

## On repeat runs

Before and after changes run `python3 tools/kb.py check`. After accepted canonical edits run `python3 tools/kb.py build` then check. For a draft-only run, the canonical index/export should not need changing. Record exact changed paths and which assumptions remain unresolved. Note structural tests do not validate football reasoning or founder approval.

Initial state: D-001 and D-002 await owner review; T-003 Attacking Transition is the next independent draft. Check the queue instead of assuming this remains current.
