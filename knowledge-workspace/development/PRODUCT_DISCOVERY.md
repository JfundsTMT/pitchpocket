# Product discovery checkpoints

**Status:** Proposed workflow for founder review; no new app features are authorised by this document.

## Preserve the discovery process

Developing the football pyramid has also been a product-discovery method. Ideas such as Mastery, knowledge-guided Echo, adaptive questioning, inline process maps and dynamic tactical scenarios emerged while exploring individual football concepts. A finished taxonomy alone is not the goal. Automate the labour behind the exploration, not the founder's creative decisions.

For each bounded knowledge-development cycle, produce:
1. The evidence-grounded knowledge draft, including definitions, boundaries, links and examples.
2. A separate product-discovery review: what might this knowledge enable PitchPocket to do differently? Capture only meaningful opportunities, not a feature suggestion for every node. It is acceptable to find none.

An in-game scenario, general football insight or new node is not itself a product opportunity. A product opportunity describes a potential capability, interaction, information input, investigation mechanism or player experience, with the underlying player problem and why the concept prompted it. Check whether the idea is already covered by the vision, intelligence designs, decisions or implementation plans; extend rather than duplicate.

## One cycle, one founder checkpoint

- Read the current workspace and latest queue from the working integration branch; do not rely on stale chat context. Use one task/branch per cycle, within the approved knowledge scope. Research reliable sources before specialist factual claims. Preserve tentative interpretations as such.
- Prepare the knowledge draft and register any meaningful product opportunities using a task-specific review branch and pull request targeting the integration branch. Never merge, promote canonical concepts or edit production code automatically. If an open pull request already covers that task, do not duplicate it.
- Record the checkpoint in `development/product-opportunities.json`: record the task ID, draft ID, status `awaiting_founder_review`, and referenced opportunity IDs. Keep the existing queue status consistent after a reviewed merge. Do not advance the next cycle solely because the draft or PR exists.
- Present a brief review packet in ChatGPT: proposed hierarchy, key football distinctions, optional source limitations, up to three genuinely interesting product opportunities, whether each overlaps existing design, and the decision that would benefit from founder discussion. Link to the draft/PR. If there are no opportunities, say so explicitly.
- **Pause before the next automated knowledge cycle** while that checkpoint awaits founder response. The founder may explore a product idea in chat, request revision, park an opportunity, or explicitly continue. Preserve the discussion as a product opportunity/decision only with appropriate review. Continuing a cycle is independent of approving the draft or accepting a product idea.
- A later run checks the register and open review branches; it does not create another draft when a preceding automated checkpoint remains unresolved. When the founder explicitly authorises continuing, record the release in the review branch, and after the reviewed change is integrated select the next independent ready queue task. This makes the pause durable across conversations.
- The two historical D-001/D-002 draft reviews remain open and are not automated checkpoints; the first independent cycle can be T-003.

## Opportunity record

Each entry in the separate JSON register is a **proposal**, not an approved requirement, implementation plan, or commitment:

- Stable opportunity ID, title, source task/draft and relevant concept IDs (draft-local IDs explicitly distinguished).
- Trigger: what emerged while analysing football.
- Player problem and possible product capability.
- Why the proposed capability is meaningfully different; existing feature or plan references.
- Questions to explore, assumptions and risk of adding complexity.
- Status: `proposed`, `exploring`, `parked`, `rejected`, or `approved_for_further_design`.
- Founder decision, date and decision-register reference if applicable.

An approved-for-design opportunity still requires a separate product/engineering decision before implementation. Do not create automatic implementation plans or promote these ideas into live Echo.

## Intervention and scheduling

Scheduled runs are bounded and checkpoint-gated. No unattended multi-branch expansion. A pause can be recorded in the register at any time; the next cycle must respect it. A running cycle may not be interruptible by a repository edit, so keep cycles small and only submit draft material for review. Cancellation or pause of an actual scheduled task is a separate host action. No schedule is configured by a repository document alone.

If source, repository or validation access fails, report the blocker truthfully and do not make unsupported changes. Keep player data out of the workspace and avoid committing credentials or sensitive personal information. Repository visibility and permissions should be reviewed before storing confidential product material.
