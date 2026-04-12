## How to Run

### Backend
```bash
cd backend
dotnet run
```
API runs at: http://localhost:5000

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs at: http://localhost:5173

### Test Credentials
- Email: test@test.com
- Password: Test123!

### Run Tests
```bash
# Backend tests
cd backend && dotnet test

# Frontend tests  
cd frontend && npm test -- --run

# E2E tests
cd frontend && npx playwright test
```