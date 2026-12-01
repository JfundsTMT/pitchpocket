# Screen 04 — Player Archetype

**Reference image:** `04_Player_Archetype.png`

## Claude Code task

Implement this exact PitchPocket screen in the existing Expo Router / React Native project. Read `00_GLOBAL_INSTRUCTIONS.md` first.

## Screen-specific visual and interaction specification

Build the player archetype choice screen: The Creator, The Finisher, The Controller, The All-Rounder with short descriptions, icon badges and selectable cards. Treat selection as self-perception, not verified ability.

Use the PNG as the visual layout source. Recreate it using responsive React Native views, text, pressables, icons and other components. Wire each visible control to an existing relevant route or function; if no corresponding behaviour exists, leave a clear TODO and avoid pretending it works. Preserve established app behaviour and existing player data contracts. Ensure the first-time user sees empty states, not invented data.

## Acceptance criteria

- Visual hierarchy, spacing, colours, typography and placement closely match the attached reference.
- Safe-area and keyboard behaviour are correct on iOS and Android.
- Buttons, tabs, back navigation and text entry have real behaviour where supported.
- Existing Echo logic and backend integrations remain intact.
- TypeScript and available lint checks pass.
- Explain any asset or design discrepancy, rather than silently substituting a new design.
