# PitchPocket product vision & guardrails

## Why it exists

John rekindled his passion for football, played outside a structured club and treated every game as training. After playing he replayed decisions, mistakes, good moments and especially his lack of impact and comparisons with others. He wanted to figure out what held him back, but could not reliably turn his analysis into practical understanding. PitchPocket exists for that moment.

**Promise: Figure Out My Game.** Echo helps a player discover what may be affecting their performance, understand the mechanisms of football, and apply what they learn. The app is not primarily an AI journal, a match rating calculator, a coach-replacement or a generic chatbot. The core differentiation hypothesis is a personalised investigation and accumulated football intelligence grounded in a purpose-built, interconnected map of football. This remains to be tested against general AI with memory and good prompts.

Primary audience: ambitious grassroots/Sunday league players. Also account for informal games, solo work and training; do not assume a league fixture, coach or footage is present. Launch inputs are player voice/text and self-assessment. More data such as video, coach observations, tracking, wearables, health/recovery or nutrition may improve future work if consented and validated, not a prerequisite. The data must remain player-controlled.

## Three distinct systems

1. **Football knowledge pyramid:** general, reviewable knowledge of football. Every user can explore it, even on day one.
2. **Personal player map:** evidence-linked player experiences, possible patterns, strengths, ambitions, learning history, action outcomes, and player-confirmed knowledge. New user has no fabricated traits, performance ratings or weaknesses.
3. **Echo:** uses football knowledge and personal evidence together to investigate, explain and guide. It selects what matters in the moment rather than turning the entire taxonomy into onboarding or questionnaires.

A single canonical concept can be reflected in different personal insights, Mastery pathways or contextual maps. A general concept is not evidence that the player has a problem with it. Keep user memory separate from shared knowledge; corrections can update interpretations without destroying historical evidence.

## Player experience

- Start from an authentic concern, scenario, curiosity or ambition; text or voice with minimal friction.
- Echo understands what is being described, identifies possible explanations, and asks targeted questions only when useful. Offer tappable choices (multiple, none, other) where appropriate alongside free text/voice; explain why the question matters when it adds value. Allow skip.
- A player can see a relevant process map or technical illustration inline during the conversation, expand it if desired, and return without losing context. A diagram must explain something the prose alone does not.
- Echo states what it thinks and why, distinguishing player reports, alternative explanations and uncertain inferences. Avoid canned diagnosis or mandatory journaling. Player can correct/reject interpretations.
- Optional practical development actions: actionable next cue/observation/experiment/practice; the player can accept, edit, decline and review next suitable session. Follow up naturally; never force an action.
- Mastery: players can mark what they want to master, what they enjoy, and what they believe they do well, then discover deeper factors, knowledge and learning routes. Strength development matters as much as problem-solving.

## Mind Map experience

- Opens at Master Player Map; drill into the individual maps and progressively deeper child concepts. Preserve the hierarchical tree for mobile navigation; no fixed maximum depth.
- Primary **List** view: clear nodes, brief practical explanations, open child page, optional Echo exploration. This is the preferred baseline. No compulsory graph, duplicated decorative header or hourglass layout.
- Optional **Map** view: Obsidian-inspired, local interactive node-and-link representation with focus, pan/zoom if useful and transitions to child nodes. Show relevant connections, not the whole network squeezed onto mobile. Both views reference the same canonical objects and personal evidence.
- Preserve interconnectedness via meaningful Connected Concepts, inline jumps to related nodes and back/breadcrumbs. A concept has one canonical home even if reached by another path. A player should not need to open five near-identical copies.
- General knowledge and personally evidenced insight must be visually distinguishable. For new users, general knowledge available; personal map empty or neutral with clear invitation, no seeded findings masquerading as data.
- From a node, ask Echo to explore it: quick choices plus input field; adapt to player's question. Preserve conversation and navigation context. Exact implementation remains for Claude Code to audit and design.

## Agreed design vs implementation

This handover concerns design and knowledge. Previously reported implemented features: Echo multi-turn voice/text, crisis handling, conversation summaries/signals, persistent fact-sheet, Echo-originated Mind Map node offers, Focus Block drafting; Central, My Pro, Mind Map tabs; fixture, account and flow-related screens. Reported technical stack: React Native / Expo Router. These claims are historical reports, not a current code audit. Flow Guide merges pre-match reset/flow recipe at design level. Mastery, knowledge graph, adaptive visuals and new intelligence are design goals, not verified shipped features. Claude Code handles product code and should inspect existing feature implementations first.

## Non-goals and product discipline

Do not prescribe journaling frequency as a value proposition, invent a composite ability score, auto-classify all causes, overwhelm with a dashboard or perform intrusive psychological interrogation. Ego and mentality are genuine football dimensions but honesty is voluntary; do not pressure the player to reveal private thoughts. Avoid AI medical diagnosis or treating self-report as verified history. Health or high-risk content requires appropriate reliable sources and safe limits; use qualified professionals for clinical matters. No unsupported claims about training effects. Distinguish a knowledge hypothesis and test from a scientifically established finding. Prioritise user value and usefulness over feature count.
