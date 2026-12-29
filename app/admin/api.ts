import { send } from '../../lib/send';

export { problem } from '../../lib/send';

export const ask = <T = unknown>(body: object): Promise<T> => send<T>('admin', body);

export const day = (value: string | null) => (value ? new Date(value).toLocaleDateString() : 'Never');
