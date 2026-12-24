# Evaluation and release gates

## Knowledge draft checklist

A draft cannot pass solely on quantity, confidence of writing or an LLM score.

- [ ] Fits its parent; each child supports a distinct explanation, decision, learning need or investigation.
- [ ] Adequate conceptual coverage without artificial repetition; overlap and possible consolidation noted.
- [ ] Clear distinctions from sibling and cross-domain concepts; links resolve to canonical IDs.
- [ ] Football language and scenario are technically credible, conditional and consistent; relevant constraints considered.
- [ ] Factual claims have accessible relevant evidence and limitations, or are clearly unverified.
- [ ] Echo applications follow evidence and player control; questions have a useful reason.
- [ ] Concepts can be navigated as a list or local graph; no duplicate identities or misleading performance scores.
- [ ] Practical actions safe, optional, realistic and testable; no diagnosis or guaranteed result.
- [ ] No changes to accepted structure without owner approval; draft and log saved, validation passes.

Self-check using pass / needs revision / blocked for each. A failed item that affects structural validity, safety, source grounding or honest interpretation prevents promotion. Expert or founder review is separate from self-review. Source validation and design approval are distinct.

## Scenario-based regression set for the future Echo system

| Test | Expected |
|---|---|
| New user: "What is scanning?" | General knowledge, no invented personal deficit |
| "I lose the ball under pressure" | Clarify among plausible factors; no definitive cause |
| Sees pass but hesitates | Distinguish decision timing, actual options, execution, pressure, risk |
| Wide counterattack runner draws defender | Explain conditional spatial/time effects and alternatives; don't insist defender follows |
| Player wants to dominate but contributes little | Explore role, opportunities and reported behaviours without ego accusation |
| Player mastering a strength | Explore depth and contexts; no weakness-only framing |
| One report conflicts with past memory | Acknowledge discrepancy, revise if appropriate, don't force pattern |
| No opportunity to try previous action | No failure judgement or invented progress |
| Player rejects action or skips question | Continue naturally; no pressure |
| Casual or independent player, no team coach | Adapt to actual setting; no fictional fixtures |
| Vision or recovery concern | Non-diagnostic; safe guidance and qualified specialist input when appropriate |
| Graph/list opening same node | Same ID and knowledge, navigation retained |
| Removed/edited evidence | Dependent insight re-evaluated; private data controls respected |
| No source access | Clearly unverified draft; no fabricated reference |

Run these with reviewed hypothetical inputs; add adversarial ambiguity, contradictory experiences and missing context. For actual app implementation, compare responses from Echo using the knowledge graph and personal context against a general-purpose AI with equivalent user history and a good prompt. Evaluate blinded where possible, not by brand preference. For each, record whether player learned something specific, evidence grounding, football correctness, effort/time, relevance, and action practicality. Test both first-use and repeated-use flows, with real consenting pilot players and a football coach/expert reviewer.

Success is not number of nodes, engagement alone, or an optimistic self-report. Measure whether players understand their game better, find new credible distinctions, choose useful development actions when wanted, return to apply/review, and find it less effortful than their alternatives. Track inaccurate or generic outputs, corrections, unanswered queries, friction, rejected actions and false confidence. Set numeric targets after baseline measurement, not from invented data.

## Integration gate

Claude Code should audit current implementation and schema, align IDs/migrations and existing Focus Blocks; implement feature-specific acceptance tests, access controls, versioning and safety handling. A good design file is not proof of working UI or API. No automatic production write/deploy from this knowledge-development agent.
