import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/site/Layout'
import Home from '@/pages/Home'

const Catalog = lazy(() => import('@/pages/Catalog'))
const FragrancePage = lazy(() => import('@/pages/FragrancePage'))
const Combos = lazy(() => import('@/pages/Combos'))
const Notes = lazy(() => import('@/pages/Notes'))
const NotePage = lazy(() => import('@/pages/NotePage'))
const Guides = lazy(() => import('@/pages/Guides'))
const GuidePage = lazy(() => import('@/pages/GuidePage'))
const Order = lazy(() => import('@/pages/Order'))
const NotFound = lazy(() => import('@/pages/NotFound'))

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="aromaty" element={<Catalog />} />
          <Route path="aromaty/:slug" element={<FragrancePage />} />
          <Route path="sochetaniya" element={<Combos />} />
          <Route path="noty" element={<Notes />} />
          <Route path="noty/:slug" element={<NotePage />} />
          <Route path="sovety" element={<Guides />} />
          <Route path="sovety/:slug" element={<GuidePage />} />
          <Route path="zakaz" element={<Order />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
