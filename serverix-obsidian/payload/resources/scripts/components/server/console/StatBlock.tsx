import React from 'react';
import Icon from '@/components/elements/Icon';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import classNames from 'classnames';
import styles from './style.module.css';
import useFitText from 'use-fit-text';
import CopyOnClick from '@/components/elements/CopyOnClick';

export type StatIndicator = 'online' | 'idle' | 'offline';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    icon: IconDefinition;
    children: React.ReactNode;
    className?: string;
    indicator?: StatIndicator;
    progress?: number | null;
}

const progressTone = (value: number): string => {
    if (value >= 90) return 'bg-red-500';
    if (value >= 75) return 'bg-amber-400';

    return 'bg-emerald-400';
};

export default ({ title, copyOnClick, icon, className, indicator, progress, children }: StatBlockProps) => {
    const { fontSize, ref } = useFitText({ minFontSize: 8, maxFontSize: 500 });
    const value = typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : null;

    return (
        <CopyOnClick text={copyOnClick}>
            <div className={classNames(styles.stat_block, className)}>
                <div className={styles.icon}>
                    <Icon icon={icon} className={'text-primary-600 dark:text-primary-100'} />
                </div>
                <div className={'flex w-full min-w-0 flex-col justify-center'}>
                    <div className={'flex items-center gap-2'}>
                        {indicator && <span className={classNames(styles.indicator, styles[indicator])} />}
                        <p className={'truncate text-[0.65rem] font-semibold uppercase tracking-wider text-white/40'}>
                            {title}
                        </p>
                    </div>
                    <div
                        ref={ref}
                        className={'h-[1.75rem] w-full truncate font-semibold text-white'}
                        style={{ fontSize }}
                    >
                        {children}
                    </div>
                    {value !== null && (
                        <div className={styles.progress_track}>
                            <div
                                className={classNames(styles.progress_bar, progressTone(value))}
                                style={{ width: `${value}%` }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </CopyOnClick>
    );
};
