# Applying the football knowledge to Echo and Mastery

## Knowledge-guided player investigation

Echo is the runtime player-facing assistant, distinct from the knowledge development agent. Echo should not have to improvise a football taxonomy for each question.

```text
Player experience, question or ambition
    -> identify football situation and intent
    -> retrieve relevant canonical concepts + linked concepts
    -> retrieve ONLY useful authorised player evidence + goals
    -> identify plausible alternatives (not a diagnosis)
    -> if uncertainty matters: ask purposeful question and explain why
    -> incorporate answer; update supported/challenged hypotheses
    -> explain what the evidence suggests and why
    -> optionally show relevant process map or illustrative football scenario
    -> optionally offer action or mastery route
    -> save evidence-linked insight only with appropriate provenance and correction controls
    -> revisit when relevant
```

Use a small relevant subgraph, not the entire pyramid as a prompt. Select relationships based on context, type, source quality, role and situation. Retrieve existing knowledge by IDs and semantic search/aliases where appropriate; choose technical approach after repository audit. Model interprets language, knowledge store supplies concepts and evidence, application validates IDs/access and persists state. No invented player facts or concept IDs. Preserve context (position, opposition, available options, teammate roles, player instructions, session type) and uncertainty. Echo can identify possible explanations, not objectively verify gameplay with voice alone.

### Example 1: Receive and turn under pressure

Player: "Every time I get the ball, I don't know what to do with it."

Possible process:
- information available before receiving → scanning frequency/timing/coverage
- recognising and interpreting the options → information identification and processing
- anticipating pressure and space → anticipation / positioning
- body orientation and ability to execute → posture / receiving / first touch / shielding
- commitment and response to pressure → decisions / psychological performance
- actual available options and support → game space/time, teammates, opposition.

Echo: "When the pass comes to you, which of these is closest to what happens? Knowing that helps us separate not having a picture of the game from having a picture but struggling to use it."
Choices: "I don't know who's around me"; "I see options but hesitate"; "I know what I want, but my touch lets me down"; "I genuinely have no passing option"; "Something else." Offer multi-select where suitable plus none/skip and own text or voice.

If player says they see the right pass but hesitate:
Echo: "Did you hesitate because you weren't sure the pass would stay open, because you were worried about losing possession, or because your body position made the pass difficult? Those lead to different adjustments: the first may be about judging the window, the second about confidence or risk, and the third about preparing to execute."
Then offer a concise explanation supported by their answer. Nothing is certain from a single report. If scanning emerges as useful, explore mechanical and information-related components with a focused map. Don't automatically prescribe more head turns.

### Example 2: Coach says play forward more

Echo: "Do you think your coach wants you to spot forward passes earlier, carry the ball into space, or accept more passing risk? Those require different adjustments. If you haven't been seeing forward options, we'd explore how you prepare to receive. If you see them but they're closed by the time you act, timing or the situation may be more relevant. If you were specifically asked to play safer, we'd need to consider that instruction too." Ask only when the answer changes the next step; a simpler response is sometimes better.

### Example 3: Ego and honesty

A player believes they should dominate the game but reports having little influence. Echo can invite them to distinguish their role, expectations, contribution and actual situations, without assuming arrogance or pressuring self-disclosure. Discuss expectations as relevant, not as a mandatory personality assessment. Let them volunteer difficult feelings privately if they choose. No forced confession.

## Scenario engine design

John explicitly wants examples at real tactical depth, including a new scenario on demand. A scenario should not be a vague "create space". Define context, roles, initial state, ball position, defender shape, intended action, alternative outcomes and the decision trigger. Distinguish hypothetical explanation from footage of an actual player's game. This is a proposed structured visual capability, not implemented simulation.

### Counterattack example: opening the central channel

- Starting state: attacking ball carrier moving toward two narrow centre-backs. Striker runs between them. A direct central pass is currently difficult because the defenders compress that lane, and the striker may be offside if the release is delayed too long.
- Threat: a supporting wide runner arrives on the flank. The ball carrier has the option of delaying briefly if there is enough time/space. No requirement that a particular defender must follow.
- Branch A: near defender steps outward in response to the credible wide threat. A central passing lane may open, so the carrier can play the striker if timing, offside position and cover allow it.
- Branch B: defenders remain narrow. The wide route may become more accessible, or another pass/retention may be the better choice.
- Branch C: recovery pressure reaches the ball carrier before either option develops. A quicker release or different decision may be required.

Concept connections: spatial compression, attraction/displacement, stretching/separation, access restriction, temporal opportunity windows, synchronisation, attacking transition, off-ball movement, team/opposition dynamics. A run can influence the opponent without receiving the ball. A player's impact is not exclusively counted by touches. This is an illustrative tactic whose viability depends on the actual situation.

Proposed visual data contract (not codebase-specific):
```json
{
  "scenario_id": "draft-example",
  "kind": "hypothetical",
  "concept_ids": [],
  "orientation": "attack_toward_opposition_goal",
  "frames": [
    {
      "label": "Narrow central lane",
      "players": [],
      "ball": {"holder": "ball_carrier"},
      "arrows": [],
      "zones": [],
      "caption": "Striker's route is threatened by compact centre-backs."
    },
    {
      "label": "Wide threat and conditional opening",
      "players": [],
      "ball": {"holder": "ball_carrier"},
      "arrows": [],
      "zones": [],
      "caption": "If one defender moves wide, reassess central and wide options."
    }
  ],
  "alternatives": [],
  "assumptions": [],
  "player_prompt": "When would you release the pass rather than wait?"
}
```
Populate coordinates consistently (e.g. normalised 0–100), with stable player IDs, team roles, arrows, labelled zones and matching captions. The sample intentionally has no actual positions; a renderer-ready draft must fill them and test them. A reusable diagram renderer can draw player/ball/zone/arrows from validated structured model outputs. Prefer one meaningful illustration when helpful; no need for every response or expensive image generation. Do not annotate fabricated video.

## Mastery

A player can browse any knowledge node, choose interests/ambitions or mark self-perceived strengths and ask Echo to break the concept down. Give relevant subcomponents, explain how they work together and provide specific contexts or optional practical applications. Do not infer mastery from reading a lesson or checking a box. Mastery is a learning path, not a rating algorithm.

Example: player wants to master scanning. Show existing subcomponents with explanations of timing, frequency, directions, what information to seek and update, contextual pressure. Allow them to explore one component or ask how it connects with receiving and positioning. Record user-selected focus and relevant self-reported experience without assigning percentage competency. If they want to improve strengths, offer more advanced scenario variation, not a remedial framing.

## Actions & memory

The detailed practical action plan and stakeholder brief are copied in reference/. Use them as design requirements for an implementation handoff, not claims of existing code. Prefer a feasible cue, practice, observation or experiment with an observable signal and rationale, review after a suitable session, allow reject/modify/skip. Track no opportunity separately from tried and unhelpful. Do not assume a new improvement was caused by the last action. Existing stored Focus Blocks may be reused after a code audit. A proposed one-active-priority default is reviewable, not a permanent constraint.

Personal evidence records should separate the original player report (with transcription correction), extracted event, interpretation, supporting/contradicting references, confidence expressed qualitatively, source and time. An isolated account can suggest inquiry; recurring accounts across separate sessions can support an emerging pattern; conflicting evidence can revise it. No independent verification at MVP. Make user corrections and deletion propagate to dependent insights; don't give private reflections to other players or coaches without explicit permission.
