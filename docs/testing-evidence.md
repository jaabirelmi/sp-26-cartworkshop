# Testing Evidence — SP-26 Cart Workshop

## Test Commands Run

### Backend
- Command: `dotnet test`
- Result: ✅ Passed — [X] unit tests + 1 integration test

### Frontend  
- Command: `npm test -- --run`
- Result: ✅ Passed — [X] tests

### E2E
- Command: `npx playwright test`
- Result: ✅ Passed / ❌ Blocked by: [describe issue]

---

## Prompt I Used With Testing Agent
"Create at least 3 unit tests for real code that already exists.
Create 1 integration test. Do not weaken assertions to make tests pass."

---

## One Thing Copilot Got Wrong
[Example: Copilot tried to rename a class that didn't exist. I caught it 
because I read the diff carefully before accepting.]

---

## Wednesday QA Self-Check
- Functionality: ✅ Cart flow works end to end
- Security: ✅ JWT auth checked, no raw SQL, no dangerouslySetInnerHTML
- Code Quality: ✅ Tests use strict assertions, no weakened checks

---

## Week 13 Final Checklist
- ✅ UserId comes from JWT, not route/body
- ✅ JWT key is in User Secrets, not appsettings.json
- ✅ No raw SQL string concatenation (using LINQ)
- ✅ No unsafe dangerouslySetInnerHTML
- ✅ CORS configured for localhost:5173
- ⬜ README includes test credentials and run instructions