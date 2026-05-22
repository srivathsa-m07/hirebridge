# HireBridge Pipeline - Quick Reference Guide

## Quick Start for Testing

### Setup Test Data
1. Create a test job with 3 rounds:
   - Round 1: max 100 points
   - Round 2: max 100 points
   - Final Round: max 100 points
2. Positions: 10
3. Create/apply candidates as needed

---

## Test Scenarios (Quick)

### Scenario A: Low Candidates (2/10)
```
Create:
- Job with 10 positions
- 2 candidates apply
Score: any values (e.g., 70, 80)
Process: ALL should go to next round (never rejected)
Final: BOTH in Selected stage
```

### Scenario B: High Candidates (50/10)
```
Create:
- Job with 10 positions
- 50 candidates apply
Watch progression:
- Round 1→2: ~38-40 pass (gradual filtering)
- Round 2→Final: ~26-28 pass
- Final→Selected: exactly 10 (or more if tie rule)
- Remaining: ~16 stay for feedback
```

### Scenario C: Round 1 Scoring
```
Expected:
- Applied column: NO score input
- Round 1 column: score input visible
- Enter scores, click Save
- "Process" button shows when all scored
```

### Scenario D: Final Feedback
```
After final round process:
- Selected column: 10 candidates
- Final Round column: remaining candidates
- Feedback textarea: appears for remaining only
- Click "Send Feedback": saves & completes pipeline
```

---

## Key Visual Changes

### Before vs After

| Element | Before | After |
|---------|--------|-------|
| Column header | Plain text | Gradient bg, colored dots |
| Cards | Flat | Shadows, hover effects |
| Buttons | Basic | Rounded, colored |
| Footer | Missing | Present with links |
| Dark mode | Partial | Full support |
| Score input | No border | Bordered, focus state |

---

## Debugging Checklist

### Candidates not filtering correctly?
- [ ] Check `positions` in job
- [ ] Verify candidate count > positions
- [ ] Inspect browser Console for API errors
- [ ] Check database: Application.stage field

### Feedback not showing?
- [ ] Are candidates in final round?
- [ ] Click "Process" button first?
- [ ] Are any candidates in "Selected" stage?
- [ ] Check `finalRoundProcessed` flag

### Score not saving?
- [ ] Max value validation: check input max attribute
- [ ] Click Save button? (onBlur also works)
- [ ] Invalid number? Try integer only
- [ ] Network error? Check Console

### Dark mode not working?
- [ ] Click toggle button in navbar?
- [ ] Check localStorage for 'theme' key
- [ ] Refresh page
- [ ] Clear browser cache

---

## Database Queries (for debugging)

### Check candidate stages
```javascript
db.applications.find(
  { jobId: ObjectId("...") },
  { _id: 1, stage: 1, totalScore: 1 }
)
.sort({ totalScore: -1 })
```

### Check round scores
```javascript
db.applications.findOne(
  { jobId: ObjectId("...") },
  { roundScores: 1, totalScore: 1, atsScore: 1 }
)
```

### Reset pipeline for re-testing
```javascript
db.applications.updateMany(
  { jobId: ObjectId("...") },
  { $set: { stage: 'Applied', roundScores: [] } }
)
```

---

## Expected Results by Test Case

### Test 1: 2 Candidates, 10 Positions ✓
```
Round 1→2: 2 → 2 (both pass)
Round 2→Final: 2 → 2 (both pass)
Final→Selected: 2 → 2 (both selected)
Rejected: 0
```

### Test 2: 50 Candidates, 10 Positions ✓
```
Round 1→2: 50 → 38-40 (gradual)
Round 2→Final: 38-40 → 26-28 (gradual)
Final→Selected: 26-28 → 10 (exactly 10)
Rejected: ~24
Remaining in Final: ~16 (feedback)
```

### Test 3: Score Input ✓
```
Applied: NO input
Round 1: with input
Round 2: with input
Final: with input + feedback
```

### Test 4: Feedback ✓
```
Before final process: NO feedback fields
After final process: feedback for remaining only
Click Send: saves & completes
```

---

## Common Commands

### Clear all candidates for a job
```bash
curl -X DELETE http://localhost:5000/api/applications?jobId=... \
  -H "Authorization: Bearer TOKEN"
```

### Reload candidates
```bash
# In browser console
location.reload()
```

### Test dark mode
```bash
# Browser console
localStorage.setItem('theme', 'dark')
location.reload()
```

---

## Performance Expectations

| Action | Expected Time |
|--------|---|
| Load pipeline | < 100ms |
| Score save | < 50ms |
| Process round | < 200ms (50 candidates) |
| Dark mode toggle | Instant |
| Feedback save | < 50ms |

---

## Browser Support
- Chrome/Edge: Full support
- Firefox: Full support (dark mode may vary)
- Safari: Full support
- Mobile: Responsive, but better on desktop for pipeline view

---

## Notes
- Test on clean database (optional: reset after each test case)
- Use browser DevTools Network tab to inspect API calls
- Check Console for validation errors
- Performance: Pipeline with 50+ candidates may scroll horizontally
