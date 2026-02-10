/**
 * Redux Provider
 * Wraps the application with Redux store
 */

'use client';

import { Provider } from 'react-redux';
import { store } from '@/lib/redux/store';

export function ReduxProvider({ children }: { children: React.ReactNode }) {
    return <Provider store={store}>{children}</Provider>;
}
