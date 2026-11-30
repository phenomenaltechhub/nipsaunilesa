// Private data stays in memory. Spread wakeups from students returning to the same class.
export function synchronize(read, apply, { interval = 12000, onError = () => {} } = {}) {
    let stopped = false, timer, delay = interval, inflight = false, last = null;
    function schedule(wait) {
        clearTimeout(timer);
        if (!stopped && !inflight && !document.hidden && navigator.onLine)
            timer = setTimeout(tick, Math.round(wait * (0.85 + Math.random() * 0.3)));
    }
    function wake() { schedule(Math.min(1000, interval)); }
    async function tick() {
        if (stopped || inflight || document.hidden || !navigator.onLine) return;
        inflight = true;
        try {
            const value = await read();
            if (stopped) return;
            const fingerprint = JSON.stringify(value);
            if (fingerprint !== last) {
                await apply(value);
                last = fingerprint;
            }
            delay = interval;
        } catch (error) {
            delay = Math.min(delay * 2, 120000);
            if (!stopped) onError(error);
        } finally {
            inflight = false;
            schedule(delay);
        }
    }
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    window.addEventListener('offline', wake);
    schedule(interval);
    return () => {
        stopped = true;
        clearTimeout(timer);
        document.removeEventListener('visibilitychange', wake);
        window.removeEventListener('online', wake);
        window.removeEventListener('offline', wake);
    };
}
