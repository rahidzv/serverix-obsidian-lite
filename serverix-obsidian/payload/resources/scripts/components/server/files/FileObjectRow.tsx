import { encodePathSegments } from '@/helpers';
import { differenceInHours, format, formatDistanceToNow } from 'date-fns';
import React, { memo } from 'react';
import { FileObject } from '@/api/server/files/loadDirectory';
import FileDropdownMenu from '@/components/server/files/FileDropdownMenu';
import { FileIcon } from '@/components/server/files/fileIconResolver';
import { ServerContext } from '@/state/server';
import { NavLink, useRouteMatch } from 'react-router-dom';
import isEqual from 'react-fast-compare';
import SelectFileCheckbox from '@/components/server/files/SelectFileCheckbox';
import { usePermissions } from '@/plugins/usePermissions';
import { join } from 'pathe';
import { bytesToString } from '@/lib/formatters';
import styles from './style.module.css';

const Clickable = memo(function Clickable({ file, children }: { file: FileObject; children: React.ReactNode }) {
    const [canRead] = usePermissions(['file.read']);
    const [canReadContents] = usePermissions(['file.read-content']);
    const directory = ServerContext.useStoreState((state) => state.files.directory);

    const match = useRouteMatch();

    return (file.isFile && (!file.isEditable() || !canReadContents)) || (!file.isFile && !canRead) ? (
        <div className={styles.details}>{children}</div>
    ) : (
        <NavLink
            className={styles.details}
            to={`${match.url}${file.isFile ? '/edit' : ''}#${encodePathSegments(join(directory, file.name))}`}
        >
            {children}
        </NavLink>
    );
}, isEqual);

function FileObjectRow({ file }: { file: FileObject }) {
    return (
        <div
            className={styles.file_row}
            key={file.name}
            onContextMenu={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent(`pterodactyl:files:ctx:${file.key}`, { detail: e.clientX }));
            }}
        >
            <SelectFileCheckbox name={file.name} />
            <Clickable file={file}>
                <FileIcon file={file} />
                <div className={'min-w-0 flex-1 truncate'}>{file.name}</div>
                {file.isFile && (
                    <div className={'mr-4 hidden w-1/6 text-right text-xs text-white/40 sm:block'}>
                        {bytesToString(file.size)}
                    </div>
                )}
                <div
                    className={'mr-4 hidden w-1/5 text-right text-xs text-white/40 md:block'}
                    title={file.modifiedAt.toString()}
                >
                    {Math.abs(differenceInHours(file.modifiedAt, new Date())) > 48
                        ? format(file.modifiedAt, 'MMM do, yyyy h:mma')
                        : formatDistanceToNow(file.modifiedAt, { addSuffix: true })}
                </div>
            </Clickable>
            <FileDropdownMenu file={file} />
        </div>
    );
}

export default memo(FileObjectRow, (prev, next) => {
    const { isArchiveType: _prevArchive, isEditable: _prevEditable, ...prevFile } = prev.file;
    const { isArchiveType: _nextArchive, isEditable: _nextEditable, ...nextFile } = next.file;

    return isEqual(prevFile, nextFile);
});
