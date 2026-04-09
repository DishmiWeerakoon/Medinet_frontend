import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import PatientDashboard from "./pages/PatientDashboard";
import SymptomsPage from "./pages/SymptomsPage";
import DiseaseResultPage from "./pages/DiseaseResultPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import ChatbotPage from "./pages/ChatbotPage";
import ProfilePage from "./pages/ProfilePage";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorAppointments from "./pages/DoctorAppointments";
import PatientDetailsPage from "./pages/PatientDetailsPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminDoctors from "./pages/AdminDoctors";
import AdminDoctorManagement from "./pages/AdminDoctorManagement";
import VideoConsultationPage from "./pages/VideoConsultationPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
}

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  // Block unapproved doctors — redirect to landing
  if (user.role === 'doctor' && !user.approved) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      <Route path="/" element={user ? (user.role === 'doctor' && !user.approved ? <LandingPage /> : <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/dashboard'} replace />) : <LandingPage />} />
      <Route path="/login" element={user ? (user.role === 'doctor' && !user.approved ? <LoginPage /> : <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/dashboard'} replace />) : <LoginPage />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <SignupPage />} />

      {/* Patient */}
      <Route path="/dashboard" element={<ProtectedRoute roles={['patient']}><PatientDashboard /></ProtectedRoute>} />
      <Route path="/symptoms" element={<ProtectedRoute roles={['patient']}><SymptomsPage /></ProtectedRoute>} />
      <Route path="/disease-results" element={<ProtectedRoute roles={['patient']}><DiseaseResultPage /></ProtectedRoute>} />
      <Route path="/recommendations" element={<ProtectedRoute roles={['patient']}><RecommendationsPage /></ProtectedRoute>} />
      <Route path="/appointments" element={<ProtectedRoute roles={['patient']}><AppointmentsPage /></ProtectedRoute>} />
      <Route path="/chatbot" element={<ProtectedRoute roles={['patient']}><ChatbotPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute roles={['patient', 'doctor']}><ProfilePage /></ProtectedRoute>} />
      <Route path="/video-consultation" element={<ProtectedRoute roles={['patient', 'doctor']}><VideoConsultationPage /></ProtectedRoute>} />

      {/* Doctor */}
      <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/appointments" element={<ProtectedRoute roles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
      <Route path="/doctor/patient" element={<ProtectedRoute roles={['doctor']}><PatientDetailsPage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/approvals" element={<ProtectedRoute roles={['admin']}><AdminDoctors /></ProtectedRoute>} />
      <Route path="/admin/doctors" element={<ProtectedRoute roles={['admin']}><AdminDoctorManagement /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
