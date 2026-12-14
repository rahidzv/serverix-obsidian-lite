import React, { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import { NavLink, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHdd } from '@fortawesome/free-solid-svg-icons';
import { encodePathSegments, hashToPath } from '@/helpers';
import styles from './style.module.css';

interface Props {
    renderLeft?: JSX.Element;
    withinFileEditor?: boolean;
    isNewFile?: boolean;
}

const Divider = () => <span className={styles.crumb_divider}>/</span>;

export default ({ renderLeft, withinFileEditor, isNewFile }: Props) => {
    const [file, setFile] = useState<string | null>(null);
    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const { hash } = useLocation();

    useEffect(() => {
        const path = hashToPath(hash);

        if (withinFileEditor && !isNewFile) {
            const name = path.split('/').pop() || null;
            setFile(name);
        }
    }, [withinFileEditor, isNewFile, hash]);

    const breadcrumbs = (): { name: string; path?: string }[] =>
        directory
            .split('/')
            .filter((directory) => !!directory)
            .map((directory, index, dirs) => {
                if (!withinFileEditor && index === dirs.length - 1) {
                    return { name: directory };
                }

                return { name: directory, path: `/${dirs.slice(0, index + 1).join('/')}` };
            });

    return (
        <div className={styles.breadcrumbs}>
            {renderLeft || <div className={'w-4'} />}
            <NavLink to={`/server/${id}/files`} className={styles.crumb}>
                <FontAwesomeIcon icon={faHdd} className={'h-3 w-3'} />
                container
            </NavLink>
            {breadcrumbs().map((crumb, index) =>
                crumb.path ? (
                    <React.Fragment key={index}>
                        <Divider />
                        <NavLink to={`/server/${id}/files#${encodePathSegments(crumb.path)}`} className={styles.crumb}>
                            {crumb.name}
                        </NavLink>
                    </React.Fragment>
                ) : (
                    <React.Fragment key={index}>
                        <Divider />
                        <span className={styles.crumb_active}>{crumb.name}</span>
                    </React.Fragment>
                )
            )}
            {file && (
                <>
                    <Divider />
                    <span className={styles.crumb_active}>{file}</span>
                </>
            )}
        </div>
    );
};
