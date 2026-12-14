import axios, { AxiosProgressEvent } from 'axios';
import getFileUploadUrl from '@/api/server/files/getFileUploadUrl';
import { Button } from '@/components/elements/button/index';
import React, { useEffect, useMemo, useRef } from 'react';
import { ModalMask } from '@/components/elements/Modal';
import Fade from '@/components/elements/Fade';
import useEventListener from '@/plugins/useEventListener';
import { useFlashKey } from '@/plugins/useFlash';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import { ServerContext } from '@/state/server';
import { WithClassname } from '@/components/types';
import Portal from '@/components/elements/Portal';
import { CloudUploadIcon } from '@heroicons/react/outline';
import { useSignal } from '@preact/signals-react';
import styles from './style.module.css';

function isFileOrDirectory(event: DragEvent): boolean {
    if (!event.dataTransfer?.types) {
        return false;
    }

    return event.dataTransfer.types.some((value) => value.toLowerCase() === 'files');
}

export default ({ className }: WithClassname) => {
    const fileUploadInput = useRef<HTMLInputElement>(null);

    const visible = useSignal(false);
    const timeouts = useSignal<NodeJS.Timeout[]>([]);

    const { mutate } = useFileManagerSwr();
    const { addError, clearAndAddHttpError } = useFlashKey('files');

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const uploads = ServerContext.useStoreState((state) => state.files.uploads);

    const progress = useMemo(() => {
        const files = Object.values(uploads);

        if (!files.length) return null;

        const loaded = files.reduce((total, file) => total + file.loaded, 0);
        const total = files.reduce((sum, file) => sum + file.total, 0);

        return { count: files.length, percent: total > 0 ? Math.round((loaded / total) * 100) : 0 };
    }, [uploads]);
    const { clearFileUploads, removeFileUpload, pushFileUpload, setUploadProgress } = ServerContext.useStoreActions(
        (actions) => actions.files
    );

    useEventListener(
        'dragenter',
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isFileOrDirectory(e)) {
                visible.value = true;
            }
        },
        { capture: true }
    );

    useEventListener('dragexit', () => (visible.value = false), { capture: true });

    useEventListener('keydown', () => (visible.value = false));

    useEffect(() => {
        return () => timeouts.value.forEach(clearTimeout);
    }, []);

    const onUploadProgress = (data: AxiosProgressEvent, name: string) => {
        setUploadProgress({ name, loaded: data.loaded });
    };

    const onFileSubmission = (files: FileList) => {
        clearAndAddHttpError();
        const list = Array.from(files);
        if (list.some((file) => !file.type && (!file.size || file.size === 4096))) {
            return addError('Folder uploads are not supported.', 'Error');
        }

        const uploads = list.map((file) => {
            const controller = new AbortController();
            pushFileUpload({
                name: file.name,
                data: { abort: controller, loaded: 0, total: file.size },
            });

            return () =>
                getFileUploadUrl(uuid).then((url) =>
                    axios
                        .post(
                            url,
                            { files: file },
                            {
                                signal: controller.signal,
                                headers: { 'Content-Type': 'multipart/form-data' },
                                params: { directory },
                                onUploadProgress: (data) => onUploadProgress(data, file.name),
                            }
                        )
                        .then(() => timeouts.value.push(setTimeout(() => removeFileUpload(file.name), 500)))
                );
        });

        Promise.all(uploads.map((fn) => fn()))
            .then(() => mutate())
            .catch((error) => {
                clearFileUploads();
                clearAndAddHttpError(error);
            });
    };

    return (
        <>
            <Portal>
                <Fade appear in={visible.value} timeout={75} key={'upload_modal_mask'} unmountOnExit>
                    <ModalMask
                        onClick={() => (visible.value = false)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();

                            visible.value = false;
                            if (!e.dataTransfer?.files.length) return;

                            onFileSubmission(e.dataTransfer.files);
                        }}
                    >
                        <div className={'pointer-events-none flex w-full items-center justify-center'}>
                            <div className={styles.dropzone}>
                                <CloudUploadIcon
                                    className={'h-12 w-12 flex-shrink-0 text-primary-600 dark:text-primary-300'}
                                />
                                <p className={'font-header text-lg font-semibold text-white'}>Drop files to upload</p>
                                <p className={'text-xs text-white/40'}>
                                    They will be placed in <span className={'text-white/70'}>{directory || '/'}</span>
                                </p>
                            </div>
                        </div>
                    </ModalMask>
                </Fade>
            </Portal>
            {progress && (
                <Portal>
                    <div
                        className={
                            'fixed bottom-4 right-4 z-50 w-72 rounded-2xl border border-white/10 bg-obsidian-850/95 p-4 shadow-2xl backdrop-blur-xl'
                        }
                    >
                        <div className={'mb-2 flex items-center justify-between text-xs'}>
                            <span className={'font-medium text-white'}>
                                Uploading {progress.count} {progress.count === 1 ? 'file' : 'files'}
                            </span>
                            <span className={'text-white/40'}>{progress.percent}%</span>
                        </div>
                        <div className={styles.upload_progress}>
                            <div style={{ width: `${progress.percent}%` }} />
                        </div>
                    </div>
                </Portal>
            )}
            <input
                type={'file'}
                ref={fileUploadInput}
                className={'hidden'}
                onChange={(e) => {
                    if (!e.currentTarget.files) return;

                    onFileSubmission(e.currentTarget.files);
                    if (fileUploadInput.current) {
                        fileUploadInput.current.files = null;
                    }
                }}
                multiple
            />
            <Button className={className} onClick={() => fileUploadInput.current && fileUploadInput.current.click()}>
                Upload
            </Button>
        </>
    );
};
