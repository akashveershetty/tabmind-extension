import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Project, Tab } from '../types';
import { generateProjectSummary, generateKeyTakeaways, generateNextSteps } from '../lib/aiService';

interface ProjectDetailProps {
  project: Project;
  onBack: () => void;
  onUpdate: (updatedProject: Project) => void;
  onSplitTabs: (tabIds: string[]) => void;
}

const ProjectDetail: React.FC<ProjectDetailProps> = ({
  project,
  onBack,
  onUpdate,
  onSplitTabs,
}) => {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isSplitMode, setIsSplitMode] = useState(false);
  const [selectedTabs, setSelectedTabs] = useState<string[]>([]);
  const [newStep, setNewStep] = useState('');
  const [isAddingStep, setIsAddingStep] = useState(false);

  const handleRegenerateSummary = async () => {
    setIsRegenerating(true);
    try {
      const [newSummary, newTakeaways, newSteps] = await Promise.all([
        generateProjectSummary(project.title, project.tabs),
        generateKeyTakeaways(project.title, project.tabs),
        generateNextSteps(project.title),
      ]);

      onUpdate({
        ...project,
        summary: newSummary,
        keyTakeaways: newTakeaways,
        nextSteps: newSteps,
        aiUpdated: true,
        lastUpdated: new Date(),
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleToggleTab = (tabId: string) => {
    setSelectedTabs(prev =>
      prev.includes(tabId) ? prev.filter(id => id !== tabId) : [...prev, tabId]
    );
  };

  const handleSplit = () => {
    if (selectedTabs.length > 0) {
      onSplitTabs(selectedTabs);
      setIsSplitMode(false);
      setSelectedTabs([]);
    }
  };

  const handleAddStep = () => {
    if (newStep.trim()) {
      onUpdate({
        ...project,
        nextSteps: [...project.nextSteps, newStep.trim()],
        lastUpdated: new Date(),
      });
      setNewStep('');
      setIsAddingStep(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <motion.div
      initial={{ x: 360, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 360, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="absolute inset-0 bg-white overflow-y-auto"
    >
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="p-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back to Projects</span>
          </button>

          <div className="flex items-start gap-3">
            <div className="text-4xl">{project.emoji}</div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{project.title}</h1>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span>{project.tabs.length} tabs</span>
                <span>•</span>
                <span>{formatDate(project.lastUpdated)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6">
        {/* Project Summary */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">Project Summary</h2>
            <button
              onClick={handleRegenerateSummary}
              disabled={isRegenerating}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary hover:text-white rounded-lg transition-colors disabled:opacity-50 border border-primary"
            >
              {isRegenerating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    ⚡
                  </motion.div>
                  <span>Regenerating...</span>
                </>
              ) : (
                <>
                  <span>✨</span>
                  <span>Regenerate</span>
                </>
              )}
            </button>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={project.summary}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`bg-gray-50 rounded-xl p-4 text-gray-700 leading-relaxed ${
                isRegenerating ? 'animate-pulse' : ''
              }`}
            >
              {project.summary}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Key Takeaways */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Key Takeaways</h2>
          <AnimatePresence mode="wait">
            <motion.ul
              key={project.keyTakeaways.join()}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              {project.keyTakeaways.map((takeaway, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 bg-blue-50 rounded-lg p-3"
                >
                  <span className="text-primary font-bold mt-0.5">•</span>
                  <span className="text-gray-700 flex-1">{takeaway}</span>
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </section>

        {/* Next Steps */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Next Steps</h2>
          <AnimatePresence mode="wait">
            <motion.ul
              key={project.nextSteps.join()}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              {project.nextSteps.map((step, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 bg-green-50 rounded-lg p-3"
                >
                  <input
                    type="checkbox"
                    className="mt-1 w-4 h-4 text-primary rounded border-gray-300"
                  />
                  <span className="text-gray-700 flex-1">{step}</span>
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>

          {isAddingStep ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={newStep}
                onChange={(e) => setNewStep(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddStep()}
                placeholder="Enter new step..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                autoFocus
              />
              <button
                onClick={handleAddStep}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => setIsAddingStep(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          ) : (
            <button
              onClick={() => setIsAddingStep(true)}
              className="mt-3 text-sm text-primary hover:underline font-medium"
            >
              + Add Step
            </button>
          )}
        </section>

        {/* Tabs Included */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">
              Tabs Included ({project.tabs.length})
            </h2>
            {!isSplitMode && project.tabs.length > 1 && (
              <button
                onClick={() => setIsSplitMode(true)}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
              >
                Split Tabs
              </button>
            )}
          </div>

          <div className="space-y-2">
            {project.tabs.map((tab, index) => (
              <motion.div
                key={tab.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  isSplitMode && selectedTabs.includes(tab.id)
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                {isSplitMode && (
                  <input
                    type="checkbox"
                    checked={selectedTabs.includes(tab.id)}
                    onChange={() => handleToggleTab(tab.id)}
                    className="w-4 h-4 text-primary rounded border-gray-300"
                  />
                )}

                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate text-sm">{tab.title}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <span className="truncate">{tab.domain}</span>
                    <span>•</span>
                    <span>{formatDate(tab.lastAccessed)}</span>
                  </div>
                </div>

                <a
                  href={tab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-primary transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </a>
              </motion.div>
            ))}
          </div>

          {isSplitMode && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex gap-2"
            >
              <button
                onClick={handleSplit}
                disabled={selectedTabs.length === 0}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Split to New Project ({selectedTabs.length})
              </button>
              <button
                onClick={() => {
                  setIsSplitMode(false);
                  setSelectedTabs([]);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          )}
        </section>
      </div>
    </motion.div>
  );
};

export default ProjectDetail;



