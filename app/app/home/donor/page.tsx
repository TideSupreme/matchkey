'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'

const TAG = 'donor-record'

export default function SubmitDonorPage() {
  const { doEncrypt, getValueFromIdToken, token, authenticated, isInitializing } = useTideCloak()
  const router = useRouter()
  const [form, setForm] = useState({ name: '', organ: 'Kidney', bloodType: '', hlaType: '', hospital: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [cryptoErr, setCryptoErr] = useState('')
  const [donors, setDonors] = useState<any[]>([])

  useEffect(() => {
    if (!isInitializing && !authenticated) {
      router.push('/')
    }
  }, [authenticated, isInitializing, router])

  useEffect(() => {
    if (token) {
      setDonors(JSON.parse(localStorage.getItem("mk-donors") || "[]"))
    }
  }, [token])

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
  }

  const onSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setCryptoErr(''); setStatus('')
    try {
      const payload = JSON.stringify({ ...form, submittedBy: getValueFromIdToken("preferred_username"), createdAt: new Date().toISOString() })
      const [ct] = await doEncrypt([{ data: payload, tags: [TAG] }])
      const entry = {
        id: Date.now().toString(),
        name: form.name,
        organ: form.organ,
        bloodType: form.bloodType,
        hospital: form.hospital,
        encrypted: ct,
        createdAt: new Date().toISOString(),
      }
      const updated = [entry, ...donors]
      localStorage.setItem("mk-donors", JSON.stringify(updated))
      setDonors(updated)
      setForm({ name: '', organ: 'Kidney', bloodType: '', hlaType: '', hospital: '', notes: '' })
      setStatus(`Donor ${form.name} submitted — organ data sealed and ready for matching`)
    } catch (err: any) {
      setCryptoErr(err.message || 'Encryption failed')
    } finally {
      setBusy(false)
    }
  }, [form, doEncrypt, donors])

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
        <h1 style={h1Style}>Submit Donor</h1>
        <p style={subStyle}>Submit a donor into the matching pool. Donor data is encrypted — only the matching engine under policy can process it.</p>

        <form onSubmit={onSubmit} style={formStyle}>
          <div style={fieldGroupStyle}>
            <label style={labelStyle} htmlFor="name">Donor Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange('name')} style={inputStyle} placeholder="Full name" required />
          </div>
          <div style={fieldRowStyle}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle} htmlFor="organ">Organ</label>
              <select id="organ" name="organ" value={form.organ} onChange={handleChange('organ')} style={inputStyle}>
                <option>Kidney</option><option>Liver</option><option>Lung</option><option>Heart</option><option>Pancreas</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle} htmlFor="hospital">Hospital</label>
              <input id="hospital" name="hospital" value={form.hospital} onChange={handleChange('hospital')} style={inputStyle} placeholder="Transplant center" required />
            </div>
          </div>
          <div style={fieldRowStyle}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle} htmlFor="bloodType">Blood Type</label>
              <input id="bloodType" name="bloodType" value={form.bloodType} onChange={handleChange('bloodType')} style={inputStyle} placeholder="e.g. O+" required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle} htmlFor="hlaType">HLA Type</label>
              <input id="hlaType" name="hlaType" value={form.hlaType} onChange={handleChange('hlaType')} style={inputStyle} placeholder="e.g. A1, B8, DR3" required />
            </div>
          </div>
          <div style={fieldGroupStyle}>
            <label style={labelStyle} htmlFor="notes">Clinical Notes</label>
            <textarea id="notes" name="notes" value={form.notes} onChange={handleChange('notes')} style={textareaStyle} placeholder="Organ quality metrics, ischemic time, special handling…" rows={2} />
          </div>

          <button type="submit" style={ctaStyle} disabled={busy}>
            {busy ? <span style={spinnerStyle} /> : null}
            {busy ? 'Submitting…' : 'Submit Donor for Matching'}
          </button>

          {status && <div style={successStyle}>{status}</div>}
          {cryptoErr && <div style={errorStyle}>{cryptoErr}</div>}
        </form>

        {donors.length > 0 && (
          <div style={{ marginTop: '40px' }}>
            <h2 style={h2Style}>Submitted Donors ({donors.length})</h2>
            {donors.map((d: any) => (
              <div key={d.id} style={cardStyle}>
                <div style={patientCardLeftStyle}>
                  <div style={donorNameStyle}>{d.name} <span style={organChipStyle}>{d.organ}</span></div>
                  <div style={patientMetaStyle}>Blood: {d.bloodType} &middot; {d.hospital} &middot; {new Date(d.createdAt).toLocaleDateString()}</div>
                </div>
                <span style={chipStyle}>🔒 Sealed</span>
              </div>
            ))}
          </div>
        )}

        {donors.length === 0 && (
          <div style={emptyStyle}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ marginBottom: '12px' }}>
              <circle cx="24" cy="24" r="22" stroke="#D6D3D1" strokeWidth="2" fill="none"/>
              <path d="M20 20L28 28M28 20L20 28" stroke="#D6D3D1" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <div style={emptyTitleStyle}>No donors submitted</div>
            <div style={emptyDescStyle}>Use the form above to submit your first donor for matching.</div>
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
const mainStyle: React.CSSProperties = { maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }
const h1Style: React.CSSProperties = { margin: 0, fontSize: '32px', fontWeight: 700, color: nearBlack }
const subStyle: React.CSSProperties = { margin: '8px 0 24px', fontSize: '15px', lineHeight: 1.55, color: muted }
const h2Style: React.CSSProperties = { fontSize: '20px', fontWeight: 600, color: nearBlack, margin: '0 0 16px' }

const formStyle: React.CSSProperties = { background: '#fff', padding: '24px', borderRadius: radius, boxShadow: shadow }
const fieldGroupStyle: React.CSSProperties = { marginBottom: '16px' }
const fieldRowStyle: React.CSSProperties = { display: 'flex', gap: '16px', marginBottom: '16px' }
const labelStyle: React.CSSProperties = { display: 'block', fontSize: '14px', fontWeight: 600, color: nearBlack, marginBottom: '6px' }
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', fontSize: '15px', borderRadius: '8px', border: '1px solid #D6D3D1', boxSizing: 'border-box', fontFamily: 'inherit', outline: 'none' }
const textareaStyle: React.CSSProperties = { ...inputStyle, minHeight: '64px', resize: 'vertical' }
const ctaStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 32px', fontSize: '15px', fontWeight: 600, borderRadius: radius, border: 'none', background: `linear-gradient(135deg, ${brand}, #14B8A6)`, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,118,110,0.3)' }
const spinnerStyle: React.CSSProperties = { width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block' }

const successStyle: React.CSSProperties = { marginTop: '16px', padding: '12px 16px', borderRadius: '8px', background: 'rgba(15,118,110,0.1)', color: brand, fontSize: '14px', fontWeight: 500 }
const errorStyle: React.CSSProperties = { marginTop: '16px', padding: '12px 16px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontSize: '14px', fontWeight: 500 }

const cardStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#fff', borderRadius: radius, boxShadow: shadow, marginBottom: '8px' }
const patientCardLeftStyle: React.CSSProperties = {}
const donorNameStyle: React.CSSProperties = { fontSize: '15px', fontWeight: 600, color: nearBlack }
const organChipStyle: React.CSSProperties = { padding: '2px 8px', borderRadius: '12px', background: 'rgba(245,158,11,0.15)', color: '#B45309', fontSize: '12px', fontWeight: 600 }
const patientMetaStyle: React.CSSProperties = { fontSize: '13px', color: muted, marginTop: '2px' }
const chipStyle: React.CSSProperties = { padding: '4px 10px', borderRadius: '20px', background: 'rgba(15,118,110,0.1)', color: brand, fontSize: '12px', fontWeight: 600 }

const emptyStyle: React.CSSProperties = { marginTop: '24px', padding: '48px 24px', textAlign: 'center', background: '#fff', borderRadius: radius, boxShadow: shadow }
const emptyTitleStyle: React.CSSProperties = { fontSize: '16px', fontWeight: 600, color: nearBlack, marginBottom: '4px' }
const emptyDescStyle: React.CSSProperties = { fontSize: '14px', color: muted }