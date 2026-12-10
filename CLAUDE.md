@AGENTS.md

# StudyScout: project rules

- Every page must have a footer that says "Made for MIS325, Washington State University".
- Every page must support both light and dark themes. Use the theme colors in `app/globals.css` (`bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `border-line`, `text-accent-text`). Never hard-code grays or whites.
- PLAN.md is the spec and the progress tracker. At the start of every chat, read PLAN.md (start with section 0, Current status) and continue with the next unchecked loop in section 10.
- Save every revision Megha asks for to PLAN.md: update the affected section and add a row to section 12, the revision log.
- Build one feature (loop) per chat. After a loop is built, show the result and wait for Megha's approval. Then update PLAN.md sections 0 and 10, commit, push, and start a new chat for the next loop.
- Never commit `.env.local` or any keys.
- This project is separate from bill-splitter. Don't reuse or change anything there.
