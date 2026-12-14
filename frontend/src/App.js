import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";
import { fetchMe } from "./store/slices/authSlice";
import "./styles/global.css";

// Layouts
import LandlordLayout from "./components/landlord/LandlordLayout";
import AgencyLayout from "./components/agency/AgencyLayout";
import TenantLayout from "./components/tenant/TenantLayout";
import CaretakerLayout from "./components/caretaker/CaretakerLayout";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PortalSelector from "./pages/PortalSelector";
import HouseHunter from "./pages/hunter/HouseHunter";

// Landlord pages
import LLDashboard from "./pages/landlord/Dashboard";
import LLUnits from "./pages/landlord/Units";
import LLPayments from "./pages/landlord/Payments";
import LLInvoices from "./pages/landlord/Invoices";
import LLMaintenance from "./pages/landlord/Maintenance";
import LLContractors from "./pages/landlord/Contractors";
import LLConditions from "./pages/landlord/ConditionReports";
import LLDeposits from "./pages/landlord/Deposits";
import LLVacancies from "./pages/landlord/Vacancies";
import LLKra from "./pages/landlord/KRA";
import LLUtilities from "./pages/landlord/Utilities";
import LLIntegrations from "./pages/landlord/Integrations";
import LLReminders from "./pages/landlord/Reminders";
import LLLeases from "./pages/landlord/Leases";
import LLSettings from "./pages/landlord/Settings";
import LLAnalytics from "./pages/landlord/Analytics";

// Agency pages
import AGDashboard from "./pages/agency/Dashboard";
import AGLandlords from "./pages/agency/Landlords";
import AGUnits from "./pages/agency/Units";
import AGTenants from "./pages/agency/Tenants";
import AGCollections from "./pages/agency/Collections";
import AGReports from "./pages/agency/Reports";
import AGMaintenance from "./pages/agency/Maintenance";
import AGDisputes from "./pages/agency/Disputes";
import AGVacancies from "./pages/agency/Vacancies";

// Tenant pages
import TOverview from "./pages/tenant/Overview";
import TPayRent from "./pages/tenant/PayRent";
import THistory from "./pages/tenant/PaymentHistory";
import TLease from "./pages/tenant/Lease";
import TMaintenance from "./pages/tenant/Maintenance";
import TDeposit from "./pages/tenant/Deposit";
import TUtilities from "./pages/tenant/Utilities";
import TPassport from "./pages/tenant/Passport";
import TDispute from "./pages/tenant/Dispute";

// Caretaker pages
import CTDashboard from "./pages/caretaker/Dashboard";
import CTUpload from "./pages/caretaker/UploadReport";
import CTMaintenance from "./pages/caretaker/Maintenance";
import CTViewings from "./pages/caretaker/Viewings";

function RequireAuth({ children, roles }) {
  const { user, initialized } = useSelector((s) => s.auth);
  if (!initialized) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/portal" replace />;
  return children;
}

export default function App() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(fetchMe()); }, [dispatch]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portal" element={<PortalSelector />} />
        <Route path="/vacancies" element={<HouseHunter />} />

        {/* Landlord */}
        <Route path="/landlord" element={<RequireAuth roles={["landlord","superadmin"]}><LandlordLayout /></RequireAuth>}>
          <Route index element={<LLDashboard />} />
          <Route path="analytics" element={<LLAnalytics />} />
          <Route path="units" element={<LLUnits />} />
          <Route path="leases" element={<LLLeases />} />
          <Route path="payments" element={<LLPayments />} />
          <Route path="reminders" element={<LLReminders />} />
          <Route path="invoices" element={<LLInvoices />} />
          <Route path="deposits" element={<LLDeposits />} />
          <Route path="utilities" element={<LLUtilities />} />
          <Route path="kra" element={<LLKra />} />
          <Route path="maintenance" element={<LLMaintenance />} />
          <Route path="contractors" element={<LLContractors />} />
          <Route path="conditions" element={<LLConditions />} />
          <Route path="vacancies" element={<LLVacancies />} />
          <Route path="integrations" element={<LLIntegrations />} />
          <Route path="settings" element={<LLSettings />} />
        </Route>

        {/* Agency */}
        <Route path="/agency" element={<RequireAuth roles={["agency_admin","superadmin"]}><AgencyLayout /></RequireAuth>}>
          <Route index element={<AGDashboard />} />
          <Route path="landlords" element={<AGLandlords />} />
          <Route path="units" element={<AGUnits />} />
          <Route path="tenants" element={<AGTenants />} />
          <Route path="collections" element={<AGCollections />} />
          <Route path="reports" element={<AGReports />} />
          <Route path="maintenance" element={<AGMaintenance />} />
          <Route path="disputes" element={<AGDisputes />} />
          <Route path="vacancies" element={<AGVacancies />} />
        </Route>

        {/* Tenant */}
        <Route path="/tenant" element={<RequireAuth roles={["tenant"]}><TenantLayout /></RequireAuth>}>
          <Route index element={<TOverview />} />
          <Route path="pay" element={<TPayRent />} />
          <Route path="history" element={<THistory />} />
          <Route path="lease" element={<TLease />} />
          <Route path="maintenance" element={<TMaintenance />} />
          <Route path="deposit" element={<TDeposit />} />
          <Route path="utilities" element={<TUtilities />} />
          <Route path="passport" element={<TPassport />} />
          <Route path="dispute" element={<TDispute />} />
        </Route>

        {/* Caretaker */}
        <Route path="/caretaker" element={<RequireAuth roles={["caretaker"]}><CaretakerLayout /></RequireAuth>}>
          <Route index element={<CTDashboard />} />
          <Route path="upload" element={<CTUpload />} />
          <Route path="maintenance" element={<CTMaintenance />} />
          <Route path="viewings" element={<CTViewings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
