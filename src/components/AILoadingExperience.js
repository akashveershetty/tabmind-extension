
import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, Target, CheckCircle, Zap } from 'lucide-react';
import './AILoadingExperience.css';

// Configuration
const STAGE_CONFIGS = {
    1: {
        icon: <Sparkles className="w-6 h-6 text-blue-500 animate-pulse" />,
        title: "Scanning your tabs",
        messages: {
            variants: [
                "Getting the lay of the land...",
                "Seeing what you've got open...",
                "Taking inventory...",
                "Checking out your workspace...",
            ]
        }
    },
    2: {
        icon: <Brain className="w-6 h-6 text-purple-500 animate-pulse" />,
        title: "Understanding your tabs",
        messages: {
            variants: [
                "Figuring out what you're actually working on...",
                "Reading between the lines...",
                "Getting the full picture...",
                "Making sense of the chaos...",
                "Connecting what each tab is really about...",
            ]
        }
    },
    3: {
        icon: <Target className="w-6 h-6 text-green-500 animate-pulse" />,
        title: "Grouping your tabs",
        messages: {
            variants: [
                "Connecting the dots...",
                "Finding the patterns...",
                "Piecing it all together...",
                "Grouping by what you're actually doing...",
                "Organizing by intent, not domain...",
            ]
        }
    },
    4: {
        icon: <Sparkles className="w-6 h-6 text-blue-500 animate-pulse" />,
        title: "Finishing up",
        messages: {
            variants: [
                "Almost there...",
                "Putting on the finishing touches...",
                "Just wrapping this up...",
                "One sec...",
            ]
        }
    }
};

export function AILoadingExperience({ progress, onComplete }) {
    const [currentStage, setCurrentStage] = useState(1);
    const [stageMessage, setStageMessage] = useState('');
    const [recentInsight, setRecentInsight] = useState(null);

    useEffect(() => {
        // Determine current stage from progress
        if (progress.stage === 1) {
            setCurrentStage(1);
            updateStageMessage(STAGE_CONFIGS[1].messages);
        } else if (progress.stage === 2) {
            setCurrentStage(2);
            updateStageMessage(STAGE_CONFIGS[2].messages);

            // Show recent tab insight
            if (progress.currentTab) {
                setRecentInsight({
                    tab: progress.currentTab.title,
                    context: progress.currentTab.analysis?.context || progress.currentTab.intent
                });
            }
        } else if (progress.stage === 3) {
            setCurrentStage(3);
            updateStageMessage(STAGE_CONFIGS[3].messages);
        } else if (progress.stage === 4) {
            setCurrentStage(4);
            updateStageMessage(STAGE_CONFIGS[4].messages);
        }
    }, [progress]);

    const updateStageMessage = (messages) => {
        // Only update message if it looks like a new stage/context to avoid flickering
        // Or just pick random on stage change
        if (!stageMessage || !messages.variants.includes(stageMessage)) {
            const randomMessage = messages.variants[
                Math.floor(Math.random() * messages.variants.length)
            ];
            setStageMessage(randomMessage);
        }
    };

    const getStageConfig = () => STAGE_CONFIGS[currentStage] || STAGE_CONFIGS[1];
    const config = getStageConfig();

    return (
        <div className="ai-loading-experience">
            {/* Header with stage info */}
            <div className="loading-header">
                <div className="stage-icon">
                    {config.icon}
                </div>
                <div className="stage-info">
                    <h3 className="stage-title">{config.title}</h3>
                    <p className="stage-message">{stageMessage}</p>
                </div>
            </div>

            {/* Progress visualization */}
            <div className="progress-section">
                {currentStage === 1 && (
                    <Stage1Progress
                        totalTabs={progress.total}
                    />
                )}

                {currentStage === 2 && (
                    <Stage2Progress
                        current={progress.current}
                        total={progress.total}
                        recentInsight={recentInsight}
                    />
                )}

                {currentStage === 3 && (
                    <Stage3Progress
                        groupCount={progress.groupCount}
                    />
                )}

                {currentStage === 4 && (
                    <Stage3Progress
                        groupCount={progress.groupCount}
                    />
                )}
            </div>

            {/* Overall progress bar */}
            <div className="overall-progress">
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${calculateOverallProgress(progress)}%`,
                            transition: 'width 0.3s ease-out'
                        }}
                    />
                </div>
                <div className="progress-label">
                    {Math.round(calculateOverallProgress(progress))}%
                </div>
            </div>

            {/* Stage indicators */}
            <div className="stage-indicators">
                {[1, 2, 3].map(stage => (
                    <div
                        key={stage}
                        className={`stage-dot ${currentStage >= stage ? 'active' : ''} ${currentStage > stage ? 'complete' : ''}`}
                    >
                        {currentStage > stage && <CheckCircle className="w-3 h-3" />}
                    </div>
                ))}
            </div>

            {/* Tips Carousel */}
            <TipsCarousel />
        </div>
    );
}

// Internal Tips Component
function TipsCarousel() {
    const [index, setIndex] = useState(0);
    const tips = [
        "💡 Wren AI groups by what you're doing, not just website names.",
        "⚡ Context recovery: resume work sessions without cognitive friction.",
        "🔒 Wren AI runs locally & securely in your browser.",
        "💡 Merge multiple small projects into one big workflow.",
        "💡 Wren AI runs locally & securely in your browser."
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setIndex(prev => (prev + 1) % tips.length);
        }, 4000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="mt-8 px-6 py-4 bg-blue-50/50 rounded-xl border border-blue-100/50 max-w-sm w-full mx-auto text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <p className="text-sm text-blue-700 font-medium transition-all duration-500 min-h-[40px] flex items-center justify-center">
                {tips[index]}
            </p>
        </div>
    );
}

// Stage-specific progress components

function Stage1Progress({ totalTabs }) {
    return (
        <div className="stage-1-progress">
            <div className="discovery-animation">
                <Zap className="w-8 h-8 text-blue-500 animate-pulse" />
            </div>
            <div className="discovery-stat">
                <span className="stat-number">{totalTabs || 0}</span>
                <span className="stat-label">tabs found</span>
            </div>
        </div>
    );
}

function Stage2Progress({ current, total, recentInsight }) {
    const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

    return (
        <div className="stage-2-progress">
            {/* Counter */}
            <div className="analysis-counter">
                <span className="counter-current">{current}</span>
                <span className="counter-separator">/</span>
                <span className="counter-total">{total}</span>
                <span className="counter-label">tabs analyzed</span>
            </div>

            {/* Recent insight (live feed) */}
            {recentInsight && (
                <div className="recent-insight animate-slide-up">
                    <div className="insight-tab">
                        "{recentInsight.tab}"
                    </div>
                    {recentInsight.context && (
                        <div className="insight-context">
                            → {recentInsight.context}
                        </div>
                    )}
                </div>
            )}

            {/* Circular progress */}
            <svg className="circular-progress" viewBox="0 0 100 100">
                <circle
                    className="progress-bg"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                />
                <circle
                    className="progress-ring"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="8"
                    strokeDasharray={`${percentage * 2.827} 283`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                />
                <text
                    x="50"
                    y="50"
                    textAnchor="middle"
                    dy="7"
                    className="progress-percentage"
                >
                    {percentage}%
                </text>
            </svg>
        </div>
    );
}

function Stage3Progress({ groupCount }) {
    return (
        <div className="stage-3-progress">
            <div className="grouping-animation">
                <div className="dots-container">
                    <div className="dot" style={{ animationDelay: '0s' }} />
                    <div className="dot" style={{ animationDelay: '0.2s' }} />
                    <div className="dot" style={{ animationDelay: '0.4s' }} />
                    <div className="dot" style={{ animationDelay: '0.6s' }} />
                    <div className="dot" style={{ animationDelay: '0.8s' }} />
                </div>
                <div className="grouping-lines">
                    <svg viewBox="0 0 200 100">
                        <line x1="40" y1="50" x2="80" y2="30" className="connect-line" />
                        <line x1="40" y1="50" x2="80" y2="70" className="connect-line" />
                        <line x1="120" y1="50" x2="160" y2="30" className="connect-line" />
                        <line x1="120" y1="50" x2="160" y2="70" className="connect-line" />
                    </svg>
                </div>
            </div>

            {groupCount > 0 && (
                <div className="group-discovery animate-bounce-in">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span>Found {groupCount} groups</span>
                </div>
            )}
        </div>
    );
}

// Helper function
function calculateOverallProgress(progress) {
    if (progress.stage === 1) {
        return 10; // Initial scan is quick
    } else if (progress.stage === 2) {
        // Stage 2 is 10-90% (most of the work)
        const analysisProgress = progress.total > 0 ? (progress.current / progress.total) * 80 : 0;
        return 10 + analysisProgress;
    } else if (progress.stage === 3) {
        return 95; // Almost done
    } else if (progress.stage === 4) {
        return 100;
    }
    return 100;
}

export default AILoadingExperience;
