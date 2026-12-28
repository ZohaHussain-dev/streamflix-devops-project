import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './store.jsx';
import Layout from './components/Layout.jsx';
import { Loading, LoadError } from './components/States.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Home from './pages/Home.jsx';
import Browse from './pages/Browse.jsx';
import Title from './pages/Title.jsx';
import MyList from './pages/MyList.jsx';
import Profile from './pages/Profile.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';

// Pages for signed-in people only; everyone else is sent to the sign-in page
function MembersOnly() {
  const { session, status } = useStore();
  const { pathname } = useLocation();
  if (!session) return <Navigate to="/signin" replace state={{ from: pathname }} />;
  if (status === 'error') return <LoadError />;
  if (status === 'loading') return <Loading />;
  return <Outlet />;
}

// Landing, sign in and sign up make no sense when you are already signed in
function GuestsOnly() {
  const { session } = useStore();
  const { state } = useLocation();
  return session ? <Navigate to={state?.from || '/home'} replace /> : <Outlet />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    globalThis.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route element={<GuestsOnly />}>
          <Route index element={<Landing />} />
          <Route path="signin" element={<Auth key="signin" mode="signin" />} />
          <Route path="signup" element={<Auth key="signup" mode="signup" />} />
        </Route>
        <Route element={<MembersOnly />}>
          <Route path="home" element={<Home />} />
          <Route path="browse" element={<Browse />} />
          <Route path="title/:id" element={<Title />} />
          <Route path="mylist" element={<MyList />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
