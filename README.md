# MatchKey

> a transplant matching platform where every allocation comes with cryptographic proof anyone can verify independently

## Why use it

# MatchKey — The Pitch

Every year, 4,000 Americans die waiting for a kidney — not from a shortage, but because the matching system runs on a single, unaccountable authority: the transplant center's selection committee. A dozen people in a room who decide who lives and who dies, with no audit trail anyone outside the hospital can verify.

These committees aren't evil. But they're human. A wealthy donor jumps the list. A committee member's relative gets prioritized. A viable match is declined because the surgeon on call doesn't feel like doing a complex case. None of this is illegal — it's just invisible. The deliberations are confidential, the criteria subjective, the decisions final. There is no cryptographic proof that the recipient chosen was truly the most medically urgent match under the rules everyone agreed to. The system runs entirely on trust in people with zero structural accountability.

We built MatchKey: a transplant matching platform where every allocation comes with cryptographic proof anyone can verify independently. A surgeon submits a donor. A patient registers their encrypted medical profile. The matching engine computes the best recipient under published policy, seals the result, and signs it — with no human holding a god-mode key. No committee can override it. No administrator can reorder the list. The match is provably correct, or it didn't happen.

Why does this take TideCloak? Because dissolving the committee requires three things only Tide gives us.

First: doEncrypt and doDecrypt. Every patient's medical profile — HLA type, blood work, urgency scores — is encrypted under their own identity. The server physically cannot read it. No one can leak or sell patient data because the plaintext never touches a server. "We literally can't see your data" — that's the whole pitch.

Second: IAMService.doEncrypt under policy. The allocation rules are encoded as a Tide policy. A match is only valid if signed by an M-of-N quorum — say, 2 of 3: the transplant surgeon, independent ethics node, and HLA lab. No single person holds a key that can forge a match. The authority is the policy, and the policy is code.

Third: DPoP-bound tokens. Every session is bound to a device key. A stolen token is inert. In a system where life-and-death decisions happen through a web interface, token theft cannot be game-over.

What we built: donor submission, encrypted patient registration, a matching engine that computes allocations under policy, validators who cryptographically attest, and a verification page where anyone — patient, family, regulator, media — can independently verify any match. Five feature pages, all wired to Tide primitives end-to-end.

Why now? Public trust in organ allocation is collapsing. Every year another scandal surfaces. The primitives that make ownerless, provable matching possible didn't exist five years ago. TideCloak makes it possible today.

MatchKey is for the 100,000 people on the kidney waitlist, their families, the living donors who want to know their gift went to the right person, and regulators who need to prove the system is fair without trusting a single human. Who lives and who dies should be decided by transparent, auditable rules — not by a dozen people in a room.

## What it is

A [Next.js](https://nextjs.org) app secured with [TideCloak](https://tidecloak.com) — decentralized identity where keys are split across a network, so **no single server (not even this app) ever holds a usable copy**. Login, sessions, and the app's sensitive data are protected by that model.

## Prerequisites

- **Node.js 20+**
- **Docker** (to run TideCloak locally)
- **`jq`** and **`curl`** (used by the init script)

## Run it locally

**1. Start TideCloak** (the public dev image — has a pre-configured entrypoint, do *not* append `start-dev`):

```bash
docker run -d --name tidecloak -p 8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=password \
  tideorg/tidecloak-dev:latest

# wait until it answers:
until curl -sf http://localhost:8080 >/dev/null; do sleep 3; done
```

**2. Install and initialise** (the init script wires up TideCloak — see below):

```bash
cd app
npm install
npm run init
```

**3. Start the app:**

```bash
npm run dev
```

Open **http://localhost:3000**.

## Initialising TideCloak (what `npm run init` does)

`npm run init` runs [`init/tcinit.sh`](app/init/tcinit.sh) against your local TideCloak and:

- creates the **`nextjs-test`** realm and the **`myclient`** client,
- enables the **Tide IdP** and **IGA** (identity governance),
- creates an **`admin`** user and prints an account-link invite,
- writes the adapter config to **`tidecloak.json`**, which the app reads.

TideCloak admin console: **http://localhost:8080** (`admin` / `password`).

## Using it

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

---

Built on [TideCloak](https://tidecloak.com). The product story is in **[pitch.md](pitch.md)**.
