import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { LanguageProvider } from './hooks/useLanguage'

import en from './locales/en.json'
import am from './locales/am.json'

import Layout from './components/Layout'

// Pages — lazy load for performance
import { lazy, Suspense } from 'react'

const HomePage        = lazy(() => import('./pages/HomePage'))
const AboutPage       = lazy(() => import('./pages/AboutPage'))
const ServicesPage    = lazy(() => import('./pages/ServicesPage'))
const BranchesPage    = lazy(() => import('./pages/BranchesPage'))
const RecommenderPage = lazy(() => import('./pages/RecommenderPage'))
const BookingPage     = lazy(() => import('./pages/BookingPage'))
const ProductsPage    = lazy(() => import('./pages/ProductsPage'))
const ManageBookingPage = lazy(() => import('./pages/ManageBookingPage'))
const ContactPage     = lazy(() => import('./pages/ContactPage'))
const AdminPage       = lazy(() => import('./pages/AdminPage'))
const NotFoundPage    = lazy(() => import('./pages/NotFoundPage'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="spinner w-10 h-10" />
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <LanguageProvider en={en} am={am}>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index        element={<HomePage />} />
                <Route path="about"       element={<AboutPage />} />
                <Route path="services"    element={<ServicesPage />} />
                <Route path="branches"    element={<BranchesPage />} />
                <Route path="recommender" element={<RecommenderPage />} />
                <Route path="booking"     element={<BookingPage />} />
                <Route path="products"    element={<ProductsPage />} />
                <Route path="manage-booking" element={<ManageBookingPage />} />
                <Route path="contact"     element={<ContactPage />} />
                <Route path="admin/*"     element={<AdminPage />} />
                <Route path="*"           element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </LanguageProvider>
    </HelmetProvider>
  )
}