import {useState, useCallback, useRef} from 'react';

const isAbortError = (e) => e?.name === 'AbortError';

export const useHttp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const latestRequestId = useRef(0);

    /**
     * signal:         AbortSignal to cancel the request; a cancelled request never sets an error.
     * allowNotFound:  resolve with null on 404 instead of treating it as an error.
     *
     * loading and error always describe the most recent request, so a slow or cancelled
     * older one can't overwrite them.
     */
    const request = useCallback(async (url, {signal, allowNotFound = false} = {}) => {
        const requestId = ++latestRequestId.current;
        const isLatest = () => requestId === latestRequestId.current;

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(url, {signal});

            if (allowNotFound && response.status === 404) {
                if (isLatest()) {
                    setLoading(false);
                }
                return null;
            }

            if (!response.ok) {
                throw new Error(`Could not fetch ${url}, status ${response.status}`);
            }

            const data = await response.json();

            if (isLatest()) {
                setLoading(false);
            }
            return data;
        } catch (e) {
            if (isLatest()) {
                setLoading(false);
                if (!isAbortError(e)) {
                    setError(e.message);
                }
            }
            throw e;
        }
    }, []);

    const clearError = useCallback(() => setError(null), []);

    return {loading, request, error, clearError};
}
