import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import RecruiterDashboard from "./pages/recruiter/Dashboard";
import PostJob from "./pages/recruiter/PostJob";
import RecruiterPipeline from "./pages/recruiter/Pipeline";
import StudentDashboard from "./pages/student/Dashboard";
import StudentJobs from "./pages/student/Jobs";
import StudentApplications from "./pages/student/Applications";
import RecruiterInterviews from "./pages/recruiter/Interviews";
import StudentInterviews from "./pages/student/Interviews";
import NotFound from "./pages/NotFound";
import { useStore } from "./store/useStore";
import { isRecruiterRole, isStudentRole, recruiterDashboardPath } from "./utils/roles";

const queryClient = new QueryClient();

function RequireRecruiter({ children }: { children: React.ReactNode }) {
  const user = useStore((s) => s.user);
  const userLoading = useStore((s) => s.userLoading);
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  if (userLoading) return null;
  if (user && !isRecruiterRole(user.role)) {
    return <Navigate to={recruiterDashboardPath(user.role)} replace />;
  }
  return <>{children}</>;
}

function RequireStudent({ children }: { children: React.ReactNode }) {
  const user = useStore((s) => s.user);
  const userLoading = useStore((s) => s.userLoading);
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  if (userLoading) return null;
  if (user && !isStudentRole(user.role)) {
    return <Navigate to={recruiterDashboardPath(user.role)} replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const rehydrate = useStore((s) => s.rehydrate);
  useEffect(() => { rehydrate(); }, [rehydrate]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/recruiter/dashboard" element={<RequireRecruiter><RecruiterDashboard /></RequireRecruiter>} />
      <Route path="/recruiter/post-job" element={<RequireRecruiter><PostJob /></RequireRecruiter>} />
      <Route path="/recruiter/pipeline" element={<RequireRecruiter><RecruiterPipeline /></RequireRecruiter>} />
      <Route path="/recruiter/interviews" element={<RequireRecruiter><RecruiterInterviews /></RequireRecruiter>} />
      <Route path="/student/dashboard" element={<RequireStudent><StudentDashboard /></RequireStudent>} />
      <Route path="/student/jobs" element={<RequireStudent><StudentJobs /></RequireStudent>} />
      <Route path="/student/applications" element={<RequireStudent><StudentApplications /></RequireStudent>} />
      <Route path="/student/interviews" element={<RequireStudent><StudentInterviews /></RequireStudent>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
