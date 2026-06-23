'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useRouter } from 'next/navigation'
import { useState, useCallback, useEffect, type CSSProperties } from 'react'
import tcConfig from "../../tidecloak.json"

export default function HomePage() {
  const { logout, getValueFromIdToken, token } = useTideCloak()
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [stats, setStats] = useState({ patients: 0, donors: 0, matches: 0, verified: 0 })

  useEffect(() => {
    if (token) {
      setUsername(getValueFromIdToken("preferred_username") || "User")
      const p = JSON.parse(localStorage.getItem("mk-patients") || "[]")
      const d = JSON.parse(localStorage.getItem("mk-donors") || "[]")
      const m = JSON.parse(localStorage.getItem("mk-matches") || "[]")
      setStats({
        patients: p.length,
        donors: d.length,
        matches: m.length,
        verified: m.filter((x: any) => x.verified).length,
      })
    }
  }, [token])

  const onLogout = useCallback(() => logout(), [logout])

  const nav = [
    { href: '/home/register', label: 'Register Patient', desc: 'Encrypt a patient medical profile', icon: '👤' },
    { href: '/home/donor', label: 'Submit Donor', desc: 'Add a donor for matching', icon: '🎁' },
    { href: '/home/matches', label: 'View Matches', desc: 'See allocations with cryptographic proofs', icon: '🔗' },
    { href: '/home/validate', label: 'Validate Match', desc: 'Attest to a match under policy', icon: '✅' },
    { href: '/home/verify', label: 'Verify Proof', desc: 'Independently verify any match', icon: '🔍' },
  ]

  return (
    <div style={containerStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div style={headerLeftStyle}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="22" stroke="#0F766E" strokeWidth="3" fill="none"/>
            <path d="M16 24L21 29L32 18" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={logoTextStyle}>MatchKey</span>
        </div>
        <div style={headerRightStyle}>
          <span style={userStyle}>{username}</span>
          <button onClick={onLogout} style={logoutBtnStyle}>Sign out</button>
        </div>
      </header>

      {/* Dashboard */}
      <main style={mainStyle}>
        <div style={welcomeStyle}>
          <h1 style={h1Style}>Transplant Matching Dashboard</h1>
          <p style={subStyle}>Every allocation is provably correct under policy — no committee can override the result.</p>
        </div>

        {/* Stats row */}
        <div style={statsRowStyle}>
          {[
            { n: stats.patients, label: 'Patients Registered' },
            { n: stats.donors, label: 'Donors Submitted' },
            { n: stats.matches, label: 'Matches Computed' },
            { n: stats.verified, label: 'Matches Verified' },
          ].map((s, i) => (
            <div key={i} style={statCardStyle}>
              <div style={statNumStyle}>{s.n}</div>
              <div style={statLabelStyle}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Navigation grid */}
        <h2 style={h2Style}>Actions</h2>
        <div style={navGridStyle}>
          {nav.map((item) => (
            <button key={item.href} onClick={() => router.push(item.href)} style={navCardStyle}>
              <span style={navIconStyle}>{item.icon}</span>
              <div>
                <div style={navLabelStyle}>{item.label}</div>
                <div style={navDescStyle}>{item.desc}</div>
              </div>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
                <path d="M7 5L13 10L7 15" stroke="#78716C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          ))}
        </div>

        {/* How it works */}
        <h2 style={{ ...h2Style, marginTop: '40px' }}>How MatchKey Works</h2>
        <div style={howRowStyle}>
          {[
            { step: '1', title: 'Encrypt & Register', desc: 'Patient profiles are encrypted under their own identity. The server cannot read them.' },
            { step: '2', title: 'Submit & Match', desc: 'Donors enter the pool. The matching engine runs under published policy.' },
            { step: '3', title: 'Attest & Prove', desc: 'Validators cryptographically attest the match followed policy. Anyone can verify.' },
          ].map((h, i) => (
            <div key={i} style={howCardStyle}>
              <div style={howStepStyle}>{h.step}</div>
              <div style={howTitleStyle}>{h.title}</div>
              <div style={howDescStyle}>{h.desc}</div>
            </div>
          ))}
        </div>

        <p style={footerNoteStyle}>
          Powered by TideCloak &middot; No god-mode admin key exists &middot; All matches are cryptographically verifiable
        </p>
      </main>
    </div>
  )
}

// ── Design tokens ──
const brand = '#0F766E'
const accent = '#F59E0B'
const nearBlack = '#0C0A09'
const offWhite = '#FAFAF9'
const muted = '#78716C'
const radius = '12px'
const shadow = '0 2px 16px rgba(0,0,0,0.08)'

const containerStyle: CSSProperties = { minHeight: '100vh', background: '#F5F3F0', fontFamily: 'system-ui, -apple-system, sans-serif', margin: 0 }
const headerStyle: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', background: nearBlack, color: offWhite }
const headerLeftStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: '10px' }
const logoTextStyle: CSSProperties = { fontSize: '18px', fontWeight: 700, color: offWhite }
const headerRightStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: '16px' }
const userStyle: CSSProperties = { fontSize: '14px', color: '#A8A29E' }
const logoutBtnStyle: CSSProperties = { padding: '6px 16px', fontSize: '13px', borderRadius: '6px', border: `1px solid ${muted}`, background: 'transparent', color: offWhite, cursor: 'pointer' }
const mainStyle: CSSProperties = { maxWidth: '960px', margin: '0 auto', padding: '40px 24px' }
const welcomeStyle: CSSProperties = { marginBottom: '32px' }
const h1Style: CSSProperties = { margin: 0, fontSize: '32px', fontWeight: 700, color: nearBlack }
const subStyle: CSSProperties = { margin: '8px 0 0', fontSize: '15px', lineHeight: 1.55, color: muted }
const h2Style: CSSProperties = { fontSize: '20px', fontWeight: 600, color: nearBlack, margin: '32px 0 16px' }

const statsRowStyle: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '8px' }
const statCardStyle: CSSProperties = { background: '#fff', padding: '20px', borderRadius: radius, boxShadow: shadow, textAlign: 'center' }
const statNumStyle: CSSProperties = { fontSize: '28px', fontWeight: 700, color: brand }
const statLabelStyle: CSSProperties = { fontSize: '13px', color: muted, marginTop: '4px' }

const navGridStyle: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }
const navCardStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: '14px', padding: '18px 20px', background: '#fff', borderRadius: radius, boxShadow: shadow, border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'box-shadow 0.15s' }
const navIconStyle: CSSProperties = { fontSize: '28px', flexShrink: 0 }
const navLabelStyle: CSSProperties = { fontSize: '15px', fontWeight: 600, color: nearBlack }
const navDescStyle: CSSProperties = { fontSize: '13px', color: muted, marginTop: '2px' }

const howRowStyle: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }
const howCardStyle: CSSProperties = { background: '#fff', padding: '24px', borderRadius: radius, boxShadow: shadow }
const howStepStyle: CSSProperties = { width: '32px', height: '32px', borderRadius: '50%', background: brand, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, marginBottom: '12px' }
const howTitleStyle: CSSProperties = { fontSize: '15px', fontWeight: 600, color: nearBlack, marginBottom: '6px' }
const howDescStyle: CSSProperties = { fontSize: '13px', lineHeight: 1.55, color: muted }

const footerNoteStyle: CSSProperties = { marginTop: '40px', fontSize: '12px', color: '#A8A29E', textAlign: 'center' }

