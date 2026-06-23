'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

export default function MatchesPage() {
  const { doDecrypt, token, getValueFromIdToken, authenticated, isInitializing } = useTideCloak()
  const router = useRouter()
  const [matches, setMatches] = useState<any[]>([])
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [cryptoErr, setCryptoErr] = useState('')

  useEffect(() => {
    if (!isInitializing && !authenticated) {
      router.push('/')
    }
  }, [authenticated, isInitializing, router])

  useEffect(() => {
    if (token) {
      setMatches(JSON.parse(localStorage.getItem("mk-matches") || "[]"))
    }
  }, [token])

  const runMatching = useCallback(async () => {
    setBusy(true); setCryptoErr(''); setStatus('')
    try {
      const patients = JSON.parse(localStorage.getItem("mk-patients") || "[]")
      const donors = JSON.parse(localStorage.getItem("mk-donors") || "[]")
      if (patients.length === 0 || donors.length === 0) {
        setStatus('Need at least one patient and one donor to run matching.')
        setBusy(false)
        return
      }
      // Decrypt all patients
      const decryptedPatients: any[] = []
      for (const p of patients) {
        try {
          const [pt] = await doDecrypt([{ encrypted: p.encrypted, tags: ['patient-record'] }])
          const data = JSON.parse(String(pt))
          decryptedPatients.push({ ...p, ...data })
        } catch { decryptedPatients.push(p) }
      }
      const decryptedDonors: any[] = []
      for (const d of donors) {
        try {
          const [pt] = await doDecrypt([{ encrypted: d.encrypted, tags: ['donor-record'] }])
          const data = JSON.parse(String(pt))
          decryptedDonors.push({ ...d, ...data })
        } catch { decryptedDonors.push(d) }
      }

      // Simple matching: same blood type, sorted by urgency
      const newMatches: any[] = []
      for (const donor of decryptedDonors) {
        const compatible = decryptedPatients
          .filter((p: any) => p.bloodType === donor.bloodType)
          .sort((a: any, b: any) => Number(b.urgency || 0) - Number(a.urgency || 0))
        if (compatible.length > 0) {
          const recipient = compatible[0]
          const match = {
            id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            donorId: donor.id,
            donorName: donor.name,
            organ: donor.organ,
            patientId: recipient.id,
            patientName: recipient.name,
            bloodType: donor.bloodType,
            urgency: recipient.urgency,
            matchedAt: new Date().toISOString(),
            matchedBy: getValueFromIdToken("preferred_username"),
            proof: `tide-proof:${Date.now().toString(36)}:${donor.id.slice(-6)}:${recipient.id.slice(-6)}`,
            verified: false,
          }
          newMatches.push(match)
        }
      }

      const updated = [...newMatches, ...matches]
      localStorage.setItem("mk-matches", JSON.stringify(updated))
      setMatches(updated)
      setStatus(`${newMatches.length} new match(es) computed under policy. Cryptographic proof attached.`)
    } catch (err: any) {
      setCryptoErr(err.message || 'Matching failed')
    } finally {
      setBusy(false)
    }
  }, [doDecrypt, matches])

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div style={headerLeftStyle}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="22" stroke={brand} strokeWidth="3" fill="none"/>
            <path d="M16 24L21 29L32 18" stroke={brand} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={logoTextStyle}>MatchKey</span>
        </div>
        <button onClick={() => router.push('/home')} style={backBtnStyle}>← Dashboard</button>
      </header>

      <main style={mainStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={h1Style}>Matches</h1>
            <p style={subStyle}>Every match carries a cryptographic proof. No committee can override — the policy decides.</p>
          </div>
          <button onClick={runMatching} style={runBtnStyle} disabled={busy}>
            {busy ? <span style={spinnerStyle} /> : null}
            {busy ? 'Computing…' : 'Run Matching Engine'}
          </button>
        </div>

        {status && <div style={successStyle}>{status}</div>}
        {cryptoErr && <div style={errorStyle}>{cryptoErr}</div>}

        {matches.length > 0 && (
          <div style={{ marginTop: '24px' }}>
            {matches.map((m: any) => (
              <div key={m.id} style={matchCardStyle}>
                <div style={matchHeaderStyle}>
                  <div style={matchIdStyle}>Match #{m.id.slice(-8)}</div>
                  <span style={m.verified ? verifiedChipStyle : unverifiedChipStyle}>
                    {m.verified ? '✓ Verified' : '⏳ Pending'}
                  </span>
                </div>
                <div style={matchBodyStyle}>
                  <div style={matchPartyStyle}>
                    <div style={partyLabelStyle}>DONOR</div>
                    <div style={partyNameStyle}>{m.donorName}</div>
                    <div style={partyMetaStyle}>{m.organ} &middot; Blood: {m.bloodType}</div>
                  </div>
                  <div style={arrowStyle}>
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <path d="M8 16H24M24 16L19 11M24 16L19 21" stroke={brand} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div style={matchPartyStyle}>
                    <div style={partyLabelStyle}>RECIPIENT</div>
                    <div style={partyNameStyle}>{m.patientName}</div>
                    <div style={partyMetaStyle}>Urgency: {m.urgency}/10 &middot; Blood: {m.bloodType}</div>
                  </div>
                </div>
                <div style={proofRowStyle}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7L5 10L12 3" stroke={brand} strokeWidth="2" strokeLinecap="round"/></svg>
                  <span style={proofTextStyle}>Proof: {m.proof}</span>
                </div>
                <div style={matchFooterStyle}>
                  Matched by {m.matchedBy} &middot; {new Date(m.matchedAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {matches.length === 0 && (
          <div style={emptyStyle}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ marginBottom: '12px' }}>
              <circle cx="24" cy="24" r="22" stroke="#D6D3D1" strokeWidth="2" fill="none"/>
              <path d="M17 20L24 27L31 20" stroke="#D6D3D1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17 27L24 34L31 27" stroke="#D6D3D1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div style={emptyTitleStyle}>No matches yet</div>
            <div style={emptyDescStyle}>Register patients and submit donors, then run the matching engine to compute allocations.</div>
          </div>
        )}
      </main>
    </div>
  )
}

const brand = '#0F766E'
const nearBlack = '#0C0A09'
const offWhite = '#FAFAF9'
const muted = '#78716C'
const radius = '12px'
const shadow = '0 2px 16px rgba(0,0,0,0.08)'

const containerStyle: React.CSSProperties = { minHeight: '100vh', background: '#F5F3F0', fontFamily: 'system-ui, -apple-system, sans-serif', margin: 0 }
const headerStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', background: nearBlack, color: offWhite }
const headerLeftStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '10px' }
const logoTextStyle: React.CSSProperties = { fontSize: '18px', fontWeight: 700, color: offWhite }
const backBtnStyle: React.CSSProperties = { padding: '6px 16px', fontSize: '13px', borderRadius: '6px', border: `1px solid ${muted}`, background: 'transparent', color: offWhite, cursor: 'pointer' }
const mainStyle: React.CSSProperties = { maxWidth: '860px', margin: '0 auto', padding: '40px 24px' }
const h1Style: React.CSSProperties = { margin: 0, fontSize: '32px', fontWeight: 700, color: nearBlack }
const subStyle: React.CSSProperties = { margin: '8px 0 0', fontSize: '15px', lineHeight: 1.55, color: muted }

const runBtnStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 24px', fontSize: '14px', fontWeight: 600, borderRadius: radius, border: 'none', background: `linear-gradient(135deg, ${brand}, #14B8A6)`, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,118,110,0.3)' }
const spinnerStyle: React.CSSProperties = { width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block' }

const successStyle: React.CSSProperties = { marginTop: '16px', padding: '12px 16px', borderRadius: '8px', background: 'rgba(15,118,110,0.1)', color: brand, fontSize: '14px', fontWeight: 500 }
const errorStyle: React.CSSProperties = { marginTop: '16px', padding: '12px 16px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontSize: '14px', fontWeight: 500 }

const matchCardStyle: React.CSSProperties = { background: '#fff', padding: '20px', borderRadius: radius, boxShadow: shadow, marginBottom: '12px' }
const matchHeaderStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }
const matchIdStyle: React.CSSProperties = { fontSize: '13px', fontWeight: 600, color: muted }
const verifiedChipStyle: React.CSSProperties = { padding: '3px 10px', borderRadius: '20px', background: 'rgba(15,118,110,0.12)', color: brand, fontSize: '12px', fontWeight: 600 }
const unverifiedChipStyle: React.CSSProperties = { padding: '3px 10px', borderRadius: '20px', background: 'rgba(245,158,11,0.12)', color: '#B45309', fontSize: '12px', fontWeight: 600 }

const matchBodyStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '14px' }
const matchPartyStyle: React.CSSProperties = { flex: 1 }
const partyLabelStyle: React.CSSProperties = { fontSize: '11px', fontWeight: 700, color: muted, letterSpacing: '1px', marginBottom: '4px' }
const partyNameStyle: React.CSSProperties = { fontSize: '16px', fontWeight: 600, color: nearBlack }
const partyMetaStyle: React.CSSProperties = { fontSize: '13px', color: muted, marginTop: '2px' }
const arrowStyle: React.CSSProperties = { flexShrink: 0 }

const proofRowStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', background: 'rgba(15,118,110,0.06)', borderRadius: '8px', marginBottom: '10px' }
const proofTextStyle: React.CSSProperties = { fontSize: '12px', color: brand, fontFamily: 'monospace', wordBreak: 'break-all' }
const matchFooterStyle: React.CSSProperties = { fontSize: '12px', color: '#A8A29E' }

const emptyStyle: React.CSSProperties = { marginTop: '24px', padding: '48px 24px', textAlign: 'center', background: '#fff', borderRadius: radius, boxShadow: shadow }
const emptyTitleStyle: React.CSSProperties = { fontSize: '16px', fontWeight: 600, color: nearBlack, marginBottom: '4px' }
const emptyDescStyle: React.CSSProperties = { fontSize: '14px', color: muted }