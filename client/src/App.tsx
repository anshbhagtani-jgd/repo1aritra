import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { AppShell } from "./components/AppShell";
import { Landing } from "./pages/Landing";
import { Auth } from "./pages/Auth";
import { Diagnostic } from "./pages/Diagnostic";

import { Home } from "./pages/learner/Home";
import { Path } from "./pages/learner/Path";
import { Module } from "./pages/learner/Module";
import { Library } from "./pages/learner/Library";
import { Toolkit } from "./pages/learner/Toolkit";
import { Ask } from "./pages/shared/Ask";
import { Certs } from "./pages/learner/Certs";
import { Assessments } from "./pages/learner/Assessments";
import { WeeklyTest } from "./pages/learner/WeeklyTest";
import { FinalExam } from "./pages/learner/FinalExam";
import { Progress } from "./pages/learner/Progress";
import { Dictionary } from "./pages/shared/Dictionary";

import { Overview } from "./pages/leadership/Overview";
import { Learners } from "./pages/leadership/Learners";
import { Competency } from "./pages/leadership/Competency";
import { Analytics } from "./pages/leadership/Analytics";
import { ContentAnalytics } from "./pages/leadership/ContentAnalytics";

import { ContentStudio } from "./pages/admin/ContentStudio";

function Splash() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "var(--ink3)" }}>
      Loading Aritra…
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function DefaultAppRoute() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "learner") return <Navigate to="/app/home" replace />;
  if (user.role === "manager") return <Navigate to="/app/overview" replace />;
  return <Navigate to="/app/studio" replace />;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/app" replace /> : <Landing />} />
      <Route path="/auth" element={user ? <Navigate to="/app" replace /> : <Auth />} />
      <Route
        path="/diagnostic"
        element={
          <RequireAuth>
            <Diagnostic />
          </RequireAuth>
        }
      />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<DefaultAppRoute />} />
        {/* Learner */}
        <Route path="home" element={<Home />} />
        <Route path="path" element={<Path />} />
        <Route path="module/:id" element={<Module />} />
        <Route path="library" element={<Library />} />
        <Route path="toolkit" element={<Toolkit />} />
        <Route path="certs" element={<Certs />} />
        <Route path="assessments" element={<Assessments />} />
        <Route path="assessments/weekly/:id" element={<WeeklyTest />} />
        <Route path="assessments/final" element={<FinalExam />} />
        <Route path="progress" element={<Progress />} />
        {/* Leadership */}
        <Route path="overview" element={<Overview />} />
        <Route path="learners" element={<Learners />} />
        <Route path="competency" element={<Competency />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="content" element={<ContentAnalytics />} />
        {/* Admin */}
        <Route path="studio" element={<ContentStudio />} />
        {/* Shared */}
        <Route path="ask" element={<Ask />} />
        <Route path="dictionary" element={<Dictionary />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
