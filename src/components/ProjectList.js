import React, { useEffect, useState } from 'react';
import { Sparkles, FolderOpen, Clock } from 'lucide-react';
import ProjectCard from './ProjectCard';
import ProjectService from '../services/projectService';
import { Button } from './ui/button';
import { toast } from 'sonner';
import InsightsCard from './InsightsCard';

// Based on UserStory1.tsx (Dashboard View)
export default function ProjectList({
    onSelectProject,
    onResumeSession,
    isMergeMode,
    onToggleMergeMode,
    selectedProjectIds,
    onToggleProjectSelection,
    onMergeProjects,
    onClearData,
    openTabUrls,
    onAnalyzeTabs
}) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const projectService = new ProjectService();

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            setError(null);
            const loadedParams = await projectService.getProjects();
            setProjects(loadedParams || []);
        } catch (err) {
            console.error('Failed to load projects', err);
            setError(err.message || 'Failed to load projects');
            toast.error('Failed to load projects: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    // Filter out active project from list if needed, or just show all
    // For merge mode, we might want to see all projects.
    const visibleProjects = projects.filter(p => p.tabs && p.tabs.length > 0);

    return (
        <div className="max-w-4xl mx-auto pb-24 relative min-h-screen">
            <div className="px-4 py-4 flex justify-between items-center sticky top-0 bg-gray-50 z-10">
                <h2 className="text-xl font-bold text-gray-900">Projects</h2>
                <button
                    onClick={onToggleMergeMode}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isMergeMode ? 'bg-gray-200 text-gray-800' : 'text-blue-600 hover:bg-blue-50'
                        }`}
                >
                    {isMergeMode ? 'Cancel Selection' : 'Select Projects'}
                </button>
            </div>

            <div className="px-4">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Error loading projects: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                {loading ? (
                    <p className="text-center text-gray-500 py-10">Loading projects...</p>
                ) : visibleProjects.length === 0 ? (
                    <div className="text-center py-12 flex flex-col items-center justify-center">
                        <FolderOpen className="w-12 h-12 text-gray-400 mb-3 opacity-60" />
                        <p className="text-gray-500 font-medium mb-6">No projects yet</p>

                        <Button
                            onClick={onAnalyzeTabs}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 text-lg w-full max-w-sm"
                        >
                            <span className="flex items-center gap-2">
                                🚀 Import & Analyze My Tabs
                            </span>
                        </Button>
                        <p className="text-sm text-gray-400 mt-4">Click above to organize your current open tabs</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {visibleProjects.map(project => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onClick={() => isMergeMode ? onToggleProjectSelection(project.id) : onSelectProject(project)}
                                onResume={() => onResumeSession(project)}
                                selectable={isMergeMode}
                                selected={selectedProjectIds?.includes(project.id)}
                                onToggleSelect={() => onToggleProjectSelection(project.id)}
                                openTabUrls={openTabUrls}
                            />
                        ))}
                    </div>
                )}

                <div className="mt-8">
                    <InsightsCard projects={visibleProjects} onClearData={onClearData} />
                </div>
            </div>

            {/* Merge Sticky Footer */}
            {isMergeMode && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-lg z-20 flex justify-center">
                    <div className="max-w-4xl w-full flex gap-3">
                        <Button
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={onMergeProjects}
                            disabled={!selectedProjectIds || selectedProjectIds.length < 2}
                        >
                            Merge {selectedProjectIds?.length} Projects
                        </Button>
                        <Button
                            variant="outline"
                            onClick={onToggleMergeMode}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
