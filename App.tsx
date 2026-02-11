import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import { lazy, Suspense } from "react";
import Layout from "@/react-app/components/Layout";

// Lazy load pages for better performance
const Dashboard = lazy(() => import("@/react-app/pages/Dashboard"));
const Patients = lazy(() => import("@/react-app/pages/Patients"));
const PatientDetail = lazy(() => import("@/react-app/pages/PatientDetail"));
const PatientForm = lazy(() => import("@/react-app/pages/PatientForm"));
const PatientEdit = lazy(() => import("@/react-app/pages/PatientEdit"));
const FichaDetail = lazy(() => import("@/react-app/pages/FichaDetail"));
const FichaForm = lazy(() => import("@/react-app/pages/FichaForm"));
const FichaEdit = lazy(() => import("@/react-app/pages/FichaEdit"));
const Reports = lazy(() => import("@/react-app/pages/Reports"));

// Loading fallback component
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center space-y-4">
        <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Carregando CECOM" className="w-12 h-12 animate-spin" />
        <p className="text-gray-600">Carregando...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <Dashboard />
              </Suspense>
            }
          />
          <Route
            path="/patients"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <Patients />
              </Suspense>
            }
          />
          <Route
            path="/patients/novo"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <PatientForm />
              </Suspense>
            }
          />
          <Route
            path="/patients/:id"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <PatientDetail />
              </Suspense>
            }
          />
          <Route
            path="/patients/:id/editar"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <PatientEdit />
              </Suspense>
            }
          />
          <Route
            path="/fichas/nova"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <FichaForm />
              </Suspense>
            }
          />
          <Route
            path="/fichas/:id"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <FichaDetail />
              </Suspense>
            }
          />
          <Route
            path="/fichas/:id/editar"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <FichaEdit />
              </Suspense>
            }
          />
          <Route
            path="/relatorios"
            element={
              <Suspense fallback={<LoadingFallback />}>
                <Reports />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </Router>
  );
}
