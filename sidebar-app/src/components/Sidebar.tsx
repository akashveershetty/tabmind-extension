import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Project, Mode } from '../types';
import ProjectCard from './ProjectCard';
import ProjectDetail from './ProjectDetail';
import InsightsCard from './InsightsCard';
import Toast from './Toast';
import { generateProjectSummary, generateKeyTakeaways, generateNextSteps } from '../lib/aiService';
import { saveData, loadData } from '../lib/storage';
import { fetchBrowserTabs, isExtensionContext } from '../lib/tabsService';
import { generateProjectsFromTabs } from '../lib/projectGenerator';

const STORAGE_KEY = 'tabmind-projects';

const Sidebar: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [mode, setMode] = useState<Mode>('normal');
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load projects from localStorage on mount
  useEffect(() => {
    const savedProjects = loadData(STORAGE_KEY, []);
    if (savedProjects.length > 0) {
      setProjects(savedProjects);
    }
  }, []);

  // Save projects to localStorage whenever they change
  useEffect(() => {
    if (projects.length > 0) {
      saveData(STORAGE_KEY, projects);
    }
  }, [projects]);

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
  };

  const handleCreateProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      title: `New Project ${projects.length + 1}`,
      emoji: '📁',
      category: 'General',
      tabs: [],
      summary: 'Add tabs to this project and generate an AI summary.',
      keyTakeaways: [],
      nextSteps: [],
      lastUpdated: new Date(),
    };
    setProjects([newProject, ...projects]);
    showToastMessage('New project created!');
  };

  const handleImportBrowserTabs = async () => {
    if (!isExtensionContext()) {
      showToastMessage('This feature only works in the browser extension!');
      return;
    }

    setIsAnalyzing(true);
    try {
      showToastMessage('Fetching your browser tabs...');
      
      const browserTabs = await fetchBrowserTabs();
      
      if (browserTabs.length === 0) {
        showToastMessage('No tabs found to import!');
        return;
      }

      showToastMessage(`Analyzing ${browserTabs.length} tabs...`);
      
      const newProjects = await generateProjectsFromTabs(browserTabs);
      
      if (newProjects.length > 0) {
        setProjects(newProjects);
        showToastMessage(`Created ${newProjects.length} projects from your tabs! 🎉`);
      } else {
        showToastMessage('Could not create projects from tabs');
      }
    } catch (error) {
      console.error('Error importing tabs:', error);
      showToastMessage('Error importing tabs. Check console.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeTabs = async () => {
    if (projects.length === 0) {
      showToastMessage('Create a project first!');
      return;
    }

    setIsAnalyzing(true);
    try {
      const updatedProjects = await Promise.all(
        projects.map(async (project) => {
          if (project.tabs.length > 0) {
            const [summary, takeaways, steps] = await Promise.all([
              generateProjectSummary(project.title, project.tabs),
              generateKeyTakeaways(project.title, project.tabs),
              generateNextSteps(project.title),
            ]);

            return {
              ...project,
              summary,
              keyTakeaways: takeaways,
              nextSteps: steps,
              aiUpdated: true,
              lastUpdated: new Date(),
            };
          }
          return project;
        })
      );

      setProjects(updatedProjects);
      showToastMessage('All projects analyzed by AI!');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleMergeMode = () => {
    if (mode === 'merge') {
      setMode('normal');
      setSelectedProjectIds([]);
    } else {
      setMode('merge');
    }
  };

  const handleToggleProjectSelection = (projectId: string) => {
    setSelectedProjectIds((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId]
    );
  };

  const handleMergeProjects = async () => {
    if (selectedProjectIds.length < 2) {
      showToastMessage('Select at least 2 projects to merge');
      return;
    }

    const projectsToMerge = projects.filter((p) => selectedProjectIds.includes(p.id));
    const allTabs = projectsToMerge.flatMap((p) => p.tabs);
    const mergedTitle = projectsToMerge.map((p) => p.title).join(' + ');

    const [summary, takeaways, steps] = await Promise.all([
      generateProjectSummary(mergedTitle, allTabs),
      generateKeyTakeaways(mergedTitle, allTabs),
      generateNextSteps(mergedTitle),
    ]);

    const mergedProject: Project = {
      id: Date.now().toString(),
      title: mergedTitle,
      emoji: '🔗',
      category: projectsToMerge[0].category,
      tabs: allTabs,
      summary,
      keyTakeaways: takeaways,
      nextSteps: steps,
      lastUpdated: new Date(),
      aiUpdated: true,
    };

    const remainingProjects = projects.filter((p) => !selectedProjectIds.includes(p.id));
    setProjects([mergedProject, ...remainingProjects]);
    setMode('normal');
    setSelectedProjectIds([]);
    showToastMessage(`Merged ${selectedProjectIds.length} projects!`);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updatedProject.id ? updatedProject : p)));
    setSelectedProject(updatedProject);
    showToastMessage('Project updated!');
  };

  const handleSplitTabs = async (tabIds: string[]) => {
    if (!selectedProject || tabIds.length === 0) return;

    const tabsToSplit = selectedProject.tabs.filter((t) => tabIds.includes(t.id));
    const remainingTabs = selectedProject.tabs.filter((t) => !tabIds.includes(t.id));

    if (remainingTabs.length === 0) {
      showToastMessage('Cannot split all tabs. Leave at least one tab in the original project.');
      return;
    }

    const [newSummary, newTakeaways, newSteps] = await Promise.all([
      generateProjectSummary(`Split from ${selectedProject.title}`, tabsToSplit),
      generateKeyTakeaways(`Split from ${selectedProject.title}`, tabsToSplit),
      generateNextSteps(`Split from ${selectedProject.title}`),
    ]);

    const newProject: Project = {
      id: Date.now().toString(),
      title: `Split from ${selectedProject.title}`,
      emoji: '✂️',
      category: selectedProject.category,
      tabs: tabsToSplit,
      summary: newSummary,
      keyTakeaways: newTakeaways,
      nextSteps: newSteps,
      lastUpdated: new Date(),
      aiUpdated: true,
    };

    const updatedOriginal = { ...selectedProject, tabs: remainingTabs };

    setProjects((prev) => [newProject, ...prev.map((p) => (p.id === selectedProject.id ? updatedOriginal : p))]);
    setSelectedProject(null);
    showToastMessage(`Split ${tabIds.length} tabs into a new project!`);
  };

  const filteredProjects = projects.filter((project) =>
    project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-sidebar h-screen bg-gray-50 flex flex-col relative">
      <Toast
        message={toastMessage}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />

      <AnimatePresence mode="wait">
        {selectedProject ? (
          <ProjectDetail
            key={selectedProject.id}
            project={selectedProject}
            onBack={() => setSelectedProject(null)}
            onUpdate={handleUpdateProject}
            onSplitTabs={handleSplitTabs}
          />
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col h-full"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 z-10 px-4 py-4">
              <div className="flex items-center justify-between mb-3">
                <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    🔍
                  </button>
                  <button
                    onClick={handleToggleMergeMode}
                    className={`p-2 rounded-lg transition-colors ${
                      mode === 'merge'
                        ? 'bg-primary text-white'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    ⇄
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {isSearchOpen && (
                  <motion.input
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 space-y-3">
                <AnimatePresence>
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onClick={() => setSelectedProject(project)}
                      isSelected={selectedProjectIds.includes(project.id)}
                      showCheckbox={mode === 'merge'}
                      onToggleSelect={() => handleToggleProjectSelection(project.id)}
                    />
                  ))}
                </AnimatePresence>

                {filteredProjects.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📭</div>
                    <p className="text-gray-500">
                      {searchQuery ? 'No projects found' : 'No projects yet'}
                    </p>
                  </div>
                )}
              </div>

              {filteredProjects.length > 0 && <InsightsCard projects={projects} />}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
              {mode === 'merge' ? (
                <div className="flex gap-2">
                  <button
                    onClick={handleMergeProjects}
                    disabled={selectedProjectIds.length < 2}
                    className="flex-1 px-4 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Merge Selected ({selectedProjectIds.length})
                  </button>
                  <button
                    onClick={handleToggleMergeMode}
                    className="px-4 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={handleImportBrowserTabs}
                    disabled={isAnalyzing}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                          🔄
                        </motion.span>
                        Analyzing...
                      </span>
                    ) : (
                      '🚀 Import & Analyze My Tabs'
                    )}
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCreateProject}
                      className="flex-1 px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      + New Project
                    </button>
                    <button
                      onClick={handleAnalyzeTabs}
                      disabled={isAnalyzing || projects.length === 0}
                      className="flex-1 px-3 py-2 border border-primary text-primary rounded-lg text-sm font-medium hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
                    >
                      ⚡ Re-analyze
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Sidebar;

