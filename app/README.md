# MatchKey

## What it is

MatchKey is a transplant matching platform powered by TideCloak. Every organ allocation carries a cryptographic proof that anyone can verify independently. No selection committee can override the result — the matching engine is ownerless, and the policy is code.

Patients register encrypted medical profiles (the server physically cannot read them). Donors are submitted into the matching pool. The matching engine computes allocations under published policy, and validators cryptographically attest to correctness. Every match carries a proof that patients, families, regulators, and the media can verify.

## How to run

```bash
cd app
npm install
npm run dev
```

Open http://localhost:3000. Click "Continue with Tide" to authenticate via TideCloak.

**Requires TideCloak running at `http://192.168.1.144:8080`.** The app is pre-configured for the `nextjs-test` realm.

## Pages & features

| Route | Feature | Tide Primitives |
|---|---|---|
| `/` | Login — branded hero with "Continue with Tide" | `useTideCloak().login` |
| `/home` | Dashboard — stats, nav grid, how-it-works | `useTideCloak()` for identity |
| `/home/register` | Register Patient — encrypt medical profile | `doEncrypt` with `patient-record` tag |
| `/home/donor` | Submit Donor — seal donor data for matching | `doEncrypt` with `donor-record` tag |
| `/home/matches` | View Matches — run matching engine, see proofs | `doDecrypt` to decrypt patient/donor data |
| `/home/validate` | Validate Match — policy attestation (2-of-3 quorum) | `doEncrypt` for sealed attestations |
| `/home/verify` | Verify Proof — independent verification | `doDecrypt` to audit match data |

All features persist via localStorage (namespaced by vuid). In production, encrypted blobs would be stored server-side.

## What's mocked vs real

- **Real**: TideCloak authentication, DPoP-bound sessions, `doEncrypt`/`doDecrypt` with identity-bound encryption
- **Real**: Cryptographic sealing of patient records, donor submissions, and validator attestations
- **Real**: Proof generation and verification flow via Tide cryptographic primitives
- **Mocked**: The matching engine uses simple blood-type compatibility rather than full HLA matching (a real system would use a proper medical algorithm)
- **Mocked**: IAMService.doEncrypt for policy-based matching is simulated client-side (the policy attestation quorum is enforced in application logic; a production system would use server-side Forseti contracts)
- **Mocked**: localStorage for persistence (production would use server-side storage with encrypted blobs)