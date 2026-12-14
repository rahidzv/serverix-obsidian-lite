import React, { useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { resetTheme, ThemeResponse, themeErrorToHuman, updateTheme, uploadLogo } from '@/api/admin/theme';
import { applyTheme, normalizeHex, PanelTheme, presets } from '@/theme/palette';

function ColorField({ name, value, onChange }: { name: string; value: string; onChange: (hex: string) => void }) {
    return (
        <div>
            <span className={'sx-eyebrow block'}>{name}</span>
            <div className={'mt-2 flex items-center gap-3'}>
                <input
                    type={'color'}
                    value={value}
                    onChange={(e) => onChange(e.currentTarget.value.toUpperCase())}
                    aria-label={`${name} picker`}
                    className={'h-10 w-14 cursor-pointer rounded-lg border border-white/10 bg-transparent p-1'}
                />
                <input
                    type={'text'}
                    value={value}
                    spellCheck={false}
                    onChange={(e) => onChange(e.currentTarget.value.toUpperCase())}
                    onBlur={(e) => onChange(normalizeHex(e.currentTarget.value, value))}
                    className={'sx-field font-mono uppercase'}
                />
            </div>
        </div>
    );
}

const px = (value: string, fallback: number) => parseInt(value, 10) || fallback;

export default function ThemeSettings({ initial, defaults }: { initial: PanelTheme; defaults: PanelTheme }) {
    const [theme, setTheme] = useState(initial);
    const [saved, setSaved] = useState(initial);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
    const [dragging, setDragging] = useState(false);
    const picker = useRef<HTMLInputElement>(null);

    useLayoutEffect(() => applyTheme(theme), [theme]);

    const dirty = JSON.stringify(theme) !== JSON.stringify(saved);

    const edit = (patch: Partial<PanelTheme>) => {
        setNotice(null);
        setTheme((current) => ({ ...current, ...patch }));
    };

    const commit = (request: Promise<ThemeResponse>, success: string) => {
        setBusy(true);
        setNotice(null);

        request
            .then(({ theme: stored }) => {
                setTheme(stored);
                setSaved(stored);
                setNotice({ ok: true, text: success });
            })
            .catch((error) => setNotice({ ok: false, text: themeErrorToHuman(error) }))
            .then(() => setBusy(false));
    };

    const save = () =>
        commit(
            updateTheme({
                ...theme,
                primary_color: normalizeHex(theme.primary_color, defaults.primary_color),
                accent_color: normalizeHex(theme.accent_color, defaults.accent_color),
            }),
            'Theme saved. Clients will see it on their next page load.'
        );

    const upload = (file?: File) => file && commit(uploadLogo(file), `Uploaded ${file.name}.`);

    return (
        <div
            className={
                'w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-white/10 bg-obsidian-850/80 p-6 text-white backdrop-blur-xl'
            }
        >
            <div className={'flex flex-wrap items-start justify-between gap-4'}>
                <div>
                    <h2 className={'text-xl font-semibold text-white'}>Theme Customizer</h2>
                    <p className={'mt-1 text-sm text-white/50'}>
                        Colors are stored in the database and injected into every page, so changes apply across the
                        whole client area.
                    </p>
                </div>
                <div className={'flex items-center gap-2'}>
                    <button
                        type={'button'}
                        onClick={() => commit(resetTheme(), 'Theme restored to the shipped defaults.')}
                        disabled={busy}
                        className={
                            'rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition-colors duration-150 hover:text-white disabled:cursor-not-allowed disabled:opacity-50'
                        }
                    >
                        Reset to Default
                    </button>
                    <button
                        type={'button'}
                        onClick={save}
                        disabled={busy || !dirty}
                        className={
                            'rounded-xl border-0 bg-gradient-to-r from-primary-600 to-accent-600 px-5 py-2 text-sm font-semibold text-white transition-opacity duration-150 disabled:cursor-not-allowed disabled:opacity-50'
                        }
                    >
                        {busy ? 'Saving…' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {notice && (
                <div
                    className={classNames(
                        'mt-4 rounded-xl border px-4 py-3 text-sm',
                        notice.ok
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                            : 'border-red-500/30 bg-red-500/10 text-red-200'
                    )}
                >
                    {notice.text}
                </div>
            )}

            <div className={'mt-6 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'}>
                <div className={'min-w-0 space-y-5'}>
                    <div className={'sx-card min-w-0 p-5'}>
                        <span className={'sx-eyebrow block'}>Color Scheme Presets</span>
                        <div className={'mt-3 grid gap-2 sm:grid-cols-2'}>
                            {presets.map((preset) => (
                                <button
                                    key={preset.name}
                                    type={'button'}
                                    title={preset.description}
                                    onClick={() => edit({ ...preset.theme, logo_url: theme.logo_url })}
                                    className={classNames(
                                        'flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors duration-150',
                                        preset.theme.primary_color === theme.primary_color &&
                                            preset.theme.accent_color === theme.accent_color
                                            ? 'border-primary-500/60 bg-primary-500/15 text-white'
                                            : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
                                    )}
                                >
                                    <span className={'flex items-center gap-1'}>
                                        {[preset.theme.primary_color, preset.theme.accent_color].map((hex) => (
                                            <span
                                                key={hex}
                                                className={'h-4 w-4 rounded-full border border-white/20'}
                                                style={{ backgroundColor: hex }}
                                            />
                                        ))}
                                    </span>
                                    <span className={'truncate font-medium'}>{preset.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={'sx-card space-y-4 p-5'}>
                        <ColorField
                            name={'Primary Color'}
                            value={theme.primary_color}
                            onChange={(primary_color) => edit({ primary_color })}
                        />
                        <ColorField
                            name={'Secondary / Accent Color'}
                            value={theme.accent_color}
                            onChange={(accent_color) => edit({ accent_color })}
                        />
                        <div>
                            <div className={'flex items-center justify-between'}>
                                <span className={'sx-eyebrow'}>Background Darkness</span>
                                <span className={'text-xs text-white/40'}>{theme.dark_mode_level}</span>
                            </div>
                            <input
                                type={'range'}
                                min={0}
                                max={100}
                                value={theme.dark_mode_level}
                                onChange={(e) => edit({ dark_mode_level: Number(e.currentTarget.value) })}
                                className={'mt-3 w-full cursor-pointer accent-primary-500'}
                            />
                            <p className={'mt-1 text-xs text-white/30'}>
                                Lower values push the surfaces towards pure black, higher values lift them to charcoal.
                            </p>
                        </div>
                        <div>
                            <span className={'sx-eyebrow block'}>Terminal Shell Name / Prompt</span>
                            <input
                                type={'text'}
                                value={theme.terminal_prompt}
                                maxLength={32}
                                spellCheck={false}
                                placeholder={'serverix@cloud~'}
                                onChange={(e) => edit({ terminal_prompt: e.currentTarget.value })}
                                className={'sx-field mt-2 font-mono'}
                            />
                            <p className={'mt-1 text-xs text-white/30'}>
                                Replaces the <span className={'font-mono text-white/50'}>container@pterodactyl~</span>{' '}
                                prefix in every server console.
                            </p>
                        </div>
                        <div>
                            <span className={'sx-eyebrow block'}>Logo</span>
                            <div
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setDragging(true);
                                }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setDragging(false);
                                    upload(e.dataTransfer.files[0]);
                                }}
                                onClick={() => picker.current?.click()}
                                className={classNames(
                                    'mt-2 flex cursor-pointer items-center gap-4 rounded-xl border border-dashed px-4 py-4 transition-colors duration-150',
                                    dragging
                                        ? 'border-primary-500/60 bg-primary-500/10'
                                        : 'border-white/15 bg-black/20 hover:border-primary-500/40'
                                )}
                            >
                                {theme.logo_url ? (
                                    <img
                                        src={theme.logo_url}
                                        alt={'Current logo'}
                                        style={{
                                            height: theme.logo_height,
                                            maxWidth: theme.logo_max_width,
                                            objectFit: 'contain',
                                        }}
                                        className={'flex-none'}
                                    />
                                ) : (
                                    <span className={'sx-mark h-9 w-9 rounded-lg text-sm'}>P</span>
                                )}
                                <div className={'min-w-0'}>
                                    <p className={'text-sm text-white/70'}>Drop an image here, or click to browse</p>
                                    <p className={'mt-0.5 text-xs text-white/30'}>
                                        PNG, JPG, SVG, WEBP, GIF or ICO up to 2 MB
                                    </p>
                                </div>
                            </div>
                            <input
                                ref={picker}
                                type={'file'}
                                className={'hidden'}
                                accept={'.png,.jpg,.jpeg,.svg,.webp,.gif,.ico'}
                                onChange={(e) => {
                                    upload(e.currentTarget.files?.[0]);
                                    e.currentTarget.value = '';
                                }}
                            />
                            <div className={'mt-3 grid grid-cols-2 gap-3'}>
                                <label>
                                    <span className={'sx-eyebrow block'}>Logo Height (px)</span>
                                    <input
                                        type={'number'}
                                        min={8}
                                        max={200}
                                        value={px(theme.logo_height, 36)}
                                        onChange={(e) => edit({ logo_height: `${e.currentTarget.value}px` })}
                                        className={'sx-field mt-2'}
                                    />
                                </label>
                                <label>
                                    <span className={'sx-eyebrow block'}>Max Logo Width (px)</span>
                                    <input
                                        type={'number'}
                                        min={16}
                                        max={640}
                                        value={px(theme.logo_max_width, 180)}
                                        onChange={(e) => edit({ logo_max_width: `${e.currentTarget.value}px` })}
                                        className={'sx-field mt-2'}
                                    />
                                </label>
                            </div>
                            <span className={'sx-eyebrow mt-3 block'}>Logo URL</span>
                            <input
                                type={'text'}
                                value={theme.logo_url}
                                placeholder={'/assets/branding/logo.png'}
                                onChange={(e) => edit({ logo_url: e.currentTarget.value })}
                                className={'sx-field mt-2'}
                            />
                            <p className={'mt-1 text-xs text-white/30'}>
                                Set by the uploader, or point it at an existing file. Leave empty for the lettered
                                badge.
                            </p>
                        </div>
                    </div>
                </div>

                <div className={'sx-card min-w-0 p-5'}>
                    <span className={'sx-eyebrow block'}>Live Preview</span>
                    <div className={'mt-3 rounded-2xl border border-white/10 bg-obsidian-900 p-4'}>
                        <div className={'flex items-center gap-3'}>
                            {theme.logo_url ? (
                                <img
                                    src={theme.logo_url}
                                    alt={'Panel logo'}
                                    className={'h-10 w-10 rounded-xl object-contain'}
                                />
                            ) : (
                                <span className={'sx-mark h-10 w-10 rounded-xl text-lg'}>P</span>
                            )}
                            <div>
                                <p className={'text-sm font-semibold text-white'}>Server Dashboard</p>
                                <p className={'text-xs text-white/40'}>Preview of the client interface</p>
                            </div>
                        </div>

                        <div className={'mt-4 space-y-1'}>
                            <div
                                className={
                                    'flex items-center gap-3 rounded-xl border border-white/10 bg-gradient-to-r from-primary-600/30 to-accent-600/10 px-3 py-2 text-sm text-white'
                                }
                            >
                                <span className={'h-1.5 w-1.5 rounded-full bg-primary-400'} />
                                Console
                            </div>
                            <div className={'flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/50'}>
                                <span className={'h-1.5 w-1.5 rounded-full bg-white/20'} />
                                Files
                            </div>
                        </div>

                        <div className={'mt-4 flex flex-wrap items-center gap-2'}>
                            <span
                                className={
                                    'rounded-lg bg-gradient-to-r from-primary-600 to-accent-600 px-3 py-1.5 text-xs font-semibold text-white'
                                }
                            >
                                Primary
                            </span>
                            <span
                                className={
                                    'rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70'
                                }
                            >
                                Secondary
                            </span>
                            <span
                                className={
                                    'rounded-full bg-primary-500/20 px-2.5 py-1 text-[0.65rem] font-medium text-primary-200'
                                }
                            >
                                Running
                            </span>
                            <span
                                className={
                                    'rounded-full bg-accent-500/20 px-2.5 py-1 text-[0.65rem] font-medium text-accent-200'
                                }
                            >
                                Accent
                            </span>
                        </div>

                        <input readOnly value={'server-01.example.com'} className={'sx-field mt-4'} />

                        <div className={'mt-4'}>
                            <div className={'flex items-center justify-between text-xs text-white/40'}>
                                <span>Memory</span>
                                <span>1.2 GB / 4 GB</span>
                            </div>
                            <div className={'mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10'}>
                                <div
                                    className={
                                        'h-full w-1/3 rounded-full bg-gradient-to-r from-primary-500 to-accent-500'
                                    }
                                />
                            </div>
                        </div>
                    </div>
                    <p className={'mt-3 text-xs text-white/30'}>
                        The preview updates the same CSS variables the client area uses, so what you see here is exactly
                        what gets rendered once saved.
                    </p>
                </div>
            </div>
        </div>
    );
}
