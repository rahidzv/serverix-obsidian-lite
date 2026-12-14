import React, { memo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import isEqual from 'react-fast-compare';
import classNames from 'classnames';

interface Props {
    icon?: IconProp;
    title: string | React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

const TitledGreyBox = ({ icon, title, children, className }: Props) => (
    <div
        className={classNames(
            'overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md',
            className
        )}
    >
        <div className={'border-b border-white/10 bg-white/5 px-4 py-3'}>
            {typeof title === 'string' ? (
                <p className={'text-xs font-semibold uppercase tracking-wider text-white/70'}>
                    {icon && (
                        <FontAwesomeIcon
                            icon={icon}
                            className={'mr-2 h-3 w-3 text-primary-600 dark:text-primary-300'}
                        />
                    )}
                    {title}
                </p>
            ) : (
                title
            )}
        </div>
        <div className={'p-4'}>{children}</div>
    </div>
);

export default memo(TitledGreyBox, isEqual);
