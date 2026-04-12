# AI Usage Log

## Course: ACCTMIS 4630
## Student: [Your Name]

---

### Entry 1 — April 11, 2026
**Tool used:** GitHub Copilot Chat (Agent Mode)
**Task:** SP-26 Shopping Cart Workshop — Parts 1-6
**How AI was used:** 
- Created TESTING-AGENT.md and SECURITY-AGENT.md using /create-agent
- Used Copilot to audit JWT auth setup and CORS configuration
- Generated backend unit tests (xUnit) and integration tests
- Generated frontend tests (Vitest + React Testing Library)
- Used Playwright MCP to run E2E cart flow test

**One thing Copilot got wrong:** 
[Example: It created a Testing Agent instead of Security Agent when I asked for /create-agent for Part 2. I caught it and renamed the file manually.]

**What I reviewed/changed:** 
- Read all diffs before accepting changes
- Verified login still worked after auth fixes
- Rejected any attempt to weaken assertions