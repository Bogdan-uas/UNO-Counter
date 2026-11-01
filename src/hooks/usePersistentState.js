import { useEffect, useState } from "react";

const STORAGE_PREFIX = "uno-counter:";

const usePersistentState = (key, initialValue) => {
    const storageKey = STORAGE_PREFIX + key;

    const [state, setState] = useState(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            return saved !== null ? JSON.parse(saved) : initialValue;
        } catch {
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(state));
        } catch {
            // ignore
        }
    }, [storageKey, state]);

    return [state, setState];
};

export default usePersistentState;
