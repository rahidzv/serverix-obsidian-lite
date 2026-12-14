import React from 'react';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
    faBars,
    faHistory,
    faKey,
    faMoon,
    faSearch,
    faShieldAlt,
    faSun,
    faUser,
} from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import classNames from 'classnames';
import { ApplicationStore } from '@/state';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import { useTheme } from '@/theme/ThemeProvider';

function HeaderLink({ to, label, icon, exact }: { to: string; label: string; icon: IconDefinition; exact?: boolean }) {
    return (
        <Tooltip placement={'bottom'} content={label}>
            <NavLink to={to} exact={exact} aria-label={label} activeClassName={'is-active'} className={'sx-action'}>
                <FontAwesomeIcon icon={icon} className={'h-4 w-4'} />
            </NavLink>
        </Tooltip>
    );
}

interface Props {
    title?: string;
    onOpenNavigation: () => void;
    onSearch: () => void;
}

export default function NavigationBar({ title, onOpenNavigation, onSearch }: Props) {
    const rootAdmin = useStoreState((state: ApplicationStore) => state.user.data!.rootAdmin);
    const { mode, toggleMode } = useTheme();

    return (
        <header
            className={
                'sticky top-0 z-30 flex h-16 w-full min-w-0 items-center gap-3 overflow-x-clip border-b border-white/10 bg-obsidian-900/70 px-4 backdrop-blur-xl sm:px-6'
            }
        >
            <button
                type={'button'}
                onClick={onOpenNavigation}
                aria-label={'Open navigation'}
                className={'sx-action border-white/10 md:hidden'}
            >
                <FontAwesomeIcon icon={faBars} className={'h-4 w-4'} />
            </button>

            {!!title && (
                <p className={'min-w-0 flex-1 truncate text-sm font-semibold text-white sm:text-base'}>{title}</p>
            )}

            <div className={classNames('flex flex-none items-center gap-1', !title && 'ml-auto')}>
                <button
                    type={'button'}
                    onClick={onSearch}
                    className={
                        'hidden flex-none items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2 pl-3 pr-2 text-xs text-white/40 transition-colors duration-150 hover:bg-white/10 hover:text-white sm:flex'
                    }
                >
                    <FontAwesomeIcon icon={faSearch} className={'h-3 w-3'} />
                    <span>Search servers</span>
                    <span className={'rounded-md border border-white/10 px-1.5 py-0.5 text-[0.6rem]'}>⌘ /</span>
                </button>
                <Tooltip placement={'bottom'} content={'Search'}>
                    <button
                        type={'button'}
                        onClick={onSearch}
                        aria-label={'Search servers'}
                        className={'sx-action sm:hidden'}
                    >
                        <FontAwesomeIcon icon={faSearch} className={'h-4 w-4'} />
                    </button>
                </Tooltip>

                <Tooltip
                    placement={'bottom'}
                    content={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                    <button
                        type={'button'}
                        onClick={toggleMode}
                        aria-label={'Toggle colour mode'}
                        className={'sx-action group'}
                    >
                        <FontAwesomeIcon
                            icon={mode === 'dark' ? faSun : faMoon}
                            className={
                                'h-4 w-4 transition-transform duration-300 ease-out group-hover:rotate-45 group-hover:scale-110'
                            }
                        />
                    </button>
                </Tooltip>

                <span className={'mx-1 h-6 w-px bg-white/10'} />

                <HeaderLink to={'/account/activity'} label={'Activity Logs'} icon={faHistory} />
                <HeaderLink to={'/account/api'} label={'API Credentials'} icon={faKey} />
                {rootAdmin && (
                    <Tooltip placement={'bottom'} content={'Admin Panel'}>
                        <a href={'/admin'} aria-label={'Admin Panel'} className={'sx-action'}>
                            <FontAwesomeIcon icon={faShieldAlt} className={'h-4 w-4'} />
                        </a>
                    </Tooltip>
                )}
                <HeaderLink to={'/account'} label={'Account'} icon={faUser} exact />
            </div>
        </header>
    );
}
