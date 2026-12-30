// RETIRED, 2026-12-30. Round 111's rule ("the founder is 'Peter' everywhere
// CaseWhy publishes or sends, never the last name") is reversed: Peter,
// first "first-name only, correct the brief" (said about casewhyhub's own
// copy), then, after seeing that applied: "revert to Peter Takla
// everywhere." Applied here too, on his direct instruction ("apply the
// same reversal in the main app's repo") — content/updates/
// a-note-from-the-founder.md now signs with the full name.
//
// Script kept as a no-op (rather than deleted) in case `npm run
// check:founder-name` is still wired into CI or a local habit; it always
// passes now. Same reversal applied to casewhyhub's own equivalent guard
// (verify.mjs / .github/workflows/ci.yml on the mkt-hub-01/casewhyhub
// branches of this same repo).

console.log('Founder-name check retired 2026-12-30 -- full name is now deliberately published.');
process.exit(0);
