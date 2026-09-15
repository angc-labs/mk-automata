import * as React from 'react';

// gestiona la ruta activa del navegador mediante la api de historial
export function useRouter() {
  const [pathname, setPathname] = React.useState<string>(() => window.location.pathname);

  React.useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = React.useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
      setPathname(to);
    }
  }, []);

  return { pathname, navigate };
}
