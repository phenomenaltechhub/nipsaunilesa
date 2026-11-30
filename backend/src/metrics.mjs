// Process-local counters only. Never retain URLs, headers, account IDs or request bodies.
import {monitorEventLoopDelay, performance} from 'node:perf_hooks';
export function observeHttp(logger) {
    let active = 0, peak = 0, completed = 0, throttled = 0, unavailable = 0, aborted = 0, slow = 0;
    const lag = monitorEventLoopDelay({resolution:20});
    lag.enable();
    const timer = setInterval(() => {
        logger({code:'HTTP_INTERVAL', seconds:60, active, peak, completed, throttled, unavailable, aborted, overOneSecond:slow,
            eventLoopP99Ms:Math.round(lag.percentile(99)/1e6), rssMiB:Math.round(process.memoryUsage.rss()/1048576)});
        peak=active; completed=0; throttled=0; unavailable=0; aborted=0; slow=0; lag.reset();
    },60000);
    timer.unref();
    return {
        track(res) {
            peak=Math.max(peak,++active);
            const start=performance.now();
            res.once('close', () => {
                active--;
                if (!res.writableFinished) {aborted++; return;}
                completed++;
                if (res.statusCode===429) throttled++;
                if (res.statusCode>=500) unavailable++;
                if (performance.now()-start>=1000) slow++;
            });
        },
        close() { clearInterval(timer); lag.disable(); }
    };
}
