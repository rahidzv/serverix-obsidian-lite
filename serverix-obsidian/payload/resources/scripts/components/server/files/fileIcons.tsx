import React from 'react';

export type FileGlyph = (props: { className?: string }) => JSX.Element;

function Svg({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <svg
            viewBox={'0 0 32 32'}
            className={className}
            shapeRendering={'geometricPrecision'}
            xmlns={'http://www.w3.org/2000/svg'}
            aria-hidden
            focusable={'false'}
        >
            {children}
        </svg>
    );
}

const PYTHON_BODY =
    'M16 3c-2.4 0-4.3.3-5.6.8-1.3.5-2 1.4-2 2.7v3.2h7.8v1.1H6.9c-1.5 0-2.7.8-3.5 2.3-.8 1.5-1.2 3.4-1.2 5.5 0 2.1.4 3.8 1.1 5.2.8 1.4 1.9 2.2 3.4 2.2h2.4v-3.8c0-1.6.5-2.9 1.6-3.9 1-1 2.3-1.5 3.9-1.5h5.5c1.3 0 2.4-.4 3.3-1.2.9-.9 1.3-2 1.3-3.3V6.5c0-1.2-.6-2.1-1.9-2.7C21.6 3.3 19.3 3 16 3zm-4.2 2.3c.4 0 .8.2 1 .5.3.2.4.6.4 1 0 .3-.1.7-.4.9-.2.3-.6.4-1 .4s-.7-.1-1-.4a1.3 1.3 0 01-.4-1c0-.4.1-.7.4-1 .3-.3.6-.4 1-.4z';

export const PythonIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path fill={'#3776AB'} d={PYTHON_BODY} />
        <path fill={'#FFD43B'} transform={'rotate(180 16 16)'} d={PYTHON_BODY} />
    </Svg>
);

const Badge = ({ fill, label, color }: { fill: string; label: string; color: string }) => (
    <>
        <rect x={2} y={2} width={28} height={28} rx={4} fill={fill} />
        <text
            x={16}
            y={22}
            textAnchor={'middle'}
            fontFamily={'Arial, Helvetica, sans-serif'}
            fontSize={13}
            fontWeight={700}
            letterSpacing={0.5}
            fill={color}
        >
            {label}
        </text>
    </>
);

export const JavascriptIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <Badge fill={'#F7DF1E'} label={'JS'} color={'#1E1E1E'} />
    </Svg>
);

export const TypescriptIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <Badge fill={'#3178C6'} label={'TS'} color={'#FFFFFF'} />
    </Svg>
);

export const PhpIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <ellipse cx={16} cy={16} rx={15} ry={9} fill={'#777BB4'} />
        <text
            x={16}
            y={20}
            textAnchor={'middle'}
            fontFamily={'Arial, Helvetica, sans-serif'}
            fontSize={11}
            fontWeight={700}
            fontStyle={'italic'}
            fill={'#FFFFFF'}
        >
            php
        </text>
    </Svg>
);

export const TerminalIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <rect x={2.5} y={5.5} width={27} height={21} rx={3} fill={'#1E1E1E'} stroke={'#4EAA25'} strokeWidth={2} />
        <path
            d={'M8 12l4.5 4-4.5 4'}
            fill={'none'}
            stroke={'#4EAA25'}
            strokeWidth={2.2}
            strokeLinecap={'round'}
            strokeLinejoin={'round'}
        />
        <path d={'M16 21h7'} stroke={'#4EAA25'} strokeWidth={2.2} strokeLinecap={'round'} />
    </Svg>
);

export const DockerIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <g fill={'#2496ED'}>
            <rect x={5} y={13} width={5} height={5} rx={0.6} />
            <rect x={11} y={13} width={5} height={5} rx={0.6} />
            <rect x={17} y={13} width={5} height={5} rx={0.6} />
            <rect x={11} y={7} width={5} height={5} rx={0.6} />
        </g>
        <path d={'M2 20h26c0 4.4-3.6 8-8 8H11c-5 0-9-3.6-9-8z'} fill={'#2496ED'} />
        <path d={'M24 13c1.6-1.1 3.4-1.1 5 0-.5 1.9-1.9 2.9-4 2.7'} fill={'#2496ED'} />
    </Svg>
);

export const GearIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <rect
                key={angle}
                x={14.4}
                y={2.5}
                width={3.2}
                height={6.5}
                rx={1}
                fill={'#22D3EE'}
                transform={`rotate(${angle} 16 16)`}
            />
        ))}
        <circle cx={16} cy={16} r={8.5} fill={'#22D3EE'} />
        <circle cx={16} cy={16} r={3.4} fill={'#10202A'} />
    </Svg>
);

export const DatabaseIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M6 8v16c0 2.3 4.5 4.2 10 4.2s10-1.9 10-4.2V8z'} fill={'#8B47E0'} />
        <ellipse cx={16} cy={8} rx={10} ry={4.2} fill={'#A855F7'} />
        <path d={'M6 15c0 2.3 4.5 4.2 10 4.2s10-1.9 10-4.2'} fill={'none'} stroke={'#5B21B6'} strokeWidth={1.4} />
    </Svg>
);

export const ArchiveIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M3 8a2 2 0 012-2h8l2.5 3H27a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2z'} fill={'#D97706'} />
        <rect x={13.5} y={6} width={5} height={19} fill={'#F59E0B'} />
        <g fill={'#78350F'}>
            <rect x={14.5} y={8} width={3} height={2} />
            <rect x={14.5} y={12} width={3} height={2} />
            <rect x={14.5} y={16} width={3} height={2} />
        </g>
        <rect x={13.8} y={20} width={4.4} height={5} rx={1} fill={'#FCD34D'} />
    </Svg>
);

export const DocumentIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M7 3h12l6 6v20H7z'} fill={'#CBD5E1'} />
        <path d={'M19 3l6 6h-6z'} fill={'#94A3B8'} />
        <g fill={'#64748B'}>
            <rect x={10} y={14} width={12} height={1.8} rx={0.9} />
            <rect x={10} y={18} width={12} height={1.8} rx={0.9} />
            <rect x={10} y={22} width={8} height={1.8} rx={0.9} />
        </g>
    </Svg>
);

export const JavaIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M8 14h14v7.5a5.5 5.5 0 01-5.5 5.5h-3A5.5 5.5 0 018 21.5z'} fill={'#E76F00'} />
        <path
            d={'M22 15.5h2.5a3.5 3.5 0 010 7H22'}
            fill={'none'}
            stroke={'#E76F00'}
            strokeWidth={2}
            strokeLinecap={'round'}
        />
        <path
            d={'M12.5 4c2.2 2.2-.5 3.3-.5 5.5M17 4c2.2 2.2-.5 3.3-.5 5.5'}
            fill={'none'}
            stroke={'#F89820'}
            strokeWidth={1.8}
            strokeLinecap={'round'}
        />
    </Svg>
);

export const FolderIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M3 8a2 2 0 012-2h7.5l3 3H27a2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2z'} fill={'#D97706'} />
        <path d={'M3 13h26v9a2 2 0 01-2 2H5a2 2 0 01-2-2z'} fill={'#FBBF24'} />
    </Svg>
);

export const ImageIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <rect x={3} y={5} width={26} height={22} rx={3} fill={'#DB2777'} />
        <circle cx={11} cy={12} r={2.6} fill={'#FBCFE8'} />
        <path d={'M6 24l7-8 5 5 4-3.5 4 6.5z'} fill={'#F9A8D4'} />
    </Svg>
);

export const MarkupIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M5 3h22l-2 23-9 3-9-3z'} fill={'#E34F26'} />
        <path d={'M16 5.5v21.5l7.2-2.4L24.9 5.5z'} fill={'#EF652A'} />
        <path
            d={'M11 10h10l-.4 4H15l.3 3h5.2l-.6 5.6-3.9 1.2-3.9-1.2-.3-3h2.6l.1 1.5 1.5.5 1.5-.5.2-2H11.4z'}
            fill={'#FFFFFF'}
        />
    </Svg>
);

export const StyleIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M5 3h22l-2 23-9 3-9-3z'} fill={'#2965F1'} />
        <path d={'M16 5.5v21.5l7.2-2.4L24.9 5.5z'} fill={'#4A7BF7'} />
        <path
            d={'M11 10h10l-.4 4H15l.2 3h5.4l-.6 5.6-3.9 1.2-4-1.2-.2-3h2.6l.1 1.5 1.5.5 1.5-.5.2-2H11.4z'}
            fill={'#FFFFFF'}
        />
    </Svg>
);

export const ReactIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <circle cx={16} cy={16} r={2.8} fill={'#61DAFB'} />
        {[0, 60, 120].map((angle) => (
            <ellipse
                key={angle}
                cx={16}
                cy={16}
                rx={12}
                ry={4.6}
                fill={'none'}
                stroke={'#61DAFB'}
                strokeWidth={1.6}
                transform={`rotate(${angle} 16 16)`}
            />
        ))}
    </Svg>
);

export const VueIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M2 5h6.5L16 18 23.5 5H30L16 29z'} fill={'#42B883'} />
        <path d={'M9.5 5h4L16 9.3 18.5 5h4L16 16z'} fill={'#35495E'} />
    </Svg>
);

export const NodeIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M16 2l12 7v14l-12 7-12-7V9z'} fill={'#3C873A'} />
        <path d={'M16 6.5l8 4.7v9.6l-8 4.7-8-4.7v-9.6z'} fill={'#68CC58'} />
        <path d={'M16 11l4 2.4v5l-4 2.3-4-2.3v-5z'} fill={'#215732'} />
    </Svg>
);

export const LinkIcon: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M7 3h12l6 6v20H7z'} fill={'#7DD3FC'} />
        <path d={'M19 3l6 6h-6z'} fill={'#38BDF8'} />
        <path
            d={'M11 21l6-6m0 0h-4m4 0v4'}
            fill={'none'}
            stroke={'#0C4A6E'}
            strokeWidth={2}
            strokeLinecap={'round'}
            strokeLinejoin={'round'}
        />
    </Svg>
);

export const FileIconGlyph: FileGlyph = ({ className }) => (
    <Svg className={className}>
        <path d={'M7 3h12l6 6v20H7z'} fill={'#94A3B8'} />
        <path d={'M19 3l6 6h-6z'} fill={'#64748B'} />
    </Svg>
);
