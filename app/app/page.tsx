'use client'

import { useCallback, type CSSProperties } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function LoginPage() {
  const { login, authenticated } = useTideCloak()
  const router = useRouter()

  const onLogin = useCallback(() => {
    login()
  }, [login])

  useEffect(() => {
    if (authenticated) {
      router.push('/home')
    }
  }, [authenticated])

  return (
    <div style={containerStyle}>
      <div style={heroStyle}>
        {/* Brand mark */}
        <div style={brandMarkStyle}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="22" stroke="#0F766E" strokeWidth="3" fill="none"/>
            <path d="M16 24L21 29L32 18" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="24" cy="24" r="8" stroke="#F59E0B" strokeWidth="2" fill="none" strokeDasharray="4 3"/>
          </svg>
        </div>

        <h1 style={headlineStyle}>MatchKey</h1>
        <p style={taglineStyle}>
          Every organ allocation carries cryptographic proof.<br/>
          No committee can override the result.
        </p>

        <div style={featureRowStyle}>
          <div style={featureChipStyle}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8L6 11L13 4" stroke="#0F766E" strokeWidth="2" strokeLinecap="round"/></svg>
            <span>Verifiable matches</span>
          </div>
          <div style={featureChipStyle}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8L6 11L13 4" stroke="#0F766E" strokeWidth="2" strokeLinecap="round"/></svg>
            <span>Encrypted patient data</span>
          </div>
          <div style={featureChipStyle}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8L6 11L13 4" stroke="#0F766E" strokeWidth="2" strokeLinecap="round"/></svg>
            <span>Zero-trust policy engine</span>
          </div>
        </div>

        <button onClick={onLogin} style={ctaStyle}>
          Continue with Tide
        </button>

        <p style={footerNoteStyle}>
          Powered by TideCloak &middot; No god-mode admin key exists
        </p>
      </div>
    </div>
  )
}

const containerStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #0C0A09 0%, #1C1917 50%, #292524 100%)',
  margin: 0,
  fontFamily: 'system-ui, -apple-system, sans-serif',
}

const heroStyle: CSSProperties = {
  textAlign: 'center',
  maxWidth: '520px',
  width: '100%',
  padding: '0 24px',
}

const brandMarkStyle: CSSProperties = {
  marginBottom: '16px',
}

const headlineStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: '40px',
  fontWeight: 700,
  color: '#FAFAF9',
  letterSpacing: '-0.5px',
}

const taglineStyle: CSSProperties = {
  margin: '0 0 32px',
  fontSize: '16px',
  lineHeight: 1.55,
  color: '#A8A29E',
}

const featureRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  gap: '12px',
  flexWrap: 'wrap',
  marginBottom: '32px',
}

const featureChipStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 14px',
  borderRadius: '20px',
  background: 'rgba(15, 118, 110, 0.15)',
  color: '#5EEAD4',
  fontSize: '13px',
  fontWeight: 500,
}

const ctaStyle: CSSProperties = {
  display: 'inline-block',
  padding: '14px 48px',
  fontSize: '16px',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  background: 'linear-gradient(135deg, #0F766E, #14B8A6)',
  color: '#fff',
  cursor: 'pointer',
  boxShadow: '0 4px 24px rgba(15, 118, 110, 0.35)',
  transition: 'transform 0.15s, box-shadow 0.15s',
}

const footerNoteStyle: CSSProperties = {
  marginTop: '24px',
  fontSize: '12px',
  color: '#57534E',
}
