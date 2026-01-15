# AI Usage Disclosure

This project was developed using modern AI-assisted tools as an accelerator, not as an autonomous code generator. AI was used selectively to reduce boilerplate, explore alternatives, and validate design decisions. All critical logic and workflow behavior were reviewed and verified manually.

---

## Tools Used

- ChatGPT (design discussion, code scaffolding, reasoning validation)
- Cursor IDE (AI-assisted code generation and refactoring)

---

## Prompt Summary (5–10 key prompts)

1. “Propose a minimal Next.js App Router folder structure for a workflow-heavy healthcare UI.”
2. “Define shallow, readable TypeScript models for a prior authorization review workflow.”
3. “Generate synthetic healthcare-like data without using real PHI.”
4. “Implement mock Next.js API routes with random latency and failure simulation.”
5. “Design a virtualized case queue UI that handles 500–1000 rows efficiently.”
6. “Design a split-pane case review screen focused on evidence and auditability.”
7. “Create confidence-aware UX for AI-extracted fields with safe defaults.”
8. “Model an audit trail for editable fields and decision submissions.”
9. “Design role-based UI behavior without persistent storage.”
10. “Review the app for PHI exposure risks and frontend-only mitigations.”

---

## Where AI Helped

- **Speeding up scaffolding**
  - Initial project structure and repetitive component patterns.
- **Exploring alternatives**
  - Virtualization approaches and document viewer tradeoffs.
- **TypeScript assistance**
  - Writing simple interfaces and union types without over-engineering.
- **UX validation**
  - Sanity-checking confidence-aware evidence display and audit flows.
- **Documentation drafting**
  - Helping structure README and explain tradeoffs clearly.

---

## Where AI Misled or Required Correction

- **Over-engineering tendencies**
  - Initial suggestions included unnecessary abstractions and deeper typing than needed.
- **Overuse of TypeScript strictness**
  - Some generated types were simplified or removed to reduce friction and improve readability.
- **UI complexity**
  - Certain suggested UI components were trimmed to keep the solution finishable within time constraints.

All such cases were manually simplified.

---

## What Was Verified Manually

- Workflow correctness (case → review → decision → audit)
- Role-based access behavior
- Confidence thresholds and safe defaults
- PHI exposure controls (no storage, no URL params)
- Performance under large lists
- Error and degraded-backend behavior
- Code readability and maintainability

---

## Final Note

AI was treated as a **pair programmer**, not a source of truth.  
All critical decisions, tradeoffs, and final implementations reflect deliberate human judgment and review.
