import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ITerminalOptions, Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { SearchAddon } from 'xterm-addon-search';
import { SearchBarAddon } from 'xterm-addon-search-bar';
import { WebLinksAddon } from 'xterm-addon-web-links';
import { Unicode11Addon } from 'xterm-addon-unicode11';
import { ScrollDownHelperAddon } from '@/plugins/XtermScrollDownHelperAddon';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import { ServerContext } from '@/state/server';
import { usePermissions } from '@/plugins/usePermissions';
import { theme as th } from 'twin.macro';
import useEventListener from '@/plugins/useEventListener';
import { debounce } from 'debounce';
import { usePersistedState } from '@/plugins/usePersistedState';
import { SocketEvent, SocketRequest } from '@/components/server/events';
import { useTheme } from '@/theme/ThemeProvider';
import classNames from 'classnames';
import { ArrowsExpandIcon, ChevronDoubleRightIcon, TrashIcon, XIcon } from '@heroicons/react/solid';

import 'xterm/css/xterm.css';
import styles from './style.module.css';

const theme = {
    background: th`colors.black`.toString(),
    cursor: 'transparent',
    black: th`colors.black`.toString(),
    red: '#E54B4B',
    green: '#9ECE58',
    yellow: '#FAED70',
    blue: '#396FE2',
    magenta: '#BB80B3',
    cyan: '#2DDAFD',
    white: '#d0d0d0',
    brightBlack: 'rgba(255, 255, 255, 0.2)',
    brightRed: '#FF5370',
    brightGreen: '#C3E88D',
    brightYellow: '#FFCB6B',
    brightBlue: '#82AAFF',
    brightMagenta: '#C792EA',
    brightCyan: '#89DDFF',
    brightWhite: '#ffffff',
    selection: '#FAF089',
};

const FONT_FAMILIES = [
    { label: 'Mono', value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
    { label: 'Classic', value: '"Courier New", Courier, monospace' },
    { label: 'Rounded', value: '"IBM Plex Sans", system-ui, sans-serif' },
];

const terminalProps: ITerminalOptions = {
    disableStdin: true,
    cursorStyle: 'underline',
    allowTransparency: true,
    fontSize: 12,
    fontFamily: th('fontFamily.mono'),
    rows: 30,
    theme: theme,
};

export default () => {
    const ref = useRef<HTMLDivElement>(null);
    const terminal = useMemo(() => new Terminal({ ...terminalProps }), []);
    const fitAddon = useMemo(() => new FitAddon(), []);
    const searchAddon = useMemo(() => new SearchAddon(), []);
    const searchBar = useMemo(() => new SearchBarAddon({ searchAddon }), [searchAddon]);
    const webLinksAddon = useMemo(() => new WebLinksAddon(), []);
    const unicode11Addon = useMemo(() => new Unicode11Addon(), []);
    const scrollDownHelperAddon = useMemo(() => new ScrollDownHelperAddon(), []);
    const { connected, instance } = ServerContext.useStoreState((state) => state.socket);
    const [canSendCommands] = usePermissions(['control.console']);
    const serverId = ServerContext.useStoreState((state) => state.server.data!.id);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data!.isTransferring);
    const [history, setHistory] = usePersistedState<string[]>(`${serverId}:command_history`, []);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [fullscreen, setFullscreen] = useState(false);
    const [font, setFont] = usePersistedState<string>('console:font_family', FONT_FAMILIES[0].value);
    const node = ServerContext.useStoreState((state) => state.server.data!.node);
    const serverName = ServerContext.useStoreState((state) => state.server.data!.name);
    const { theme } = useTheme();

    const prompt = useMemo(
        () => (theme.terminal_prompt || '').trim() || `${serverName}~`,
        [theme.terminal_prompt, serverName]
    );
    const TERMINAL_PRELUDE = useMemo(() => `\u001b[1m\u001b[33m${prompt} \u001b[0m`, [prompt]);
    const allocation = ServerContext.useStoreState((state) => {
        const match = state.server.data!.allocations.find((allocation) => allocation.isDefault);

        return !match ? 'n/a' : `${match.alias || match.ip}:${match.port}`;
    });
    const zIndex = `
    .xterm-search-bar__addon {
        z-index: 10;
    }`;

    const writeLine = (line: string, prelude = false) =>
        terminal.writeln((prelude ? TERMINAL_PRELUDE : '') + line.replace(/(?:\r\n|\r|\n)$/im, '') + '\u001b[0m');

    const onTransferStatus = (status: string) => {
        switch (status) {
            case 'failure':
                terminal.writeln(TERMINAL_PRELUDE + 'Transfer has failed.\u001b[0m');
                return;
        }
    };

    const writeDaemonError = (line: string) =>
        terminal.writeln(
            TERMINAL_PRELUDE + '\u001b[1m\u001b[41m' + line.replace(/(?:\r\n|\r|\n)$/im, '') + '\u001b[0m'
        );

    const onPowerState = (state: string) =>
        terminal.writeln(TERMINAL_PRELUDE + 'Server marked as ' + state + '...\u001b[0m');

    const onCommandKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowUp') {
            const newIndex = Math.min(historyIndex + 1, history!.length - 1);

            setHistoryIndex(newIndex);
            e.currentTarget.value = history![newIndex] || '';

            e.preventDefault();
        }

        if (e.key === 'ArrowDown') {
            const newIndex = Math.max(historyIndex - 1, -1);

            setHistoryIndex(newIndex);
            e.currentTarget.value = history![newIndex] || '';
        }

        const command = e.currentTarget.value;
        if (e.key === 'Enter' && command.length > 0) {
            setHistory((prevHistory) => [command, ...prevHistory!].slice(0, 32));
            setHistoryIndex(-1);

            instance && instance.send('send command', command);
            e.currentTarget.value = '';
        }
    };

    useEffect(() => {
        if (connected && ref.current && !terminal.element) {
            terminal.loadAddon(fitAddon);
            terminal.loadAddon(searchAddon);
            terminal.loadAddon(searchBar);
            terminal.loadAddon(webLinksAddon);
            terminal.loadAddon(unicode11Addon);
            terminal.loadAddon(scrollDownHelperAddon);

            terminal.open(ref.current);

            terminal.unicode.activeVersion = '11';

            fitAddon.fit();
            searchBar.addNewStyle(zIndex);

            terminal.attachCustomKeyEventHandler((e: KeyboardEvent) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                    document.execCommand('copy');
                    return false;
                } else if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                    e.preventDefault();
                    searchBar.show();
                    return false;
                } else if (e.key === 'Escape') {
                    searchBar.hidden();
                }
                return true;
            });
        }
    }, [terminal, connected]);

    useEventListener(
        'resize',
        debounce(() => {
            if (terminal.element) {
                fitAddon.fit();
            }
        }, 100)
    );

    useEffect(() => {
        if (!font) return;

        terminal.setOption('fontFamily', font);

        if (terminal.element) {
            fitAddon.fit();
        }
    }, [font, terminal, fitAddon]);

    useEffect(() => {
        if (!terminal.element) return;

        const timeout = window.setTimeout(() => fitAddon.fit(), 120);

        return () => window.clearTimeout(timeout);
    }, [fullscreen, terminal, fitAddon]);

    useEffect(() => {
        const listeners: Record<string, (s: string) => void> = {
            [SocketEvent.STATUS]: onPowerState,
            [SocketEvent.CONSOLE_OUTPUT]: writeLine,
            [SocketEvent.INSTALL_OUTPUT]: writeLine,
            [SocketEvent.TRANSFER_LOGS]: writeLine,
            [SocketEvent.TRANSFER_STATUS]: onTransferStatus,
            [SocketEvent.DAEMON_MESSAGE]: (line) => writeLine(line, true),
            [SocketEvent.DAEMON_ERROR]: writeDaemonError,
        };

        if (connected && instance) {
            if (!isTransferring) {
                terminal.clear();
            }

            Object.keys(listeners).forEach((key: string) => {
                instance.addListener(key, listeners[key]);
            });
            instance.send(SocketRequest.SEND_LOGS);
        }

        return () => {
            if (instance) {
                Object.keys(listeners).forEach((key: string) => {
                    instance.removeListener(key, listeners[key]);
                });
            }
        };
    }, [connected, instance]);

    return (
        <div className={classNames(styles.terminal, fullscreen ? styles.fullscreen : 'relative')}>
            <SpinnerOverlay visible={!connected} size={'large'} />
            <div className={styles.frame}>
                <div className={styles.header}>
                    <div className={'flex flex-shrink-0 items-center gap-1.5'}>
                        <span className={classNames(styles.dot, 'bg-red-500/80')} />
                        <span className={classNames(styles.dot, 'bg-amber-400/80')} />
                        <span className={classNames(styles.dot, 'bg-emerald-500/80')} />
                    </div>
                    <div className={'flex min-w-0 flex-1 items-center justify-center gap-2'}>
                        <span className={styles.badge_prompt}>{prompt}</span>
                        <span className={classNames(styles.badge, 'hidden sm:block')}>{allocation}</span>
                        <span className={classNames(styles.badge, 'hidden lg:block')}>{node}</span>
                    </div>
                    <div className={'flex flex-shrink-0 items-center gap-1'}>
                        <select
                            value={font}
                            aria-label={'Terminal font'}
                            className={classNames(styles.font_select, 'hidden sm:block')}
                            onChange={(e) => setFont(e.currentTarget.value)}
                        >
                            {FONT_FAMILIES.map((family) => (
                                <option key={family.label} value={family.value}>
                                    {family.label}
                                </option>
                            ))}
                        </select>
                        <button
                            type={'button'}
                            title={'Clear console'}
                            aria-label={'Clear console'}
                            className={styles.header_button}
                            onClick={() => terminal.clear()}
                        >
                            <TrashIcon className={'h-4 w-4'} />
                        </button>
                        <button
                            type={'button'}
                            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                            className={styles.header_button}
                            onClick={() => setFullscreen((value) => !value)}
                        >
                            {fullscreen ? <XIcon className={'h-4 w-4'} /> : <ArrowsExpandIcon className={'h-4 w-4'} />}
                        </button>
                    </div>
                </div>
                <div className={styles.container}>
                    <div className={'h-full'} ref={ref} />
                </div>
                {canSendCommands && (
                    <div className={'relative'}>
                        <input
                            className={classNames('peer', styles.command_input)}
                            type={'text'}
                            placeholder={'Type a command...'}
                            aria-label={'Console command input.'}
                            disabled={!instance || !connected}
                            onKeyDown={onCommandKey}
                            autoCorrect={'off'}
                            autoCapitalize={'none'}
                        />
                        <div
                            className={classNames(
                                'text-white/40 peer-focus:text-primary-300 peer-focus:animate-pulse',
                                styles.command_icon
                            )}
                        >
                            <ChevronDoubleRightIcon className={'h-4 w-4'} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
