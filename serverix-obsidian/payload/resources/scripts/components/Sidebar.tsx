import React, { createContext, useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faChevronLeft, faSignOutAlt, faTimes } from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import classNames from 'classnames';
import { ApplicationStore } from '@/state';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import Avatar from '@/components/Avatar';
import { useTheme } from '@/theme/ThemeProvider';

export const SIDEBAR_WIDTH = '17rem';
export const SIDEBAR_COLLAPSED_WIDTH = '5rem';

const SidebarContext = createContext<{ collapsed: boolean; onNavigate?: () => void }>({ collapsed: false });

interface LinkProps {
    to: string;
    label: string;
    icon: IconDefinition;
    exact?: boolean;
    external?: boolean;
}

export function SidebarLink({ to, label, icon, exact, external }: LinkProps) {
    const { collapsed, onNavigate } = useContext(SidebarContext);
    const className = classNames('sx-nav-link', collapsed ? 'justify-center px-0' : 'px-3');

    const body = (
        <>
            <span className={'sx-nav-marker'} />
            <FontAwesomeIcon icon={icon} className={'h-4 w-4 shrink-0'} />
            {!collapsed && <span className={'ml-3 truncate'}>{label}</span>}
        </>
    );

    return (
        <Tooltip placement={'right'} content={label} disabled={!collapsed}>
            {external ? (
                <a href={to} target={'_blank'} rel={'noreferrer'} className={className} onClick={onNavigate}>
                    {body}
                </a>
            ) : (
                <NavLink to={to} exact={exact} activeClassName={'is-active'} className={className} onClick={onNavigate}>
                    {body}
                </NavLink>
            )}
        </Tooltip>
    );
}

export function SidebarSection({ label, children }: { label: string; children?: React.ReactNode }) {
    const { collapsed } = useContext(SidebarContext);

    return (
        <div className={'mt-6 first:mt-0'}>
            {collapsed ? (
                <div className={'mx-auto mb-3 h-px w-8 bg-white/10'} />
            ) : (
                <p className={'sx-eyebrow mb-2 truncate px-3'}>{label}</p>
            )}
            <div className={'space-y-1'}>{children}</div>
        </div>
    );
}

interface Props {
    collapsed: boolean;
    onLogout: () => void;
    onToggle?: () => void;
    onNavigate?: () => void;
    onClose?: () => void;
    children?: React.ReactNode;
}

export default function Sidebar({ collapsed, onLogout, onToggle, onNavigate, onClose, children }: Props) {
    const name = useStoreState((state: ApplicationStore) => state.settings.data!.name);
    const user = useStoreState((state: ApplicationStore) => state.user.data!);
    const { theme } = useTheme();

    return (
        <SidebarContext.Provider value={{ collapsed, onNavigate }}>
            {onToggle && (
                <button
                    type={'button'}
                    onClick={onToggle}
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    aria-expanded={!collapsed}
                    className={
                        'absolute -right-3 top-20 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-obsidian-800 text-white/50 shadow-lg transition-colors duration-200 hover:text-white'
                    }
                >
                    <FontAwesomeIcon
                        icon={faChevronLeft}
                        className={classNames('h-3 w-3 transition-transform duration-300', collapsed && 'rotate-180')}
                    />
                </button>
            )}
            <div className={'flex h-full flex-col gap-6 p-4'}>
                <div className={classNames('flex items-center gap-3', collapsed && 'justify-center')}>
                    <Link
                        to={'/'}
                        onClick={onNavigate}
                        className={classNames('flex min-w-0 items-center no-underline', !collapsed && 'gap-3 px-1')}
                    >
                        {theme.logo_url ? (
                            <img
                                src={theme.logo_url}
                                alt={name}
                                style={{
                                    height: theme.logo_height,
                                    maxWidth: theme.logo_max_width,
                                    objectFit: 'contain',
                                }}
                                className={'shrink-0'}
                            />
                        ) : (
                            <span
                                className={
                                    'sx-mark h-10 w-10 rounded-xl text-lg shadow-[0_0_22px_-6px] shadow-primary-500/90'
                                }
                            >
                                {name.charAt(0).toUpperCase() || 'P'}
                            </span>
                        )}
                        {!collapsed && (
                            <span className={'flex min-w-0 flex-col leading-tight'}>
                                <span className={'truncate text-sm font-semibold text-white'}>{name}</span>
                                <span className={'sx-eyebrow'}>Control Panel</span>
                            </span>
                        )}
                    </Link>
                    {onClose && (
                        <button
                            type={'button'}
                            onClick={onClose}
                            aria-label={'Close navigation'}
                            className={
                                'ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors duration-200 hover:text-white'
                            }
                        >
                            <FontAwesomeIcon icon={faTimes} className={'h-4 w-4'} />
                        </button>
                    )}
                </div>

                <nav className={'-mr-2 flex-1 overflow-y-auto pr-2'}>{children}</nav>

                <div className={'sx-card p-3'}>
                    <div className={classNames('flex items-center gap-3', collapsed && 'flex-col')}>
                        <Link
                            to={'/account'}
                            onClick={onNavigate}
                            aria-label={'Account settings'}
                            className={'block h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-primary-500/40'}
                        >
                            <Avatar.User size={36} />
                        </Link>
                        {!collapsed && (
                            <div className={'min-w-0 flex-1'}>
                                <p className={'truncate text-sm font-medium text-white'}>{user.username}</p>
                                <p className={'truncate text-xs text-white/40'}>{user.email}</p>
                            </div>
                        )}
                        <Tooltip placement={'right'} content={'Sign Out'}>
                            <button
                                type={'button'}
                                onClick={onLogout}
                                aria-label={'Sign out'}
                                className={
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/40 transition-colors duration-200 hover:bg-red-500/10 hover:text-red-400'
                                }
                            >
                                <FontAwesomeIcon icon={faSignOutAlt} className={'h-4 w-4'} />
                            </button>
                        </Tooltip>
                    </div>
                </div>
            </div>
        </SidebarContext.Provider>
    );
}
