import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';
import useSWR from 'swr';
import classNames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faHdd, faLayerGroup, faMemory, faMicrochip, faServer } from '@fortawesome/free-solid-svg-icons';
import { Server } from '@/api/server/getServer';
import getServers from '@/api/getServers';
import { PaginatedResult } from '@/api/http';
import ServerRow from '@/components/dashboard/ServerRow';
import PageContentBlock from '@/components/elements/PageContentBlock';
import Pagination from '@/components/elements/Pagination';
import useFlash from '@/plugins/useFlash';
import { usePersistedState } from '@/plugins/usePersistedState';
import { bytesToString, mbToBytes } from '@/lib/formatters';

interface StatProps {
    icon: IconDefinition;
    label: string;
    value: string;
    caption: string;
}

const Stat = ({ icon, label, value, caption }: StatProps) => (
    <div className={'sx-card p-4'}>
        <div className={'flex items-center justify-between'}>
            <span className={'sx-eyebrow'}>{label}</span>
            <span className={'sx-tile h-8 w-8 rounded-lg'}>
                <FontAwesomeIcon icon={icon} className={'h-3.5 w-3.5'} />
            </span>
        </div>
        <p className={'mt-3 text-2xl font-semibold text-white'}>{value}</p>
        <p className={'mt-1 text-xs text-white/40'}>{caption}</p>
    </div>
);

const DashboardContainer = () => {
    const { search } = useLocation();
    const defaultPage = Number(new URLSearchParams(search).get('page') || '1');

    const [page, setPage] = useState(!isNaN(defaultPage) && defaultPage > 0 ? defaultPage : 1);
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const uuid = useStoreState((state) => state.user.data!.uuid);
    const username = useStoreState((state) => state.user.data!.username);
    const rootAdmin = useStoreState((state) => state.user.data!.rootAdmin);
    const [showOnlyAdmin, setShowOnlyAdmin] = usePersistedState(`${uuid}:show_all_servers`, false);

    const { data: servers, error } = useSWR<PaginatedResult<Server>>(
        ['/api/client/servers', showOnlyAdmin && rootAdmin, page],
        () => getServers({ page, type: showOnlyAdmin && rootAdmin ? 'admin' : undefined })
    );

    useEffect(() => {
        setPage(1);
    }, [showOnlyAdmin]);

    useEffect(() => {
        if (!servers) return;
        if (servers.pagination.currentPage > 1 && !servers.items.length) {
            setPage(1);
        }
    }, [servers?.pagination.currentPage]);

    useEffect(() => {
        window.history.replaceState(null, document.title, `/${page <= 1 ? '' : `?page=${page}`}`);
    }, [page]);

    useEffect(() => {
        if (error) clearAndAddHttpError({ key: 'dashboard', error });
        if (!error) clearFlashes('dashboard');
    }, [error]);

    const allocated = useMemo(
        () =>
            (servers?.items || []).reduce(
                (totals, server) => ({
                    cpu: totals.cpu + server.limits.cpu,
                    memory: totals.memory + server.limits.memory,
                    disk: totals.disk + server.limits.disk,
                }),
                { cpu: 0, memory: 0, disk: 0 }
            ),
        [servers?.items]
    );

    const visible = servers?.items.length || 0;
    const caption = `Across ${visible} ${visible === 1 ? 'server' : 'servers'} on this page`;

    const total = servers?.pagination.total ?? 0;
    const summary = !servers
        ? 'Fetching the servers linked to your account.'
        : showOnlyAdmin
        ? `Showing ${total} servers owned by other users.`
        : `You have access to ${total} ${total === 1 ? 'server' : 'servers'} on this panel.`;

    const toggleClasses = (active: boolean) =>
        classNames(
            'rounded-lg px-4 py-1.5 text-xs font-medium transition-all duration-200',
            active
                ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-[0_0_18px_-6px] shadow-accent-600/90'
                : 'text-white/50 hover:text-white'
        );

    return (
        <PageContentBlock title={'Dashboard'} showFlashKey={'dashboard'}>
            <div className={'sx-card relative overflow-hidden rounded-3xl p-6 sm:p-8'}>
                <div
                    className={
                        'pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-primary-600/20 blur-3xl'
                    }
                />
                <div className={'relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'}>
                    <div>
                        <p
                            className={
                                'text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary-700 dark:text-primary-300'
                            }
                        >
                            Dashboard
                        </p>
                        <h1 className={'mt-2 text-2xl font-semibold text-white sm:text-3xl'}>
                            Welcome back,{' '}
                            <span
                                className={
                                    'bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent dark:from-primary-400 dark:to-accent-400'
                                }
                            >
                                {username}
                            </span>
                        </h1>
                        <p className={'mt-2 max-w-xl text-sm text-white/50'}>{summary}</p>
                    </div>
                    {rootAdmin && (
                        <div className={'sx-card inline-flex rounded-xl p-1'}>
                            <button
                                type={'button'}
                                onClick={() => setShowOnlyAdmin(false)}
                                className={toggleClasses(!showOnlyAdmin)}
                            >
                                My Servers
                            </button>
                            <button
                                type={'button'}
                                onClick={() => setShowOnlyAdmin(true)}
                                className={toggleClasses(!!showOnlyAdmin)}
                            >
                                Other Servers
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {!!servers && (
                <div className={'mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4'}>
                    <Stat
                        icon={faLayerGroup}
                        label={'Servers'}
                        value={String(servers.pagination.total)}
                        caption={`Page ${servers.pagination.currentPage} of ${Math.max(
                            servers.pagination.totalPages,
                            1
                        )}`}
                    />
                    <Stat
                        icon={faMicrochip}
                        label={'CPU'}
                        value={allocated.cpu === 0 ? 'Unlimited' : `${allocated.cpu} %`}
                        caption={caption}
                    />
                    <Stat
                        icon={faMemory}
                        label={'Memory'}
                        value={allocated.memory === 0 ? 'Unlimited' : bytesToString(mbToBytes(allocated.memory))}
                        caption={caption}
                    />
                    <Stat
                        icon={faHdd}
                        label={'Disk'}
                        value={allocated.disk === 0 ? 'Unlimited' : bytesToString(mbToBytes(allocated.disk))}
                        caption={caption}
                    />
                </div>
            )}

            <div className={'mt-6'}>
                {!servers ? (
                    <div className={'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'}>
                        {[0, 1, 2, 3, 4, 5].map((key) => (
                            <div key={key} className={'sx-card h-52 animate-pulse'} />
                        ))}
                    </div>
                ) : (
                    <Pagination data={servers} onPageSelect={setPage}>
                        {({ items }) =>
                            items.length > 0 ? (
                                <div className={'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'}>
                                    {items.map((server) => (
                                        <ServerRow key={server.uuid} server={server} />
                                    ))}
                                </div>
                            ) : (
                                <div className={'sx-card border-dashed px-6 py-14 text-center'}>
                                    <span className={'sx-tile mx-auto h-12 w-12 rounded-2xl'}>
                                        <FontAwesomeIcon icon={faServer} className={'h-5 w-5'} />
                                    </span>
                                    <p className={'mt-4 text-sm text-white/50'}>
                                        {showOnlyAdmin
                                            ? 'There are no other servers to display.'
                                            : 'There are no servers associated with your account.'}
                                    </p>
                                </div>
                            )
                        }
                    </Pagination>
                )}
            </div>
        </PageContentBlock>
    );
};

export default DashboardContainer;
