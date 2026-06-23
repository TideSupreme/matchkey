'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const TAG = 'validator-attestation'

export default function ValidatePage() {
  const { doEncrypt, getValueFromIdToken, token, authenticated, isInitializing } = useTideCloak()
  const router = useRouter()
  const [matches, setMatches] = useState<any[]>([])
  const [selectedMatch, setSelectedMatch] = useState('')
  const [form, setForm] = useState({ role: 'Transplant Surgeon', notes: '' })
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
      setMatches(JSON.parse(localStorage.getItem("mk-matches") || "[]").filter((m: any) => !m.verified))
    }
  }, [token])

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
  }

  const onSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMatch) { setStatus('Please select a match to validate.'); return }
    setBusy(true); setCryptoErr(''); setStatus('')
    try {
      const attestation = JSON.stringify({
        matchId: selectedMatch,
        role: form.role,
        notes: form.notes,
        validatedBy: getValueFromIdToken("preferred_username"),
        validatedAt: new Date().toISOString(),
        attestationId: `attest-${Date.now().toString(36)}`,
      })
      const [ct] = await doEncrypt([{ data: attestation, tags: [TAG] }])

      const allMatches = JSON.parse(localStorage.getItem("mk-matches") || "[]")
      const idx = allMatches.findIndex((m: any) => m.id === selectedMatch)
      if (idx >= 0) {
        if (!allMatches[idx].attestations) allMatches[idx].attestations = []
        allMatches[idx].attestations.push({
          role: form.role,
          validator: getValueFromIdToken("preferred_username"),
          proof: ct.slice(0, 60) + '...',
          at: new Date().toISOString(),
        })
        if (allMatches[idx].attestations.length >= 2) {
          allMatches[idx].verified = true
        }
        localStorage.setItem("mk-matches", JSON.stringify(allMatches))
      }

      setMatches(allMatches.filter((m: any) => !m.verified))
      setSelectedMatch('')
      setForm({ role: 'Transplant Surgeon', notes: '' })
      setStatus(`Attestation sealed under "${form.role}" role. ${allMatches.find((m: any) => m.id === selectedMatch)?.verified ? '✓ Match now fully verified (2+ attestations).' : 'One more attestation needed for quorum.'}`)
    } catch (err: any) {
      setCryptoErr(err.message || 'Attestation failed')
    } finally {
      setBusy(false)
    }
  }, [selectedMatch, form, doEncrypt])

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
        <h1 style={h1Style}>Validate Match</h1>
        <p style={subStyle}>Policy validators cryptographically attest that a match followed the allocation rules. 2-of-3 quorum required: Surgeon, Ethics Node, HLA Lab.</p>

        <form onSubmit={onSubmit} style={formStyle}>
          <div style={fieldGroupStyle}>
            <label style={labelStyle} htmlFor="matchId">Select Match</label>
            <select id="matchId" name="matchId" value={selectedMatch} onChange={(e) => setSelectedMatch(e.target.value)} style={inputStyle} required>
              <option value="">— Choose a pending match —</option>
              {matches.map((m: any) => (
                <option key={m.id} value={m.id}>Match #{m.id.slice(-8)} — {m.donorName} → {m.patientName}</option>
              ))}
            </select>
          </div>
          <div style={fieldGroupStyle}>
            <label style={labelStyle} htmlFor="role">Your Role</label>
            <select id="role" name="role" value={form.role} onChange={handleChange('role')} style={inputStyle}>
              <option>Transplant Surgeon</option>
              <option>Ethics Node</option>
              <option>HLA Lab</option>
            </select>
          </div>
          <div style={fieldGroupStyle}>
            <label style={labelStyle} htmlFor="notes">Validation Notes</label>
            <textarea id="notes" name="notes" value={form.notes} onChange={handleChange('notes')} style={textareaStyle} placeholder="I confirm this match complies with the published allocation policy…" rows={3} />
          </div>

          <button type="submit" style={ctaStyle} disabled={busy}>
            {busy ? <span style={spinnerStyle} /> : null}
            {busy ? 'Sealing attestation…' : 'Submit Attestation'}
          </button>

          {status && <div style={successStyle}>{status}</div>}
          {cryptoErr && <div style={errorStyle}>{cryptoErr}</div>}
        </form>

        {matches.length === 0 && (
          <div style={emptyStyle}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ marginBottom: '12px' }}>
              <circle cx="24" cy="24" r="22" stroke="#D6D3D1" strokeWidth="2" fill="none"/>
              <path d="M14 24L20 30L34 16" stroke="#D6D3D1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div style={emptyTitleStyle}>All matches verified</div>
            <div style={emptyDescStyle}>Every match has the required attestations. Run the matching engine to create new matches.</div>
          </div>
        )}

        {/* Show all attestations */}
        {(() => {
          const all = JSON.parse(typeof window !== 'undefined' ? localStorage.getItem("mk-matches") || "[]" : "[]")
          const withAttestations = all.filter((m: any) => m.attestations?.length > 0)
          if (withAttestations.length === 0) return null
          return (
            <div style={{ marginTop: '40px' }}>
              <h2 style={h2Style}>Attestation History</h2>
              {withAttestations.map((m: any) => (
                <div key={m.id} style={historyCardStyle}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: nearBlack, marginBottom: '8px' }}>Match #{m.id.slice(-8)}</div>
                  {m.attestations.map((a: any, i: number) => (
                    <div key={i} style={attestRowStyle}>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: nearBlack }}>{a.role}</span>
                      <span style={{ fontSize: '12px', color: muted }}>{a.validator} &middot; {new Date(a.at).toLocaleString()}</span>
                      <span style={proofChipStyle}>🔒 Sealed</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )
        })()}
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
const mainStyle: React.CSSProperties = { maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }
const h1Style: React.CSSProperties = { margin: 0, fontSize: '32px', fontWeight: 700, color: nearBlack }
const subStyle: React.CSSProperties = { margin: '8px 0 24px', fontSize: '15px', lineHeight: 1.55, color: muted }
const h2Style: React.CSSProperties = { fontSize: '20px', fontWeight: 600, color: nearBlack, margin: '0 0 16px' }

const formStyle: React.CSSProperties = { background: '#fff', padding: '24px', borderRadius: radius, boxShadow: shadow }
const fieldGroupStyle: React.CSSProperties = { marginBottom: '16px' }
const labelStyle: React.CSSProperties = { display: 'block', fontSize: '14px', fontWeight: 600, color: nearBlack, marginBottom: '6px' }
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', fontSize: '15px', borderRadius: '8px', border: '1px solid #D6D3D1', boxSizing: 'border-box', fontFamily: 'inherit', outline: 'none' }
const textareaStyle: React.CSSProperties = { ...inputStyle, minHeight: '80px', resize: 'vertical' }
const ctaStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 32px', fontSize: '15px', fontWeight: 600, borderRadius: radius, border: 'none', background: `linear-gradient(135deg, ${brand}, #14B8A6)`, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,118,110,0.3)' }
const spinnerStyle: React.CSSProperties = { width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block' }
const successStyle: React.CSSProperties = { marginTop: '16px', padding: '12px 16px', borderRadius: '8px', background: 'rgba(15,118,110,0.1)', color: brand, fontSize: '14px', fontWeight: 500 }
const errorStyle: React.CSSProperties = { marginTop: '16px', padding: '12px 16px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontSize: '14px', fontWeight: 500 }

const emptyStyle: React.CSSProperties = { marginTop: '24px', padding: '48px 24px', textAlign: 'center', background: '#fff', borderRadius: radius, boxShadow: shadow }
const emptyTitleStyle: React.CSSProperties = { fontSize: '16px', fontWeight: 600, color: nearBlack, marginBottom: '4px' }
const emptyDescStyle: React.CSSProperties = { fontSize: '14px', color: muted }

const historyCardStyle: React.CSSProperties = { background: '#fff', padding: '16px 20px', borderRadius: radius, boxShadow: shadow, marginBottom: '8px' }
const attestRowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderTop: '1px solid #F5F3F0' }
const proofChipStyle: React.CSSProperties = { padding: '2px 8px', borderRadius: '10px', background: 'rgba(15,118,110,0.1)', color: brand, fontSize: '11px', fontWeight: 600 }