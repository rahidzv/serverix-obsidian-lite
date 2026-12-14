import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { faLayerGroup } from '@fortawesome/free-solid-svg-icons';
import http from '@/api/http';
import { usePersistedState } from '@/plugins/usePersistedState';
import useEventListener from '@/plugins/useEventListener';
import Sidebar, { SidebarLink, SidebarSection, SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from '@/components/Sidebar';
import NavigationBar from '@/components/NavigationBar';
import SearchModal from '@/components/dashboard/search/SearchModal';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import AnimatedBackground from '@/components/elements/AnimatedBackground';

function useSidebarWidth(collapsed: boolean) {
    useLayoutEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--pt-sidebar-width', collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH);

        return () => {
            root.style.removeProperty('--pt-sidebar-width');
        };
    }, [collapsed]);
}

function useScrollLock(locked: boolean) {
    useEffect(() => {
        if (!locked) return;

        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previous;
        };
    }, [locked]);
}

interface Props {
    title?: string;
    navigation?: React.ReactNode;
    children?: React.ReactNode;
}

export default function AppShell({ title, navigation, children }: Props) {
    const history = useHistory();
    const [collapsedPref, setCollapsed] = usePersistedState<boolean>('pterodactyl:sidebar_collapsed', false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const collapsed = collapsedPref === true;

    useSidebarWidth(collapsed);
    useScrollLock(drawerOpen);

    useEffect(() => history.listen(() => setDrawerOpen(false)), [history]);

    useEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Escape') setDrawerOpen(false);

        const tag = (e.target as HTMLElement).tagName?.toLowerCase() ?? 'input';
        if (tag === 'input' || tag === 'textarea') return;

        if (!searchOpen && e.metaKey && e.key === '/') setSearchOpen(true);
    });

    const logout = () => {
        setLoggingOut(true);
        http.post('/auth/logout').finally(() => window.location.assign('/'));
    };

    const menu = (
        <>
            <SidebarSection label={'Menu'}>
                <SidebarLink to={'/'} label={'Dashboard'} icon={faLayerGroup} exact />
            </SidebarSection>
            {navigation}
        </>
    );

    return (
        <>
            <SpinnerOverlay visible={loggingOut} />
            {searchOpen && <SearchModal appear visible={searchOpen} onDismissed={() => setSearchOpen(false)} />}

            <AnimatedBackground />

            <aside
                style={{ width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH }}
                className={
                    'fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-obsidian-850/70 backdrop-blur-xl transition-all duration-300 ease-out md:block'
                }
            >
                <Sidebar collapsed={collapsed} onLogout={logout} onToggle={() => setCollapsed((value) => !value)}>
                    {menu}
                </Sidebar>
            </aside>

            <AnimatePresence>
                {drawerOpen && (
                    <>
                        <motion.div
                            key={'drawer-backdrop'}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setDrawerOpen(false)}
                            className={'fixed inset-0 z-40 bg-obsidian-950/80 backdrop-blur-sm md:hidden'}
                        />
                        <motion.aside
                            key={'drawer'}
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
                            className={
                                'fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-obsidian-850 md:hidden'
                            }
                        >
                            <Sidebar
                                collapsed={false}
                                onLogout={logout}
                                onNavigate={() => setDrawerOpen(false)}
                                onClose={() => setDrawerOpen(false)}
                            >
                                {menu}
                            </Sidebar>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            <div
                className={
                    'relative z-10 flex min-h-screen min-w-0 flex-col overflow-x-clip transition-all duration-300 ease-out md:pl-[var(--pt-sidebar-width,17rem)]'
                }
            >
                <NavigationBar
                    title={title}
                    onOpenNavigation={() => setDrawerOpen(true)}
                    onSearch={() => setSearchOpen(true)}
                />
                <main className={'flex-1'}>{children}</main>
            </div>
        </>
    );
}
