# PitchPocket — Practical Development Actions

**Status:** Proposed implementation specification · MVP · Echo / Figure Out My Game

## 1. Objective

Turn player understanding into a meaningful on-pitch action and use subsequent experience to refine that understanding. The loop is Experience → Investigation → Understanding → Action → Application → Review → Adaptation.

Support competitive matches, casual football, team training and independent practice. At launch, evidence is voice/text reflection and self-assessment, not verified match telemetry. An action may develop a strength, address a difficulty, explore a new capability or test a hypothesis. Do not force an action after every conversation.

## 2. Product behaviour

- Echo proposes an action only when relevant to the player's goal and when enough is understood to make it useful. The player may also request an action directly.
- Prefer one meaningful active priority at a time; this is a proposed MVP default, not a permanent restriction on development goals.
- Use existing Focus Blocks as the user-facing container where compatible. Do not create a competing task system. Audit existing implementation first.
- Actions must be specific, feasible in the player's available setting, within their control and observable through their own experience.
- Distinguish a practice exercise, an in-game cue, an observation task and a behavioural experiment. An action need not be a drill.
- Explain why the action matters in plain football language. Preserve uncertainty about the underlying cause.
- Allow the player to accept, edit, decline, defer, pause or abandon an action. No automatic activation or negative judgement for non-completion.
- Do not infer physical or psychological diagnoses. Avoid unsafe exercises, excessive training load or advice to play through injury. Preserve existing safety override.

## 3. Example end-to-end conversation

Player: “I keep receiving the ball and then realising I have someone behind me.”

Echo: “Is that mostly when you're receiving with your back to goal, or does it happen even when you're facing forward?”

Player: “Mostly with my back to goal. I only look after the pass is coming.”

Echo: “It sounds like you may be getting the information too late. Next time you're about to receive with your back to goal, try checking over your shoulder before the pass is played, when it's safe to look away from the ball. Notice whether you already know if you can turn or need to protect it. Want to make that your next focus?”

Proposed action:
- Focus: Earlier information gathering before receiving.
- Trigger: A teammate is preparing to pass to you while your back is towards goal.
- Behaviour: Check the relevant space before the pass when safe; return attention to the ball as needed.
- Success signal: You have a clearer idea of whether to turn, protect or play first time.
- Setting: Next suitable football session.
- Hypothesis: Earlier information may reduce uncertainty when receiving; not a confirmed cause.

Next debrief: “Did you get any chances to try that earlier shoulder check? What did it change, if anything?”

If no opportunity occurred, carry the focus forward. If the player tried it and still struggled, investigate timing, information interpretation or body orientation rather than declaring failure or prescribing more scanning automatically.

## 4. Data model (logical, adapt to existing schema)

```typescript
type ActionStatus = 'proposed' | 'active' | 'paused' | 'completed' | 'superseded' | 'declined' | 'abandoned';
type ActionKind = 'in_game_cue' | 'practice' | 'observation' | 'experiment';
type ReviewOutcome = 'not_attempted' | 'no_opportunity' | 'attempted_helpful' | 'attempted_mixed' | 'attempted_unhelpful' | 'unclear';

interface DevelopmentAction {
  id: string;
  playerId: string;
  sourceDebriefId: string | null;
  focusBlockId: string | null;
  conceptIds: string[]; // canonical football knowledge IDs
  evidenceRefs: string[]; // authorised reflection/event references
  kind: ActionKind;
  title: string;
  rationale: string;
  hypothesis: string | null;
  trigger: string;
  behaviour: string;
  successSignal: string;
  suitableContexts: ('match' | 'casual' | 'team_training' | 'solo')[];
  status: ActionStatus;
  previousActionId: string | null;
  createdAt: string;
  acceptedAt: string | null;
  reviewAfter: string | null; // optional, next suitable session preferred
  version: number;
}

interface ActionReview {
  id: string;
  actionId: string;
  debriefId: string;
  outcome: ReviewOutcome;
  playerAccount: string;
  evidenceRefs: string[];
  interpretation: string | null;
  proposedNextStep: 'continue' | 'refine' | 'replace' | 'complete' | 'pause' | 'investigate';
  createdAt: string;
}
```

Persist action history and review evidence separately from the generated player fact-sheet. Do not let memory regeneration overwrite authoritative action state. A revision creates a new linked action or immutable version; preserve the original instruction and reviews. Use foreign keys and player-scoped access controls. If the canonical taxonomy is not ready, use existing stable concept references or nullable links; do not invent IDs.

## 5. Echo decision logic

```python
def maybe_propose_action(context):
    if context.safety_override:
        return no_action()
    if not context.player_goal or not context.action_relevant:
        return no_action()
    if context.unresolved_question_materially_changes_action:
        return ask_targeted_question()
    if context.active_action and not context.player_requests_change:
        return consider_existing_action_first()

    draft = model.generate_structured_action(
        goal=context.player_goal,
        evidence=context.relevant_evidence,
        concepts=context.retrieved_football_knowledge,
        constraints=context.available_session_context,
        uncertainty=context.unresolved_hypotheses
    )
    if not validate(draft, context):
        return clarify_or_respond_without_action()
    return present_proposal(draft)  # not yet active
```

If the cause remains uncertain but a safe observation or experiment is useful, propose that rather than insisting on certainty. If the player simply wants to understand a concept, answer without an action.

### Structured GPT response contract

Extend the existing Echo response/tool contract rather than replacing it. Optional action proposal fields: kind, title, rationale, hypothesis, trigger, behaviour, successSignal, suitableContexts, conceptIds, evidenceRefs. Natural conversational text remains separate. The server assigns ownership, IDs, timestamps and state; the model never writes directly to the database or activates actions. Use the structured output mechanism supported by the existing GPT integration.

### Validation rules

- Validate schema, enum values, bounded text lengths and required fields.
- Verify evidence and concept references exist and are authorised; reject invented references.
- Ensure one clear behaviour and an observable success signal; avoid vague “improve awareness” recommendations.
- Check feasibility, safety, role and session context; use a conservative fallback if unclear.
- Avoid unsupported causal claims, guaranteed improvement, invented match details or fabricated success metrics.
- A model quality check may assist semantic validation but is not proof of correctness. Include human-reviewed football scenarios in testing.

## 6. Acceptance and lifecycle

```python
def accept_action(player_id, proposal_id, expected_version, request_id):
    with transaction():
        # Lock player/action records; enforce ownership and idempotency.
        proposal = load_owned_proposal(player_id, proposal_id, for_update=True)
        assert proposal.version == expected_version
        assert proposal.status == 'proposed'
        validate_again(proposal)
        if has_other_active_action(player_id):
            return require_explicit_keep_or_replace_choice()
        activate(proposal)
        sync_existing_focus_block(proposal)
        record_event_once(request_id, 'action_accepted')
```

State transitions: proposed → active/declined; active → paused/completed/superseded/abandoned; paused → active/abandoned/superseded. Review does not automatically complete an action. Replacement must atomically supersede the old action and activate the accepted replacement. Editing a proposal requires validation again. Retry requests must not create duplicates.

## 7. Review and adaptation

Retrieve the active focus and latest review when a new debrief begins. Do not interrupt an unrelated or urgent player concern. Ask about the focus when relevant and a suitable session has occurred. If unclear whether there was an opportunity, ask rather than assume.

```python
def review_action(action, debrief):
    account = extract_relevant_player_account(debrief, action)
    if account is None:
        return ask_if_relevant_or_defer()
    outcome = classify_with_uncertainty(account)
    review = save_review(action, debrief, outcome, account)
    if outcome in ['no_opportunity', 'not_attempted']:
        return offer_continue_or_adjust_context(review)
    if outcome == 'attempted_helpful':
        return discuss_what_changed_and_offer_continue_or_complete(review)
    if outcome in ['attempted_mixed', 'attempted_unhelpful']:
        return investigate_and_optionally_propose_revision(review)
    return clarify_or_keep_open(review)
```

Only commit a review when it is grounded in the player's account; deduplicate repeated submissions. A reported improvement is not proof the action caused it. Repeated experiences may support an emerging observation linked to the Mind Map, with provenance and uncertainty. Do not automatically create permanent player traits from a single action or review.

## 8. UI integration

- Echo: inline proposal card showing focus, action, why, success signal and suitable setting. Accept / Edit / Not now controls. Adaptive visual explanation may accompany it when useful, but is not a dependency.
- Central / existing Focus Block surface: display current focus and concise cue; offer access to details and pause/replace controls. Avoid adding a new tab.
- Debrief: contextual review prompt, not mandatory form. Support voice or text.
- Mind Map: link accepted actions and reviewed observations to existing concepts and evidence, without duplicating taxonomy nodes.
- Mastery: later reuse the same action model for player-selected learning objectives; not required to ship the Echo loop.
- Handle loading, failed saves, stale versions, offline/network failure and empty states. Never display an action as accepted before server confirmation.

## 9. Implementation sequence

### Phase 0 — Repository audit
- [ ] Locate Echo prompts, response parsing, debrief persistence, player memory, Focus Blocks, session/fixture models and Mind Map evidence links.
- [ ] Trace current focus drafting, acceptance, retrieval and review flows; identify reusable code and gaps.
- [ ] Record actual file paths, schema and existing tests. Confirm migration strategy and avoid duplicate tables.

### Phase 1 — Persistence and service layer
- [ ] Add or extend action/review models and migrations; preserve existing Focus Blocks.
- [ ] Implement ownership, lifecycle, idempotency, version checks and atomic replacement.
- [ ] Add service operations to propose, accept, edit, decline, pause, resume, review, complete and retrieve active focus.
- [ ] Add migration and integration tests.

### Phase 2 — Echo intelligence
- [ ] Extend structured response contract and validation.
- [ ] Retrieve relevant evidence, knowledge and current focus into Echo context.
- [ ] Implement proposal gating, action quality rules and uncertainty handling.
- [ ] Preserve safety override and natural conversational flow.

### Phase 3 — Player experience
- [ ] Render proposal card and acceptance/edit/decline flows.
- [ ] Surface accepted focus in existing Central/Focus Block UI.
- [ ] Implement next-session review and explicit adaptation decisions.
- [ ] Persist evidence links and ensure memory regeneration preserves state.

### Phase 4 — Evaluation and rollout
- [ ] Run scenario tests and human football-quality review.
- [ ] Pilot with grassroots players; collect usefulness and friction feedback.
- [ ] Release behind a feature flag if supported; monitor errors and review completion.
- [ ] Update implementation register with verified status and evidence.

## 10. Acceptance tests

| Scenario | Expected behaviour |
|---|---|
| Player wants only an explanation | No compulsory action |
| Ambiguous difficulty | Targeted question or safe observation experiment |
| Player wants to improve a strength | Action supports refinement, not weakness correction |
| Player only has solo practice | Feasible solo action or clarify constraints |
| Existing active focus | Reuse or ask before replacing |
| Player declines | No active action; conversation continues |
| No chance to attempt | No failure label; offer carry-forward |
| Action reportedly helped | Acknowledge report without causal certainty |
| Action did not help | Investigate and propose refinement if useful |
| Injury or crisis concern | Existing safety handling takes precedence |
| Invented evidence reference | Reject proposal or safely fall back |
| Duplicate acceptance / concurrent requests | No duplicate active actions |
| Another player's action ID | Access denied |
| Memory regenerated or app restarted | Active focus and reviews persist |
| Model response invalid / save fails | Natural fallback; no false success state |

## 11. Success measures

Measure proposal relevance, player-rated usefulness, acceptance among relevant proposals, attempted actions among those with opportunity, review engagement, player-reported learning, revision quality and validation failures. Track declines and no-opportunity outcomes separately. Avoid optimising for acceptance alone or treating self-reported progress as objective football improvement. Set targets after establishing pilot baselines.

## 12. Definition of done

A player can describe an experience, receive a relevant optional action, accept or edit it, retrieve it after restarting the app, apply it in a suitable session, discuss the outcome with Echo and explicitly continue/refine/complete it. Evidence and action history remain intact. Echo can also correctly choose not to propose an action. Existing debrief, safety and Focus Block flows continue working.

## 13. Scope and assumptions

This is a design specification, not a codebase audit or implemented change. Exact framework files, database tables, API endpoints and existing Focus Block capabilities must be verified in Phase 0. The proposed single-active-priority default, lifecycle and schema are implementation decisions to review against the existing product. No video analysis, automatic performance scoring, mandatory reminders, drill library, complex scheduling or interactive simulations are required for this MVP. Do not claim implementation completion until code and tests verify it.
