import React, { memo } from 'react';
import classNames from 'classnames';
import styles from './AnimatedBackground.module.css';

interface Shape {
    size: number;
    top: string;
    left: string;
    duration: number;
    delay: number;
    drift: string;
}

const shapes: Shape[] = [
    { size: 140, top: '8%', left: '6%', duration: 28, delay: 0, drift: styles.float_a },
    { size: 90, top: '22%', left: '78%', duration: 34, delay: 6, drift: styles.float_b },
    { size: 190, top: '58%', left: '12%', duration: 42, delay: 12, drift: styles.float_c },
    { size: 110, top: '70%', left: '64%', duration: 31, delay: 3, drift: styles.float_a },
    { size: 70, top: '38%', left: '44%', duration: 26, delay: 9, drift: styles.float_b },
    { size: 160, top: '82%', left: '86%', duration: 38, delay: 15, drift: styles.float_c },
    { size: 80, top: '12%', left: '52%', duration: 33, delay: 18, drift: styles.float_b },
];

const AnimatedBackground = () => (
    <div aria-hidden className={classNames(styles.backdrop, 'pointer-events-none fixed inset-0 z-0')}>
        <div className={styles.iso_grid} />
        <div className={classNames(styles.glow, styles.glow_primary, '-left-40 -top-40 h-[32rem] w-[32rem]')} />
        <div className={classNames(styles.glow, styles.glow_accent, 'right-[-14rem] top-1/3 h-[28rem] w-[28rem]')} />
        {shapes.map((shape, index) => (
            <div
                key={index}
                className={classNames(styles.square, shape.drift)}
                style={{
                    top: shape.top,
                    left: shape.left,
                    width: `${shape.size}px`,
                    height: `${shape.size}px`,
                    animationDuration: `${shape.duration}s`,
                    animationDelay: `-${shape.delay}s`,
                }}
            />
        ))}
        <div className={styles.vignette} />
    </div>
);

export default memo(AnimatedBackground);
