import React from 'react';
import classNames from 'classnames';
import { FileObject } from '@/api/server/files/loadDirectory';
import {
    ArchiveIcon,
    DatabaseIcon,
    DockerIcon,
    DocumentIcon,
    FileGlyph,
    FileIconGlyph,
    FolderIcon,
    GearIcon,
    ImageIcon,
    JavaIcon,
    JavascriptIcon,
    LinkIcon,
    MarkupIcon,
    NodeIcon,
    PhpIcon,
    PythonIcon,
    ReactIcon,
    StyleIcon,
    TerminalIcon,
    TypescriptIcon,
    VueIcon,
} from '@/components/server/files/fileIcons';

const byName: Record<string, FileGlyph> = {
    dockerfile: DockerIcon,
    'docker-compose.yml': DockerIcon,
    'docker-compose.yaml': DockerIcon,
    '.dockerignore': DockerIcon,
    'package.json': NodeIcon,
    'yarn.lock': NodeIcon,
    'composer.json': PhpIcon,
    '.env': GearIcon,
};

const byExtension: Record<string, FileGlyph> = {
    py: PythonIcon,
    pyc: PythonIcon,
    pyw: PythonIcon,
    whl: PythonIcon,

    js: JavascriptIcon,
    mjs: JavascriptIcon,
    cjs: JavascriptIcon,
    jsx: ReactIcon,
    ts: TypescriptIcon,
    tsx: ReactIcon,
    vue: VueIcon,

    php: PhpIcon,
    phtml: PhpIcon,

    html: MarkupIcon,
    htm: MarkupIcon,
    twig: MarkupIcon,
    css: StyleIcon,
    scss: StyleIcon,
    sass: StyleIcon,
    less: StyleIcon,

    json: GearIcon,
    yml: GearIcon,
    yaml: GearIcon,
    toml: GearIcon,
    xml: GearIcon,
    env: GearIcon,
    ini: GearIcon,
    cfg: GearIcon,
    conf: GearIcon,
    properties: GearIcon,

    sql: DatabaseIcon,
    db: DatabaseIcon,
    sqlite: DatabaseIcon,
    sqlite3: DatabaseIcon,
    mdb: DatabaseIcon,

    sh: TerminalIcon,
    bash: TerminalIcon,
    zsh: TerminalIcon,
    bat: TerminalIcon,
    ps1: TerminalIcon,

    jar: JavaIcon,
    java: JavaIcon,

    zip: ArchiveIcon,
    tar: ArchiveIcon,
    gz: ArchiveIcon,
    tgz: ArchiveIcon,
    bz2: ArchiveIcon,
    xz: ArchiveIcon,
    rar: ArchiveIcon,
    '7z': ArchiveIcon,

    png: ImageIcon,
    jpg: ImageIcon,
    jpeg: ImageIcon,
    gif: ImageIcon,
    webp: ImageIcon,
    bmp: ImageIcon,
    ico: ImageIcon,
    svg: ImageIcon,

    log: DocumentIcon,
    txt: DocumentIcon,
    md: DocumentIcon,
};

export const glyphFor = (fileName: string): FileGlyph => {
    const name = fileName.toLowerCase();
    const extension = name.includes('.') ? name.split('.').pop()! : '';

    return byName[name] ?? byExtension[extension] ?? FileIconGlyph;
};

const glyphForFile = (file: FileObject): FileGlyph => {
    if (!file.isFile) return FolderIcon;
    if (file.isSymlink) return LinkIcon;
    if (file.isArchiveType()) return ArchiveIcon;

    return glyphFor(file.name);
};

export function FileIcon({ file, className }: { file: FileObject; className?: string }) {
    const Glyph = glyphForFile(file);

    return (
        <span
            className={classNames(
                'flex h-8 w-8 min-w-[32px] flex-none items-center justify-center border-0 bg-transparent shadow-none outline-none',
                className
            )}
        >
            <Glyph className={'h-8 w-8'} />
        </span>
    );
}
