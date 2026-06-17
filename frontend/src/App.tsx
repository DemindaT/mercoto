import { GoogleOAuthProvider } from '@react-oauth/google'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { ToastProvider } from './components/ui/ToastProvider'
import { SellPartsProvider } from './context/SellPartsContext'
import { RequireAuthRoute } from './components/auth/RequireAuthRoute'
import { GlobalSupplementListener } from './components/tracker/GlobalSupplementListener'
import { ServiceTrackerPage } from './pages/ServiceTrackerPage'
import { AppointmentsPage } from './pages/AppointmentsPage'
import { BookingPage } from './pages/BookingPage'
import { BusinessProfilePage } from './pages/BusinessProfilePage'
import { BusinessServicesPage } from './pages/BusinessServicesPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { ComparePage } from './pages/ComparePage'
import { DashboardPage } from './pages/DashboardPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { ForBusinessPage } from './pages/ForBusinessPage'
import { ForBusinessSignupPage } from './pages/ForBusinessSignupPage'
import { ForBusinessChoosePage } from './pages/for-business/ForBusinessChoosePage'
import { ForBusinessJoinPage } from './pages/for-business/ForBusinessJoinPage'
import { ForBusinessSetupPage } from './pages/for-business/ForBusinessSetupPage'
import { BusinessSetupProvider } from './context/BusinessSetupContext'
import { BusinessProvider } from './context/BusinessContext'
import { BusinessShell } from './components/business/BusinessShell'
import { BusinessDashboardGate } from './components/business/BusinessDashboardGate'
import { BusinessDashboardHomePage } from './pages/business/BusinessDashboardHomePage'
import { BusinessCatalogPage } from './pages/business/BusinessCatalogPage'
import { BusinessClientsPage } from './pages/business/BusinessClientsPage'
import { BusinessReportsPage } from './pages/business/BusinessReportsPage'
import { SalesReportDetailPage } from './pages/business/reports/SalesReportDetailPage'
import { AppointmentsReportDetailPage } from './pages/business/reports/AppointmentsReportDetailPage'
import { OnlinePresenceReportDetailPage } from './pages/business/reports/OnlinePresenceReportDetailPage'
import { ClientSummaryReportDetailPage } from './pages/business/reports/ClientSummaryReportDetailPage'
import { ClientInsightsReportDetailPage } from './pages/business/reports/ClientInsightsReportDetailPage'
import { BusinessAppointmentsPage } from './pages/business/BusinessAppointmentsPage'
import { BusinessStoresPage } from './pages/business/BusinessStoresPage'
import { BusinessMembersPage } from './pages/business/BusinessMembersPage'
import { BusinessStoreDetailPage } from './pages/business/BusinessStoreDetailPage'
import { BusinessAccountPage } from './pages/business/BusinessAccountPage'
import { BusinessMessagingPage } from './pages/business/BusinessMessagingPage'
import { BusinessSettingsPage } from './pages/business/BusinessSettingsPage'
import { BusinessCalendarPage } from './pages/business/BusinessCalendarPage'
import { BusinessQuotesPage } from './pages/business/BusinessQuotesPage'
import { BusinessQuoteBuilderPage } from './pages/business/BusinessQuoteBuilderPage'
import { BusinessCreateQuotePage } from './pages/business/BusinessCreateQuotePage'
import { BusinessSentQuotePage } from './pages/business/BusinessSentQuotePage'
import { BusinessJobsPage } from './pages/business/BusinessJobsPage'
import { BusinessJobDetailPage } from './pages/business/BusinessJobDetailPage'
import { BusinessInvoicePreviewPage } from './pages/business/BusinessInvoicePreviewPage'
import { HomePage } from './pages/HomePage'
import { InvoicePage } from './pages/InvoicePage'
import { LoginPage } from './pages/LoginPage'
import { MessagesPage } from './pages/MessagesPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { OtpLoginPage } from './pages/OtpLoginPage'
import { PaymentPage } from './pages/PaymentPage'
import { PublicQuotePage } from './pages/PublicQuotePage'
import { ProfilePage } from './pages/ProfilePage'
import { QuoteDetailPage } from './pages/QuoteDetailPage'
import { QuoteSchedulePage } from './pages/QuoteSchedulePage'
import { QuoteNewPage } from './pages/QuoteNewPage'
import { QuotesPage } from './pages/QuotesPage'
import { RatePage } from './pages/RatePage'
import { SearchPage } from './pages/SearchPage'
import { PartDetailPage } from './pages/PartDetailPage'
import { ShopDetailPage } from './pages/ShopDetailPage'
import { ShopsPage } from './pages/ShopsPage'
import { SettingsPage } from './pages/SettingsPage'
import { AdminApprovalQueuePage } from './pages/sell-parts/AdminApprovalQueuePage'
import { MyListingsPage } from './pages/sell-parts/MyListingsPage'
import { SellPartListingDetailPage } from './pages/sell-parts/SellPartListingDetailPage'
import { SellPartsCheckoutPage } from './pages/sell-parts/SellPartsCheckoutPage'
import { SellPartsCreatePage } from './pages/sell-parts/SellPartsCreatePage'
import { SellPartsStoreSetupPage } from './pages/sell-parts/SellPartsStoreSetupPage'
import { SellPartsWelcomePage } from './pages/sell-parts/SellPartsWelcomePage'
import { DocumentThemeSync } from './components/DocumentThemeSync'
import { LoadingScreen } from './components/ui/LoadingScreen'

/** Bare URL: signed-in users see the marketplace home; visitors see the business home page. */
function RootRoute() {
  const { isAuthenticated, authHydrated } = useApp()

  if (!authHydrated) {
    return <LoadingScreen variant="consumer" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/for-business" replace />
  }

  return <HomePage />
}

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<OtpLoginPage />} />
        <Route path="/login/email" element={<LoginPage />} />
        <Route path="/signup" element={<LoginPage initialMode="signup" />} />
        <Route path="/" element={<RootRoute />} />
        <Route path="/for-business" element={<ForBusinessPage />} />
        <Route path="/q/:quoteId" element={<PublicQuotePage />} />
        <Route path="/for-business/signup" element={<ForBusinessSignupPage />} />
        <Route element={<RequireAuthRoute />}>
          <Route path="/for-business/choose" element={<ForBusinessChoosePage />} />
          <Route path="/for-business/join" element={<ForBusinessJoinPage />} />
          <Route path="/for-business/setup" element={<ForBusinessSetupPage />} />

          {/* Partner workspace — register before /business/:id */}
          <Route
            path="/business/dashboard"
            element={
              <BusinessProvider>
                <BusinessShell />
              </BusinessProvider>
            }
          >
            <Route element={<BusinessDashboardGate />}>
              <Route index element={<BusinessDashboardHomePage />} />
              <Route path="quotes" element={<BusinessQuotesPage />} />
              <Route path="quotes/new" element={<BusinessCreateQuotePage />} />
              <Route path="quotes/:quoteId/build" element={<BusinessQuoteBuilderPage />} />
              <Route path="quotes/:quoteId" element={<BusinessSentQuotePage />} />
              <Route path="jobs" element={<BusinessJobsPage />} />
              <Route path="jobs/:bookingId" element={<BusinessJobDetailPage />} />
              <Route path="invoice-preview" element={<BusinessInvoicePreviewPage />} />
              <Route path="calendar" element={<BusinessCalendarPage />} />
              <Route path="catalog" element={<BusinessCatalogPage />} />
              <Route path="clients" element={<BusinessClientsPage />} />
              <Route path="reports" element={<BusinessReportsPage />} />
              <Route path="reports/sales" element={<SalesReportDetailPage />} />
              <Route path="reports/appointments" element={<AppointmentsReportDetailPage />} />
              <Route path="reports/online" element={<OnlinePresenceReportDetailPage />} />
              <Route path="reports/clients" element={<ClientSummaryReportDetailPage />} />
              <Route path="reports/insights" element={<ClientInsightsReportDetailPage />} />
              <Route path="appointments" element={<BusinessAppointmentsPage />} />
              <Route path="marketing" element={<Navigate to="appointments" replace />} />
              <Route path="stores" element={<BusinessStoresPage />} />
              <Route path="stores/:storeId" element={<BusinessStoreDetailPage />} />
              <Route path="members" element={<BusinessMembersPage />} />
              <Route path="account" element={<BusinessAccountPage />} />
              <Route path="messages" element={<BusinessMessagingPage />} />
              <Route path="profile" element={<Navigate to="stores" replace />} />
              <Route path="settings" element={<BusinessSettingsPage />} />
            </Route>
          </Route>

          <Route path="/search" element={<SearchPage />} />
          <Route path="/shops" element={<ShopsPage />} />
          <Route path="/shops/part/:partId" element={<PartDetailPage />} />
          <Route path="/shops/:shopId" element={<ShopDetailPage />} />
          <Route path="/business/:id/services" element={<BusinessServicesPage />} />
          <Route path="/business/:id" element={<BusinessProfilePage />} />
          <Route path="/book/:businessId" element={<BookingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard/my-listings" element={<MyListingsPage />} />
          <Route path="/dashboard/my-listings/:listingId" element={<SellPartListingDetailPage />} />
          <Route path="/my-listings" element={<Navigate to="/dashboard/my-listings" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/track/:id" element={<ServiceTrackerPage />} />
          <Route path="/quote/new" element={<QuoteNewPage />} />
          <Route path="/quotes" element={<QuotesPage />} />
          <Route path="/quotes/:id" element={<QuoteDetailPage />} />
          <Route path="/quotes/:id/schedule" element={<QuoteSchedulePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/appointments/:id" element={<AppointmentsPage />} />
          <Route path="/appointments/:id/invoice" element={<InvoicePage />} />
          <Route path="/appointments/:id/pay" element={<PaymentPage />} />
          <Route path="/appointments/:id/rate" element={<RatePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/activity" element={<Navigate to="/appointments" replace />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Sell Parts */}
          <Route path="/sell-parts/welcome" element={<SellPartsWelcomePage />} />
          <Route path="/sell-parts/store-setup" element={<SellPartsStoreSetupPage />} />
          <Route path="/sell-parts/create" element={<SellPartsCreatePage />} />
          <Route path="/sell-parts/checkout" element={<SellPartsCheckoutPage />} />
          <Route path="/admin/approval-queue" element={<AdminApprovalQueuePage />} />

          <Route path="/garage" element={<Navigate to="/business/dashboard" replace />} />
          <Route path="/garage/*" element={<Navigate to="/business/dashboard" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GlobalSupplementListener />
    </>
  )
}

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''

function App() {
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <BrowserRouter>
        <DocumentThemeSync />
        <ToastProvider>
          <AppProvider>
            <BusinessSetupProvider>
              <SellPartsProvider>
                <AppRoutes />
              </SellPartsProvider>
            </BusinessSetupProvider>
          </AppProvider>
        </ToastProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  )
}

export default App
