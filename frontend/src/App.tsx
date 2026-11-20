import { Component, lazy, Suspense, type PropsWithChildren } from "react";
import { Link, Route, Routes, useLocation } from "react-router";
import { AuthProvider, useAuth } from "./auth/AuthProvider.tsx";
import { Layout } from "./components/Layout.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import AdminPage from "./pages/AdminPage.tsx";
import HomePage from "./pages/HomePage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import OrdersPage from "./pages/OrdersPage.tsx";
import SalePage from "./pages/SalePage.tsx";
import { loginPath } from "./services/auth.ts";

const ResultsPage = lazy(() => import("./pages/ResultsPage.tsx"));

class ResultsRouteBoundary extends Component<PropsWithChildren, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return <main id="top">
      <section className="task-screen results" aria-labelledby="results-h"><div className="wrap">
        <h1 id="results-h">Kết quả thí nghiệm E2</h1>
        <div className="results__problem" role="alert">
          <p>Không tải được trang kết quả thí nghiệm.</p>
          <p>Hãy tải lại trang hoặc về trang chủ.</p>
          <Link className="btn btn--secondary" to="/">Về trang chủ</Link>
        </div>
      </div></section>
    </main>;
  }
}

function ResultsRoute() {
  const { pathname } = useLocation();
  const loading = <main id="top">
    <section className="task-screen results" aria-labelledby="results-h"><div className="wrap">
      <h1 id="results-h">Kết quả thí nghiệm E2</h1>
      <p role="status">Đang tải kết quả thí nghiệm…</p>
    </div></section>
  </main>;
  return <ResultsRouteBoundary key={pathname}>
    <Suspense fallback={loading}><ResultsPage /></Suspense>
  </ResultsRouteBoundary>;
}

function SessionLinks() {
  const { session, store } = useAuth();
  const { pathname, hash } = useLocation();
  return <>
    {session?.user.role === "admin" && <div className="nav__item"><Link className="nav__link" to="/admin" aria-current={pathname === "/admin" ? "page" : undefined}>Theo dõi</Link></div>}
    <div className="nav__item">
      {session
        ? <button type="button" className="nav__link nav-signout" onClick={() => store.logout()}>Đăng xuất</button>
        : <Link className="nav__link" to={loginPath(pathname + hash)}>Đăng nhập</Link>}
    </div>
  </>;
}

export default function App() {
  return <AuthProvider><Layout sessionLinks={<SessionLinks />}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/sales/:id" element={<SalePage />} />
    <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
    <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
    <Route path="/ket-qua-thi-nghiem" element={<ResultsRoute />} />
    <Route path="*" element={<main id="top"><section className="hero"><div className="wrap"><h1>Không tìm thấy trang</h1><Link to="/">Về trang chủ</Link></div></section></main>} />
  </Routes></Layout></AuthProvider>;
}
