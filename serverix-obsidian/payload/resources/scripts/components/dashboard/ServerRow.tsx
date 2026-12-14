import React, { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faEthernet, faHdd, faMemory, faMicrochip, faServer } from '@fortawesome/free-solid-svg-icons';
import isEqual from 'react-fast-compare';
import classNames from 'classnames';
import { Server } from '@/api/server/getServer';
import getServerResourceUsage, { ServerPowerState, ServerStats } from '@/api/server/getServerResourceUsage';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';

const isAlarmState = (current: number, limit: number): boolean => limit > 0 && current / (limit * 1024 * 1024) >= 0.9;

const statusLabel = (server: Server, isSuspended: boolean): string | null => {
    if (isSuspended) return server.status === 'suspended' ? 'Suspended' : 'Connection Error';
    if (server.isNodeUnderMaintenance) return 'Under Maintenance';
    if (server.isTransferring) return 'Transferring';
    if (server.status === 'installing') return 'Installing';
    if (server.status === 'restoring_backup') return 'Restoring Backup';

    return server.status ? 'Unavailable' : null;
};

const powerStateColor = (status: ServerPowerState | undefined): string => {
    if (!status || status === 'offline') return 'bg-red-500';

    return status === 'running' ? 'bg-emerald-500' : 'bg-amber-500';
};

interface ResourceProps {
    icon: IconDefinition;
    label: string;
    value: string;
    limit: string;
    percent: number;
    alarm: boolean;
}

const Resource = ({ icon, label, value, limit, percent, alarm }: ResourceProps) => (
    <div>
        <div className={'flex items-center justify-between text-xs'}>
            <span className={'flex items-center gap-2 text-white/40'}>
                <FontAwesomeIcon icon={icon} className={'h-3 w-3'} />
                {label}
            </span>
            <span className={classNames('font-medium', alarm ? 'text-red-400' : 'text-white/70')}>
                {value}
                <span className={'text-white/30'}> / {limit}</span>
            </span>
        </div>
        <div className={'mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10'}>
            <div
                style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
                className={classNames(
                    'h-full rounded-full transition-all duration-500',
                    alarm ? 'bg-red-500' : 'bg-gradient-to-r from-primary-500 to-accent-500'
                )}
            />
        </div>
    </div>
);

type Timer = ReturnType<typeof setInterval>;

const ServerRow = ({ server, className }: { server: Server; className?: string }) => {
    const interval = useRef<Timer>(null) as React.MutableRefObject<Timer>;
    const [isSuspended, setIsSuspended] = useState(server.status === 'suspended');
    const [stats, setStats] = useState<ServerStats | null>(null);

    const getStats = () =>
        getServerResourceUsage(server.uuid)
            .then((data) => setStats(data))
            .catch((error) => console.error(error));

    useEffect(() => {
        setIsSuspended(stats?.isSuspended || server.status === 'suspended');
    }, [stats?.isSuspended, server.status]);

    useEffect(() => {
        if (isSuspended || server.isNodeUnderMaintenance) return;

        getStats().then(() => {
            interval.current = setInterval(() => getStats(), 30000);
        });

        return () => {
            interval.current && clearInterval(interval.current);
        };
    }, [isSuspended, server.isNodeUnderMaintenance]);

    const alarms = { cpu: false, memory: false, disk: false };
    if (stats) {
        alarms.cpu = server.limits.cpu === 0 ? false : stats.cpuUsagePercent >= server.limits.cpu * 0.9;
        alarms.memory = isAlarmState(stats.memoryUsageInBytes, server.limits.memory);
        alarms.disk = server.limits.disk === 0 ? false : isAlarmState(stats.diskUsageInBytes, server.limits.disk);
    }

    const diskLimit = server.limits.disk !== 0 ? bytesToString(mbToBytes(server.limits.disk)) : 'Unlimited';
    const memoryLimit = server.limits.memory !== 0 ? bytesToString(mbToBytes(server.limits.memory)) : 'Unlimited';
    const cpuLimit = server.limits.cpu !== 0 ? server.limits.cpu + ' %' : 'Unlimited';

    const unavailable = !stats || isSuspended || server.isNodeUnderMaintenance;
    const allocation = server.allocations
        .filter((allocation) => allocation.isDefault)
        .map((allocation) => `${allocation.alias || ip(allocation.ip)}:${allocation.port}`)
        .join(', ');

    const label = statusLabel(server, isSuspended);

    return (
        <Link
            to={`/server/${server.id}`}
            className={classNames(
                'sx-card group relative flex flex-col gap-4 overflow-hidden p-5 no-underline transition-all duration-200 hover:border-primary-500/40 dark:hover:bg-white/10',
                className
            )}
        >
            <div
                className={
                    'pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary-600/20 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100'
                }
            />
            <div className={'relative flex items-start gap-3'}>
                <span className={'sx-tile h-10 w-10 rounded-xl'}>
                    <FontAwesomeIcon icon={faServer} className={'h-4 w-4'} />
                </span>
                <div className={'min-w-0 flex-1'}>
                    <p className={'truncate text-base font-semibold text-white'}>{server.name}</p>
                    {!!server.description && (
                        <p className={'mt-0.5 line-clamp-2 text-xs text-white/40'}>{server.description}</p>
                    )}
                </div>
                {!unavailable && (
                    <span className={'flex shrink-0 items-center gap-2 rounded-full bg-white/5 px-2.5 py-1'}>
                        <span className={classNames('h-1.5 w-1.5 rounded-full', powerStateColor(stats?.status))} />
                        <span className={'text-[0.65rem] capitalize text-white/60'}>{stats?.status || 'offline'}</span>
                    </span>
                )}
            </div>

            {!!allocation && (
                <div className={'relative flex items-center gap-2 text-xs text-white/40'}>
                    <FontAwesomeIcon icon={faEthernet} className={'h-3 w-3'} />
                    <span className={'truncate'}>{allocation}</span>
                </div>
            )}

            <div className={'relative'}>
                {unavailable ? (
                    label ? (
                        <div
                            className={classNames(
                                'rounded-xl border px-3 py-2.5 text-center text-xs font-medium',
                                isSuspended
                                    ? 'border-red-500/30 bg-red-500/10 text-red-300'
                                    : server.isNodeUnderMaintenance
                                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                                    : 'border-white/10 bg-white/5 text-white/50'
                            )}
                        >
                            {label}
                        </div>
                    ) : (
                        <div className={'space-y-3'}>
                            {[0, 1, 2].map((key) => (
                                <div key={key} className={'h-1 w-full animate-pulse rounded-full bg-white/10'} />
                            ))}
                        </div>
                    )
                ) : (
                    <div className={'space-y-3'}>
                        <Resource
                            icon={faMicrochip}
                            label={'CPU'}
                            value={`${stats!.cpuUsagePercent.toFixed(2)} %`}
                            limit={cpuLimit}
                            percent={server.limits.cpu === 0 ? 0 : (stats!.cpuUsagePercent / server.limits.cpu) * 100}
                            alarm={alarms.cpu}
                        />
                        <Resource
                            icon={faMemory}
                            label={'Memory'}
                            value={bytesToString(stats!.memoryUsageInBytes)}
                            limit={memoryLimit}
                            percent={
                                server.limits.memory === 0
                                    ? 0
                                    : (stats!.memoryUsageInBytes / mbToBytes(server.limits.memory)) * 100
                            }
                            alarm={alarms.memory}
                        />
                        <Resource
                            icon={faHdd}
                            label={'Disk'}
                            value={bytesToString(stats!.diskUsageInBytes)}
                            limit={diskLimit}
                            percent={
                                server.limits.disk === 0
                                    ? 0
                                    : (stats!.diskUsageInBytes / mbToBytes(server.limits.disk)) * 100
                            }
                            alarm={alarms.disk}
                        />
                    </div>
                )}
            </div>
        </Link>
    );
};

export default memo(ServerRow, isEqual);
