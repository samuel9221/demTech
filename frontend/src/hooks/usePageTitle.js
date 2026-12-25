import { useEffect } from 'react';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | DeMenta Technologies` : 'DeMenta Technologies | Technology Solutions in Uganda';
  }, [title]);
}
