import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { TabBar } from './TabBar';
import { Toast } from './Toast';

export function AppShell() {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <>
      <div className="app">
        <main ref={mainRef} id="main">
          <Outlet />
        </main>
      </div>
      <TabBar />
      <Toast />
    </>
  );
}
