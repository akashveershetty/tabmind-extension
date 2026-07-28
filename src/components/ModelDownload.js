import React, { useState, useEffect } from 'react';
import localLLMService from '../services/localLLMService';

/**
 * ModelDownload
 * Onboarding screen shown when the user first activates Local AI mode.
 * Handles WebGPU detection, model download progress, and errors.
 *
 * @prop {Function} onReady  - Called when the model is fully loaded and ready.
 * @prop {Function} onCancel - Called if the user declines.
 */
function ModelDownload({ onReady, onCancel }) {
    const [phase, setPhase] = useState('idle'); // idle | checking | downloading | ready | error | unsupported
    const [progress, setProgress] = useState(0);
    const [statusText, setStatusText] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const MODEL_SIZE_GB = '1.6';

    useEffect(() => {
        // Auto-check WebGPU on mount
        if (!localLLMService.isWebGPUSupported()) {
            setPhase('unsupported');
        } else {
            // Check if model is already downloaded in CacheStorage
            localLLMService.isModelCached().then(cached => {
                if (cached) {
                    handleDownload();
                }
            });
        }
    }, []);

    const handleDownload = async () => {
        setPhase('downloading');
        setStatusText('Starting download...');
        setProgress(0);

        try {
            await localLLMService.initialize((report) => {
                setProgress(Math.round((report.progress || 0) * 100));
                setStatusText(report.text || '...');
                if (report.stage === 'ready') {
                    setPhase('ready');
                }
            });

            setPhase('ready');
            setProgress(100);
            setStatusText('Local AI is ready!');
            setTimeout(() => onReady?.(), 800); // brief moment to show success state
        } catch (err) {
            setPhase('error');
            setErrorMsg(err.message || 'An unknown error occurred during model loading.');
        }
    };

    // ── Unsupported device ────────────────────────────────────────────────────
    if (phase === 'unsupported') {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.iconLarge}>⚠️</div>
                    <h2 style={styles.title}>WebGPU Not Available</h2>
                    <p style={styles.desc}>
                        Local AI requires WebGPU, which your browser doesn't support.<br />
                        Please use <strong>Chrome 113+</strong> or <strong>Edge 113+</strong> on a modern computer.
                    </p>
                    <p style={styles.tip}>
                        💡 In the meantime, Wren AI will use the <strong>Gemini Cloud</strong> fallback to categorize your tabs.
                    </p>
                    <button style={{ ...styles.btn, ...styles.btnSecondary }} onClick={onCancel}>
                        Use Cloud Mode Instead
                    </button>
                </div>
            </div>
        );
    }

    // ── Idle: pre-download prompt ─────────────────────────────────────────────
    if (phase === 'idle') {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.iconLarge}>🧠</div>
                    <h2 style={styles.title}>Enable Local AI</h2>
                    <p style={styles.desc}>
                        Wren AI will download <strong>Gemma 2B</strong> — a small AI model — directly to your device.
                        After that, all tab analysis runs <strong>100% offline, privately</strong>, with no API costs or limits.
                    </p>

                    <div style={styles.statsRow}>
                        <div style={styles.stat}><span style={styles.statValue}>1.6 GB</span><span style={styles.statLabel}>One-time download</span></div>
                        <div style={styles.stat}><span style={styles.statValue}>~500ms</span><span style={styles.statLabel}>Per tab analysis</span></div>
                        <div style={styles.stat}><span style={styles.statValue}>0</span><span style={styles.statLabel}>API costs</span></div>
                    </div>

                    <p style={styles.tip}>
                        💡 The model is cached in your browser — it doesn't re-download on future sessions.
                    </p>

                    <div style={styles.btnRow}>
                        <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={handleDownload}>
                            Download & Enable (1.6 GB)
                        </button>
                        <button style={{ ...styles.btn, ...styles.btnSecondary }} onClick={onCancel}>
                            Not Now
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ── Downloading ───────────────────────────────────────────────────────────
    if (phase === 'downloading') {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.iconLarge}>{progress >= 100 ? '✅' : '⬇️'}</div>
                    <h2 style={styles.title}>
                        {progress >= 100 ? 'Model Ready!' : `Downloading Gemma 2B... ${progress}%`}
                    </h2>
                    <div style={styles.progressTrack}>
                        <div style={{ ...styles.progressBar, width: `${progress}%` }} />
                    </div>
                    <p style={{ ...styles.desc, fontSize: '12px', marginTop: 8 }}>{statusText}</p>
                    <p style={styles.tip}>
                        ☕ This is a one-time download (~{MODEL_SIZE_GB} GB). Go grab a coffee — it only happens once!
                    </p>
                </div>
            </div>
        );
    }

    // ── Ready ─────────────────────────────────────────────────────────────────
    if (phase === 'ready') {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.iconLarge}>✅</div>
                    <h2 style={styles.title}>Local AI is Ready!</h2>
                    <p style={styles.desc}>Gemma 2B is loaded and running on your device. Your tabs will now be analyzed privately, offline, and for free — forever.</p>
                </div>
            </div>
        );
    }

    // ── Error ─────────────────────────────────────────────────────────────────
    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.iconLarge}>❌</div>
                <h2 style={styles.title}>Download Failed</h2>
                <p style={styles.desc}>Something went wrong while loading the model.</p>
                <p style={styles.errorBox}>{errorMsg}</p>
                <div style={styles.btnRow}>
                    <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={handleDownload}>Retry</button>
                    <button style={{ ...styles.btn, ...styles.btnSecondary }} onClick={onCancel}>Use Cloud Mode</button>
                </div>
            </div>
        </div>
    );
}

// ── Inline styles (no build-time CSS dependency) ──────────────────────────────
const styles = {
    container: {
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        minHeight: '100%', padding: '16px 16px', paddingTop: '16px', background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)', borderRadius: '20px'
    },
    card: {
        background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px',
        padding: '24px 20px', maxWidth: '380px', width: '100%', textAlign: 'center',
        boxShadow: '0 8px 40px rgba(0,0,0,0.4)'
    },
    iconLarge: { fontSize: '48px', marginBottom: '16px' },
    title: { color: '#fff', fontSize: '20px', fontWeight: '700', margin: '0 0 12px' },
    desc: { color: 'rgba(255,255,255,0.7)', fontSize: '14px', lineHeight: '1.6', margin: '0 0 16px' },
    tip: { color: 'rgba(255,255,255,0.5)', fontSize: '12px', lineHeight: '1.5', margin: '0 0 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '10px' },
    statsRow: { display: 'flex', gap: '12px', justifyContent: 'center', margin: '16px 0' },
    stat: { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px 16px' },
    statValue: { color: '#a78bfa', fontWeight: '700', fontSize: '18px' },
    statLabel: { color: 'rgba(255,255,255,0.5)', fontSize: '11px', marginTop: '4px' },
    progressTrack: { height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden', margin: '16px 0 8px' },
    progressBar: { height: '100%', background: 'linear-gradient(90deg, #7c3aed, #a78bfa)', borderRadius: '4px', transition: 'width 0.3s ease' },
    btnRow: { display: 'flex', flexDirection: 'column', gap: '10px' },
    btn: { border: 'none', borderRadius: '12px', padding: '12px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' },
    btnPrimary: { background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', color: '#fff' },
    btnSecondary: { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' },
    errorBox: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '10px', fontSize: '12px', color: '#fca5a5', margin: '0 0 16px', textAlign: 'left', wordBreak: 'break-word' }
};

export default ModelDownload;
