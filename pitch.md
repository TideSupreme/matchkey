# MatchKey — The Pitch

Hello, Sharks!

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