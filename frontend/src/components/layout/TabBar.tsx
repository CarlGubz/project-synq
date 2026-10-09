import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarIcon, CircleIcon, HomeIcon, MapIcon, PlusIcon } from '@/components/ui';
import { useStore } from '@/store/useStore';

interface Tab {
  path: string;
  label: string;
  icon: ReactNode;
}

const tabs: Tab[] = [
  { path: '/', label: 'Home', icon: <HomeIcon /> },
  { path: '/map', label: 'Map', icon: <MapIcon /> },
  { path: '/plan', label: 'Make a plan', icon: <PlusIcon /> },
  { path: '/calendar', label: 'Calendar', icon: <CalendarIcon /> },
  { path: '/circle', label: 'Circle', icon: <CircleIcon /> },
];

export function TabBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const startPlanFlow = useStore((s) => s.startPlanFlow);

  const isCurrent = (path: string) => (path === '/' ? pathname === '/' : pathname.startsWith(path));

  return (
    <nav className="tabs" aria-label="Main">
      <div className="in">
        {tabs.map((t) => {
          const isPlan = t.path === '/plan';
          return (
            <button
              key={t.path}
              type="button"
              className={isPlan ? 'plan' : undefined}
              aria-label={isPlan ? t.label : undefined}
              aria-current={isCurrent(t.path) ? 'page' : undefined}
              onClick={() => {
                if (isPlan) startPlanFlow();
                navigate(t.path);
              }}
            >
              {t.icon}
              {!isPlan && t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
