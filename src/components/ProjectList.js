import React, { useEffect, useState } from 'react';
import { Sparkles, FolderOpen, Clock } from 'lucide-react';
import ProjectCard from './ProjectCard';
import FeedbackCard from './FeedbackCard';
import ProjectService from '../services/projectService';
import { Button } from './ui/button';
import { toast } from 'sonner';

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
    onAnalyzeTabs,
    onProjectsLoaded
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
            const rawProjects = loadedParams || [];
            setProjects(rawProjects);
            if (onProjectsLoaded) {
                const validProjects = rawProjects.filter(p => p.tabs && p.tabs.length > 0);
                const totalSavedTabs = validProjects.reduce((sum, p) => sum + p.tabs.length, 0);
                onProjectsLoaded({
                    groupCount: validProjects.length,
                    tabCount: totalSavedTabs
                });
            }
        } catch (err) {
            console.error('Failed to load projects', err);
            setError(err.message || 'Failed to load projects');
            toast.error('Failed to load projects: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const visibleProjects = projects.filter(p => p.tabs && p.tabs.length > 0);

    return (
        <div className="max-w-4xl mx-auto pb-24 relative min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-200">
            <div className="px-4 pt-3">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl relative mb-4 text-xs font-medium" role="alert">
                        <strong className="font-bold">Error loading projects: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                {loading ? (
                    <p className="text-center text-[var(--text-muted)] py-10 text-xs font-mono">Loading projects...</p>
                ) : visibleProjects.length === 0 ? (
                    <div className="text-center py-12 flex flex-col items-center justify-center">
                        <FolderOpen className="w-12 h-12 text-[var(--text-muted)] mb-3 opacity-60" />
                        <p className="text-[var(--text-muted)] text-xs font-medium mb-6">No projects yet</p>
                        <Button
                            onClick={onAnalyzeTabs}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2"
                        >
                            <Sparkles className="w-4 h-4" />
                            Analyze Open Tabs
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {visibleProjects.map(project => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onClick={() => onSelectProject(project)}
                                onResume={() => onResumeSession(project)}
                                selectable={isMergeMode}
                                selected={selectedProjectIds?.includes(project.id)}
                                onToggleSelect={() => onToggleProjectSelection(project.id)}
                                openTabUrls={openTabUrls}
                            />
                        ))}
                    </div>
                )}

                <FeedbackCard />
            </div>

            {/* Merge Sticky Footer */}
            {isMergeMode && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-[var(--bg-surface)] border-t border-[var(--border-main)] shadow-xl z-20 flex justify-center backdrop-blur-md">
                    <div className="max-w-4xl w-full flex gap-3">
                        <Button
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs"
                            onClick={onMergeProjects}
                            disabled={selectedProjectIds.length < 2}
                        >
                            Merge Selected Projects ({selectedProjectIds.length})
                        </Button>
                        <Button
                            variant="outline"
                            onClick={onToggleMergeMode}
                            className="border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-xl text-xs"
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
