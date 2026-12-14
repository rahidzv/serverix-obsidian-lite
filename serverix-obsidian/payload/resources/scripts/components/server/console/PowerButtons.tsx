import React, { useEffect, useState } from 'react';
import Can from '@/components/elements/Can';
import { ServerContext } from '@/state/server';
import { PowerAction } from '@/components/server/console/ServerConsoleContainer';
import { Dialog } from '@/components/elements/dialog';

export default function PowerButtons({ className }: { className?: string }) {
    const [confirmKill, setConfirmKill] = useState(false);
    const status = ServerContext.useStoreState((state) => state.status.value);
    const socket = ServerContext.useStoreState((state) => state.socket.instance);

    useEffect(() => {
        if (status === 'offline') setConfirmKill(false);
    }, [status]);

    const send = (action: PowerAction) => {
        setConfirmKill(false);
        socket?.send('set state', action);
    };

    return (
        <div className={className}>
            <Dialog.Confirm
                open={confirmKill}
                hideCloseIcon
                onClose={() => setConfirmKill(false)}
                title={'Forcibly Stop Process'}
                confirm={'Continue'}
                onConfirmed={() => send('kill')}
            >
                Forcibly stopping a server can lead to data corruption.
            </Dialog.Confirm>
            <Can action={'control.start'}>
                <button
                    type={'button'}
                    className={'sx-power sx-power-start'}
                    disabled={status !== 'offline'}
                    onClick={() => send('start')}
                >
                    Start
                </button>
            </Can>
            <Can action={'control.restart'}>
                <button
                    type={'button'}
                    className={'sx-power sx-power-restart'}
                    disabled={!status}
                    onClick={() => send('restart')}
                >
                    Restart
                </button>
            </Can>
            <Can action={'control.stop'}>
                <button
                    type={'button'}
                    className={'sx-power sx-power-stop'}
                    disabled={status === 'offline'}
                    onClick={() => (status === 'stopping' ? setConfirmKill(true) : send('stop'))}
                >
                    {status === 'stopping' ? 'Kill' : 'Stop'}
                </button>
            </Can>
        </div>
    );
}
