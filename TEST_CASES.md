# HireBridge Pipeline - Test Cases & Validation

## Overview
This file documents the test cases to validate the HireBridge pipeline fixes for Round 1 Scoring, Correct Filtering, Final Feedback, and UI Polish.

---

## Test Case 1: Low Candidates vs High Positions
**Scenario**: Candidates = 2, Positions = 10

### Expected Behavior
- ✅ Both candidates should progress till FINAL ROUND
- ✅ NO rejection at any intermediate round
- ✅ Both candidates in final round receive "Selected" stage (assuming final round processing)
- ✅ Feedback available for remaining candidates only

### Steps
1. Create a job with 10 positions
2. Add 2 candidates and make them apply
3. Score Round 1 for both candidates
4. Click "Process" → Both should move to Round 2 (NOT rejected)
5. Score Round 2 for both
6. Click "Process" → Both should move to FINAL ROUND
7. Verify both are in final round column
8. Score final round
9. Click "Process" → Both should move to "Selected" stage
10. Verify no rejections happened

### Validation Points
- [ ] Candidate count at each stage matches expected
- [ ] No candidates rejected at intermediate rounds
- [ ] Both reach final round
- [ ] Both selected (no rejections in final round)

---

## Test Case 2: High Candidates vs Low Positions
**Scenario**: Candidates = 50, Positions = 10

### Expected Behavior
- ✅ Gradual filtering across rounds
- ✅ Final selected count ≈ 10
- ✅ Remaining candidates in final round get feedback option

### Calculation Example (Assume 3 rounds)
**Round 1→2**:
- remainingRounds = 3 - 0 = 3
- target = ceil(50 * (3 / (3+1))) = ceil(50 * 0.75) = ceil(37.5) = 38
- Move 38 to Round 2, Reject 12

**Round 2→Final**:
- remainingRounds = 3 - 1 = 2
- target = ceil(38 * (2 / (2+1))) = ceil(38 * 2/3) = ceil(25.33) = 26
- Move 26 to Final, Reject 12

**Final Round** (tie rule applies):
- Select top 10 (based on positions)
- Apply tie rule if score matches at boundary
- Remaining 16 stay in final round for feedback

### Steps
1. Create job with 10 positions and 3 rounds
2. Add 50 candidates and make them apply
3. For each round:
   - Score all candidates
   - Process round
   - Verify count decreases gradually
4. Verify final selected ≈ 10
5. Verify remaining candidates show feedback form

### Validation Points
- [ ] Round 1→2: ~38 promoted (not strict due to tie rule)
- [ ] Round 2→Final: ~26 promoted (not strict due to tie rule)
- [ ] Final: 10 selected
- [ ] Feedback form shows for remaining ~16 candidates
- [ ] Rejected column shows ~24 candidates

---

## Test Case 3: First Round Score Input
**Scenario**: Verify Round 1 has score input

### Expected Behavior
- ✅ "Applied" stage shows NO score input
- ✅ "Round 1" (first active round) shows score input for all candidates
- ✅ Score input accepts values 0 to maxScore
- ✅ Score auto-saves on blur or "Save" button click

### Steps
1. Create job with 2 rounds
2. Add 5 candidates
3. Navigate to Pipeline view
4. Verify "Applied" column has NO score input
5. Verify candidates move from "Applied" to "Round 1" (via Process button)
6. Verify "Round 1" column shows score input for all candidates
7. Enter score, verify Save button works
8. Verify score saves to database
9. Refresh page, verify score persists

### Validation Points
- [ ] Applied stage has NO score input
- [ ] Round 1 has score input visible
- [ ] Score input accepts numeric values
- [ ] Score persists after save
- [ ] Max score validation works
- [ ] Process button disabled until all scored

---

## Test Case 4: Final Round & Feedback
**Scenario**: Last round processing and feedback

### Expected Behavior
- ✅ When final round "Process" clicked → top selected removed to "Selected" stage
- ✅ Remaining candidates stay in final round
- ✅ Feedback textarea available for remaining candidates
- ✅ "Send Feedback" button saves feedback and completes pipeline
- ✅ Job status changes to "completed"
- ✅ Pipeline frozen (no further changes allowed)

### Steps
1. Reach final round with 10 selected, 20 remaining
2. Score all 30 candidates in final round
3. Click "Process" button
4. Verify:
   - 10 candidates moved to "Selected" column
   - 20 candidates stay in final round
   - Rejected column unchanged
5. Verify feedback textarea appears for the 20 remaining
6. Enter feedback for some candidates
7. Click "Send Feedback" button
8. Verify:
   - Feedback saved
   - Job status = "completed"
   - Pipeline frozen (no more processing)
9. Verify "Send Feedback" button removed/disabled

### Validation Points
- [ ] Top selected candidates move to "Selected" stage
- [ ] Remaining candidates stay in final round
- [ ] Feedback form shows for remaining only
- [ ] Feedback saves correctly
- [ ] Job marked as completed
- [ ] Pipeline view shows "Pipeline Completed" message
- [ ] Selected candidates displayed in completion view

---

## Test Case 5: Tie Rule
**Scenario**: Multiple candidates with same score at cutoff

### Expected Behavior
- ✅ If last selected candidate has score = next candidate → include all with that score
- ✅ No arbitrary rejection at boundary

### Steps
1. Create Round 1→2 scenario with:
   - Candidate A: score 85 (selected)
   - Candidate B: score 85 (should also be selected - TIE)
   - Candidate C: score 84 (should be rejected)
2. Verify all with score 85 promoted
3. Verify candidate C rejected

### Validation Points
- [ ] Tie rule correctly identifies equal scores
- [ ] All equal scores promoted together
- [ ] No arbitrary splits at boundary

---

## Test Case 6: UI Polish & Dark Mode
**Scenario**: Verify enterprise-level UI

### Expected Behavior
- ✅ Header with HireBridge logo and dark mode toggle
- ✅ Footer with copyright and links
- ✅ Clean white background (light mode default)
- ✅ Dark mode toggle switches theme
- ✅ Subtle shadows and rounded cards
- ✅ Proper spacing and visual hierarchy
- ✅ Smooth transitions and hover effects

### Steps
1. Open Pipeline view
2. Verify header shows:
   - Title and subtitle
   - Dark mode toggle button
   - User profile icon
3. Verify footer shows:
   - HireBridge logo/name
   - © Copyright
   - Privacy, Terms, Support links
4. Verify light mode (default):
   - White/light background
   - Clean typography
   - Subtle shadows on cards
5. Click dark mode toggle
6. Verify dark theme applied:
   - Dark background
   - Light text
   - Adjusted shadows/contrast
7. Verify smooth transitions on all interactive elements
8. Verify rounded cards and proper padding

### Validation Points
- [ ] Header present with logo
- [ ] Dark mode toggle functional
- [ ] Footer visible with links
- [ ] Light mode default
- [ ] Dark mode toggles correctly
- [ ] Cards have subtle shadows
- [ ] Proper spacing throughout
- [ ] Transitions smooth on hover

---

## Backend API Changes

### POST /api/applications/process-round
**Old Signature**:
```json
{
  "jobId": "string",
  "currentStage": "string",
  "nextStage": "string",
  "limit": 10,
  "isFinalRound": false
}
```

**New Signature**:
```json
{
  "jobId": "string",
  "currentStage": "string",
  "nextStage": "string",
  "isFinalRound": false,
  "totalRounds": 3,
  "currentRoundIndex": 0
}
```

### Logic Changes
1. **Candidates ≤ Positions**: ALL move to next stage (NO rejection)
2. **Candidates > Positions & Not Final**:
   - target = ceil(candidates * (remainingRounds / (remainingRounds + 1)))
   - Select top target, apply tie rule
   - Remaining: REJECT (non-final) or STAY (final)
3. **Final Round**:
   - Select top positions (not all)
   - Apply tie rule
   - Remaining STAY in current stage
4. **Tie Rule**: Include ALL candidates with score >= cutoff score

---

## Summary Checklist

- [ ] Test Case 1 passes (2/10)
- [ ] Test Case 2 passes (50/10)
- [ ] Test Case 3 passes (First round scoring)
- [ ] Test Case 4 passes (Final round feedback)
- [ ] Test Case 5 passes (Tie rule)
- [ ] Test Case 6 passes (UI Polish)
- [ ] No ATS breakage
- [ ] All edge cases handled
- [ ] Feedback system complete
- [ ] Dark mode working
- [ ] Performance acceptable

---

## Notes
- Manual testing required (no automated tests provided in this sprint)
- Database should be reset between test cases for clean state
- All candidates should have ATS scores calculated correctly
- Feedback optional, but UI should handle both empty and filled feedback
