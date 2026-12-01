# Screen 14 — Flow Guide

**Reference image:** `14_Flow_Guide.png`

## Claude Code task

Implement this exact PitchPocket screen in the existing Expo Router / React Native project. Read `00_GLOBAL_INSTRUCTIONS.md` first.

## Screen-specific visual and interaction specification

Build the merged Flow Guide screen, combining mental preparation, breathing, attention, visualisation and personal reminders into one guided routine. Do not recreate separate Pre-Match Reset and Flow Recipe screens.

Use the PNG as the visual layout source. Recreate it using responsive React Native views, text, pressables, icons and other components. Wire each visible control to an existing relevant route or function; if no corresponding behaviour exists, leave a clear TODO and avoid pretending it works. Preserve established app behaviour and existing player data contracts. Ensure the first-time user sees empty states, not invented data.

## Acceptance criteria

- Visual hierarchy, spacing, colours, typography and placement closely match the attached reference.
- Safe-area and keyboard behaviour are correct on iOS and Android.
- Buttons, tabs, back navigation and text entry have real behaviour where supported.
- Existing Echo logic and backend integrations remain intact.
- TypeScript and available lint checks pass.
- Explain any asset or design discrepancy, rather than silently substituting a new design.
