import { useEffect, Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home/Home'

const CaseStudySaaS = lazy(() => import('./pages/CaseStudySaaS/CaseStudySaaS'))
const Howden        = lazy(() => import('./pages/Howden/Howden'))

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
                  minHeight: '100dvh', fontFamily: 'var(--sans)', color: 'var(--dim)' }}>
      Loading…
    </div>
  )
}

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add('js')
    return () => document.documentElement.classList.remove('js')
  }, [])

  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/"                element={<Home />} />
        <Route path="/case-study-saas" element={<CaseStudySaaS />} />
        <Route path="/howden"          element={<Howden />} />
      </Routes>
    </Suspense>
  )
}
