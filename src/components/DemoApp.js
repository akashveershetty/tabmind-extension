import React, { useState, useEffect } from 'react';
import Header from './Header';
import ProjectList from './ProjectList';
import ProjectDetail from './ProjectDetail'; // We'll assume the mock in demo_entry handles chrome calls
import AILoadingExperience from './AILoadingExperience';
import ErrorBoundary from './ErrorBoundary';
import DemoDataService from '../services/demoDataService';
import { Toaster } from './ui/sonner';
import { toast } from 'sonner';
import ViewToggle from './ViewToggle';
import AllTabsView from './AllTabsView';

// Mock Services for Demo
const demoService = new DemoDataService();

const DemoApp = () => {
    const [activeProject, setActiveProject] = useState(null);
    const [currentView, setCurrentView] = useState('allTabs'); // Start with "Chaos" (All Tabs)
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState({ stage: 'idle', percent: 0 });

    // Data State
    const [tabs, setTabs] = useState([]);
    const [projects, setProjects] = useState([]);
    const [openTabUrls, setOpenTabUrls] = useState(new Set());

    // Initialize Demo Data
    useEffect(() => {
        const initData = () => {
            // 1. Get raw tabs
            const rawTabs = demoService.getDemoTabs();
            setTabs(rawTabs);

            // 2. Set open URLs (for "active" badges)
            const urls = new Set(rawTabs.map(t => t.url));
            setOpenTabUrls(urls);
        };
        initData();
    }, []);

    // --- Actions ---

    const handleAnalyzeTabs = async () => {
        // 1. Start Loading Animation
        setIsLoading(true);
        setProgress({ stage: 'analyzing', percent: 0, message: 'Analyzing 20 tabs...' });

        // Simulate Stage 1: Analysis
        setTimeout(() => {
            setProgress({ stage: 'identifying', percent: 30, message: 'Detecting context...' });
        }, 1000);

        // Simulate Stage 2: Intent Grouping
        setTimeout(() => {
            setProgress({ stage: 'grouping', percent: 60, message: 'Grouping by intent...' });
        }, 2500);

        // Simulate Stage 3: Finalizing
        setTimeout(() => {
            setProgress({ stage: 'finalizing', percent: 90, message: 'Generating insights...' });
        }, 3500);

        // 2. Finish & Switch View
        setTimeout(() => {
            // Generate Projects (Mocked)
            const categories = demoService.getDemoCategories();
            const newProjects = categories.map((cat, index) => {
                const catTabs = demoService.getDemoTabsByCategory(cat.id);
                return {
                    id: `proj-${cat.id}`,
                    title: cat.name,
                    emoji: getEmojiForCategory(cat.id),
                    summary: `Grouped ${catTabs.length} tabs related to ${cat.name}.`,
                    tabs: catTabs,
                    key_insights: [`Found ${catTabs.length} active tabs`, "High priority items identified"],
                    next_steps: ["Review these items", "Close if finished"],
                    updatedAt: Date.now()
                };
            });

            setProjects(newProjects);
            setIsLoading(false);
            setCurrentView('groups'); // Switch to "Order" view
            toast.success('Workspace organized successfully! 🚀');
        }, 4500);
    };

    const handleSelectProject = (project) => {
        setActiveProject(project);
        // Simulate navigation
        console.log("Navigated to project:", project.title);
    };

    const handleBack = () => {
        setActiveProject(null);
    };

    // --- Mocks for other interactions ---
    const noOp = () => console.log("Demo action triggered");

    return (
        <ErrorBoundary>
            <div className="h-full flex flex-col bg-gray-50 min-h-screen font-sans text-gray-900">
                <Toaster position="top-center" />

                {/* Header */}
                {!activeProject && <Header onAnalyzeTabs={handleAnalyzeTabs} />}

                {isLoading ? (
                    <div className="flex flex-col items-center justify-start pt-10 h-full flex-1 animate-in fade-in duration-300">
                        {/* Re-using the actual loading component for authenticity */}
                        <AILoadingExperience progress={progress} />
                    </div>
                ) : (
                    <>
                        {!activeProject && (
                            <ViewToggle
                                currentView={currentView}
                                onViewChange={setCurrentView}
                            />
                        )}

                        <div className="flex-1 overflow-y-auto relative pb-20">
                            {activeProject ? (
                                <ProjectDetail
                                    project={activeProject}
                                    onBack={handleBack}
                                    onResume={noOp}
                                    onUpdateProject={noOp}
                                    onUpdateTab={noOp}
                                    onSplitTabs={noOp}
                                    onReanalyze={noOp}
                                    openTabUrls={openTabUrls}
                                    onFeedback={noOp}
                                />
                            ) : (
                                currentView === 'groups' ? (
                                    // We need to mock ProjectList props heavily since it usually loads from ProjectService
                                    <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
                                        {projects.map(p => (
                                            // reusing ProjectCard manually or mimicking ProjectList structure?
                                            // Let's trying rendering ProjectList but we need to mock ProjectService inside it?
                                            // ProjectList instantiates `new ProjectService()`. That's a problem.
                                            // So we should just render the cards directly here using the component.
                                            <MockProjectList
                                                projects={projects}
                                                onSelectProject={handleSelectProject}
                                                openTabUrls={openTabUrls}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    // All Tabs View
                                    <AllTabsView openTabUrls={openTabUrls} demoTabs={tabs} />
                                )
                            )}
                        </div>
                    </>
                )}
            </div>
        </ErrorBoundary>
    );
};

// Helper for Project List since the real one fetches data internally
import ProjectCard from './ProjectCard';
import InsightsCard from './InsightsCard';

const MockProjectList = ({ projects, onSelectProject, openTabUrls }) => {
    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-50 z-10 py-2">
                <h2 className="text-xl font-bold text-gray-900">Projects</h2>
            </div>
            <div className="space-y-4">
                {projects.map(project => (
                    <ProjectCard
                        key={project.id}
                        project={project}
                        onClick={() => onSelectProject(project)}
                        onResume={() => { }}
                        selectable={false}
                        selected={false}
                        onToggleSelect={() => { }}
                        openTabUrls={openTabUrls}
                    />
                ))}
            </div>
            <div className="mt-8">
                <InsightsCard projects={projects} onClearData={() => { }} />
            </div>
        </div>
    );
}

// Helpers
function getEmojiForCategory(cat) {
    const map = {
        work: '💼',
        learning: '📚',
        shopping: '🛍️',
        travel: '✈️',
        social: '💬',
        entertainment: '🎬',
        finance: '💰',
        health: '🏥',
        uncategorized: '📂'
    };
    return map[cat] || '📁';
}


export default DemoApp;
