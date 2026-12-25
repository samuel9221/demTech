import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import { normService, normProduct, normProject, normMember, mergeSettings } from '../services/normalize.js';
import { site } from '../data/site.js';

const ContentContext = createContext(null);
const SLOW = { timeout: 60000 }; // a sleeping free-tier server can take a while to wake up

export function ContentProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', error: '', data: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: '' }));
    try {
      const [services, products, projects, team, settings] = await Promise.all([
        api('/services', SLOW), api('/products', SLOW), api('/portfolio', SLOW), api('/team', SLOW), api('/settings', SLOW),
      ]);
      setState({
        status: 'ready', error: '',
        data: {
          services: services.map(normService), products: products.map(normProduct),
          projects: projects.map(normProject), team: team.map(normMember), settings,
        },
      });
    } catch (err) {
      setState({ status: 'error', error: err.message, data: null });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const value = useMemo(() => ({
    status: state.status, error: state.error, reload: load,
    services: state.data?.services ?? [], products: state.data?.products ?? [],
    projects: state.data?.projects ?? [], team: state.data?.team ?? [],
    settings: mergeSettings(site, state.data?.settings),
  }), [state, load]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
