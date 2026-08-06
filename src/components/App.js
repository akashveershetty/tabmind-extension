import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './Header';
import ProjectList from './ProjectList';
import ProjectDetail from './ProjectDetail';
import LoadingSpinner from './LoadingSpinner';
import AILoadingExperience from './AILoadingExperience';
import ErrorBoundary from './ErrorBoundary';
import { useTabManagement } from '../hooks/useTabManagement';
import { useTabCategorization } from '../hooks/useTabCategorization';
import { useStorage } from '../hooks/useStorage';
import ProjectService from '../services/projectService';
import DemoDataService from '../services/demoDataService';
import StorageService from '../services/storageService';
import { Toaster } from './ui/sonner';
import { toast } from 'sonner';
import ViewToggle from './ViewToggle';
import AllTabsView from './AllTabsView';
import analytics from '../services/analyticsService';
// Local AI
import localLLMService from '../services/localLLMService';
import ModelDownload from './ModelDownload';
import PinNudgeBanner from './PinNudgeBanner';
import SettingsMenu from './SettingsMenu';
import AuthModal from './AuthModal';

const App = () => {
  const [activeProject, setActiveProject] = useState(null);
  const [currentView, setCurrentView] = useState('groups');
  const [isLoading, setIsLoading] = useState(false);
  const [useDemoData, setUseDemoData] = useState(false);

  // Local AI state
  const [localAIReady, setLocalAIReady] = useState(localLLMService.isReady);
  const [showLocalAIModal, setShowLocalAIModal] = useState(false);
  const [localAILoading, setLocalAILoading] = useState(false);

  // Advanced Management State
  const [isMergeMode, setIsMergeMode] = useState(false);
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);

  // Settings, Theme & User Auth state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get(['app_theme', 'user_email', 'user_verified'], (res) => {
        if (res.app_theme) setTheme(res.app_theme);
        if (res.user_email) setUserEmail(res.user_email);
        const verified = Boolean(res.user_verified);
        setIsVerified(verified);

        // First-time usage UI: Prompt user sign-up if unverified
        if (!res.user_email || !verified) {
          setShowAuthModal(true);
        }
      });
    }
    // Track app open session for DAU/MAU analytics retention
    analytics.track('app_open');
  }, []);

  const handleSaveUserEmail = async (email, magicKey = '') => {
    setUserEmail(email);
    setIsVerified(true);
    analytics.track('user_registered', { email_domain: email.includes('@') ? email.split('@')[1] : 'unknown' });
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({
        user_email: email,
        user_verified: true,
        user_magic_key: magicKey,
        verified_at: Date.now()
      });
    }
  };

  const handleSignOut = async () => {
    setUserEmail('');
    setIsVerified(false);
    analytics.track('user_signed_out');
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.remove(['user_email', 'user_verified', 'user_magic_key']);
    }
    setShowAuthModal(true);
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    analytics.track('toggle_theme', { theme: nextTheme });
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ app_theme: nextTheme });
    }
  };

  // Hooks
  const { captureTabs, tabs, saveTabs, loadTabs } = useTabManagement();
  const { categorizeTabs, categorizedTabs, progress } = useTabCategorization();
  const { loadSettings, saveSettings } = useStorage();
  const projectService = new ProjectService();

  const [openTabUrls, setOpenTabUrls] = useState(new Set());
  const [projectListKey, setProjectListKey] = useState(0);
  const [projectCounts, setProjectCounts] = useState({ groupCount: 0, tabCount: 0 });

  const updateProjectCounts = async () => {
    try {
      const loadedParams = await projectService.getProjects();
      const validProjects = (loadedParams || []).filter(p => p.tabs && p.tabs.length > 0);
      const totalSavedTabs = validProjects.reduce((sum, p) => sum + p.tabs.length, 0);
      setProjectCounts({
        groupCount: validProjects.length,
        tabCount: totalSavedTabs
      });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    updateProjectCounts();
  }, [projectListKey, activeProject]);

  const handleAnalyzeTabsRef = useRef();

  // Initialize and track open tabs
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const settings = await loadSettings();
        setUseDemoData(settings.useDemoData || false);
        await updateOpenTabs();
      } finally {
        setIsLoading(false);
      }
    };
    init();

    // ── Auto-warm Local LLM if model already cached ─────────────────────────
    // After the first download, the model lives in browser Cache Storage.
    // We silently re-initialize the engine each session so the user doesn't
    // have to manually trigger it again.
    (async () => {
      if (localLLMService.isReady) return; // already up
      const cached = await localLLMService.constructor.isModelCached();
      if (!cached) return;  // model not downloaded yet — wait for manual trigger

      console.log('[App] Model found in cache — auto-initializing Local LLM...');
      setLocalAILoading(true);
      try {
        await localLLMService.initialize();
        setLocalAIReady(true);
        console.log('[App] ✅ Local LLM auto-initialized from cache.');
      } catch (e) {
        console.warn('[App] Local LLM auto-init failed (will need manual trigger):', e.message);
      } finally {
        setLocalAILoading(false);
      }
    })();

    const handleTabUpdate = () => updateOpenTabs();
    const handleMessage = (message) => {
      if (message.action === 'db_blocked') {
        toast.warning('Database upgrade blocked. Please close other Wren AI windows.', {
          duration: 10000,
          id: 'db-blocked'
        });
      } else if (message.action === 'TAB_INTENT_ASSIGNED') {
        toast.info(`Goal "${message.intent}" saved! Auto-organizing workspace...`);
        if (handleAnalyzeTabsRef.current) {
          handleAnalyzeTabsRef.current(true);
        }
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    chrome.tabs.onUpdated.addListener(handleTabUpdate);
    chrome.tabs.onRemoved.addListener(handleTabUpdate);
    chrome.tabs.onActivated.addListener(handleTabUpdate);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
      chrome.tabs.onUpdated.removeListener(handleTabUpdate);
      chrome.tabs.onRemoved.removeListener(handleTabUpdate);
      chrome.tabs.onActivated.removeListener(handleTabUpdate);
    };
  }, []);

  const updateOpenTabs = async () => {
    try {
      const tabs = await chrome.tabs.query({});
      const urls = new Set(tabs.map(t => t.url));
      setOpenTabUrls(urls);
    } catch (e) {
      console.error("Failed to track open tabs", e);
    }
  };

  const refreshProjects = () => {
    setProjectListKey(prev => prev + 1);
  };

  const handleLocalAIReady = () => {
    setLocalAIReady(true);
    setShowLocalAIModal(false);
    analytics.track('local_ai_enabled');
    toast.success('🧠 Local AI is ready! Your tabs will now be analyzed on-device.');

    // Automatically resume analysis if this was triggered natively
    // We pass `true` to immediately bypass the stale `localAIReady` state closure
    setTimeout(() => {
      handleAnalyzeTabs(true);
    }, 500);
  };

  // V2: Direct categorization flow (no draft review step)
  const handleAnalyzeTabs = async (bypassReadyCheck = false) => {
    // Prevent React MouseEvents from acting as truthy bypass flags
    const bypass = typeof bypassReadyCheck === 'boolean' ? bypassReadyCheck : false;

    // Check active provider from ProviderFactory
    let activeProvider = null;
    try {
      activeProvider = await ProviderFactory.getActiveProvider();
    } catch (e) { }

    const isCloudProvider = activeProvider && (
      activeProvider.constructor.name === 'OpenAIProvider' ||
      activeProvider.constructor.name === 'AnthropicProvider' ||
      activeProvider.constructor.name === 'GeminiProvider'
    );

    // Only prompt for Local AI WebGPU model download if WebLLM is active AND local AI is not ready AND not bypassed
    if (!isCloudProvider && !localAIReady && !bypass) {
      const isCached = await localLLMService.isModelCached();
      if (isCached) {
        console.log('[App] Model already cached in browser Storage — auto-initializing engine...');
        try {
          await localLLMService.initialize();
          setLocalAIReady(true);
        } catch (e) {
          setShowLocalAIModal(true);
          return;
        }
      } else {
        setShowLocalAIModal(true);
        return;
      }
    }

    console.log('[App] Starting V2 analysis...');
    analytics.track('click_reanalyze', { provider: isCloudProvider ? activeProvider.constructor.name : 'local_gemma' });
    setIsLoading(true);

    try {
      let tabsToProcess = [];
      if (useDemoData) {
        const demoService = new DemoDataService();
        tabsToProcess = demoService.getDemoTabs();
      } else {
        tabsToProcess = await captureTabs();
      }

      // Filter out tabs that are already in projects (Prevent Duplication)
      const existingProjects = await projectService.getProjects();
      const existingUrls = new Set();
      existingProjects.forEach(p => {
        // Skip "Uncategorized" or "General" projects from being considered "already organized"
        // This allows users to re-run analysis on them easily
        if (p.title === 'Uncategorized' || p.title === 'General') return;

        p.tabs.forEach(t => existingUrls.add(t.url));
      });

      let newTabs = tabsToProcess.filter(t => !existingUrls.has(t.url));

      // If all open tabs are already in projects, force re-analysis on active open tabs
      if (newTabs.length === 0 && tabsToProcess.length > 0) {
        console.log('[App] All open tabs belong to existing projects. Re-analyzing active workspace tabs...');
        newTabs = tabsToProcess;
      }

      if (newTabs.length === 0) {
        toast.info('No open tabs to organize.');
        setIsLoading(false);
        return;
      }

      const results = await categorizeTabs(newTabs);

      // Auto-save immediately — skip the draft review step
      const tabsToSave = results || categorizedTabs;
      if (tabsToSave && tabsToSave.length > 0) {
        console.log('[App] Auto-saving organized tabs...');
        await projectService.importCategoriesAsProjects(tabsToSave);
        analytics.track('tabs_analyzed_v2', { tabCount: tabsToSave.length });
        refreshProjects();
        toast.success('Tabs successfully organized!');
      }
    } catch (error) {
      console.error('[App] Analysis failed:', error);
      toast.error(`Analysis failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  handleAnalyzeTabsRef.current = handleAnalyzeTabs;

  const handleResumeSession = async (project) => {
    if (!project || !project.tabs) return;
    analytics.track('restore_session', { tab_count: project.tabs.length, project_title: project.title });
    setIsLoading(true);
    try {
      for (const tab of project.tabs) {
        await chrome.tabs.create({ url: tab.url, active: false });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearData = async () => {
    try {
      const storage = new StorageService();
      await storage.clearAllData();
      refreshProjects();
      analytics.track('clear_data');
      toast.success('All data cleared');
    } catch (e) {
      console.error('Failed to clear data', e);
      toast.error('Failed to clear data');
    }
  };

  // ... (Update/Merge handlers remain same) ...
  const handleUpdateProject = async (project) => { /* ... */
    try {
      await projectService.updateProject(project);
      setActiveProject(project);
      toast.success('Project saved');
      refreshProjects();
    } catch (e) { console.error(e); toast.error('Failed to save project'); }
  };
  const handleUpdateTab = async (projectId, tabId, updates) => { /* ... */
    try {
      const updatedProject = await projectService.updateTabInProject(projectId, tabId, updates);
      setActiveProject(updatedProject);
      refreshProjects();
    } catch (e) { console.error(e); toast.error('Failed to update tab'); }
  };
  const handleMergeProjects = async () => { /* ... */
    if (selectedProjectIds.length < 2) return;
    setIsLoading(true);
    try {
      await projectService.mergeProjects(selectedProjectIds);
      setIsMergeMode(false);
      setSelectedProjectIds([]);
      analytics.track('merge_projects', { count: selectedProjectIds.length });
      toast.success('Projects merged!');
      refreshProjects();
    } catch (e) { console.error(e); toast.error('Failed to merge projects'); } finally { setIsLoading(false); }
  };
  const handleSplitTabs = async (tabIds) => { /* ... */
    if (!activeProject) return;
    setIsLoading(true);
    try {
      await projectService.splitProject(activeProject.id, tabIds);
      setActiveProject(null);
      analytics.track('split_project', { tabCount: tabIds.length });
      toast.success('Project split successfully');
      refreshProjects();
    } catch (e) { console.error(e); toast.error('Failed to split project'); } finally { setIsLoading(false); }
  };

  const handleReanalyzeProject = async (projectId) => {
    setIsLoading(true);
    try {
      if (projectId) {
        // Specific Project Re-analysis
        const updated = await projectService.reanalyzeProject(projectId);
        setActiveProject(updated);
        analytics.track('reanalyze_project', { projectId });
        toast.success('Project re-analyzed');
      } else {
        // Global Re-analysis (Currently not bound to a UI button but preserved for safety)
        let freshTabs = [];
        if (useDemoData) {
          const demoService = new DemoDataService();
          freshTabs = demoService.getDemoTabs();
        } else {
          freshTabs = await captureTabs();
        }
        await projectService.reanalyzeAllTabs(freshTabs);
        analytics.track('reanalyze_all_tabs_triggered');
        toast.success('Workspace re-analyzed! Manual changes preserved.');
        setActiveProject(null);
      }
      refreshProjects();
    } catch (e) {
      console.error(e);
      toast.error('Re-analysis failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (projectId, isHelpful, comment = '') => {
    try {
      const storage = new StorageService();
      await storage.saveFeedback({
        projectId,
        isHelpful,
        comment,
        timestamp: Date.now(),
        type: 'grouping_quality'
      });
      analytics.track('feedback_submitted', { projectId, isHelpful, hasComment: !!comment });
    } catch (e) {
      console.error('Failed to save feedback', e);
    }
  };


  return (
    <ErrorBoundary>
      <div className="h-full flex flex-col min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-200" data-theme={theme}>
        <Toaster position="top-center" closeButton />

        {/* Local AI Download Modal (full-screen overlay) */}
        {showLocalAIModal && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '24px', overflowY: 'auto' }}
            onClick={(e) => e.target === e.currentTarget && setShowLocalAIModal(false)}
          >
            <div style={{ width: '100%', maxWidth: 420, maxHeight: '90vh', overflow: 'auto', marginBottom: '24px' }}>
              <ModelDownload
                onReady={handleLocalAIReady}
                onCancel={() => {
                  setShowLocalAIModal(false);
                  handleAnalyzeTabs(true);
                }}
              />
            </div>
          </div>
        )}

        {/* Settings Modal (full-screen overlay) */}
        {showSettingsModal && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '24px', paddingLeft: '16px', paddingRight: '16px', overflowY: 'auto' }}
            onClick={(e) => e.target === e.currentTarget && setShowSettingsModal(false)}
          >
            <div style={{ width: '100%', maxWidth: 420, maxHeight: '90vh', overflow: 'auto', marginBottom: '24px' }}>
              <SettingsMenu
                onClose={() => setShowSettingsModal(false)}
                onClearData={handleClearData}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                userEmail={userEmail}
                isVerified={isVerified}
                onOpenAuthModal={() => setShowAuthModal(true)}
                onSignOut={handleSignOut}
              />
            </div>
          </div>
        )}

        {/* Auth Modal */}
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSaveEmail={handleSaveUserEmail}
          initialEmail={userEmail}
          isFirstTime={!isVerified}
        />

        {/* Header */}
        {!activeProject && (
          <>
            <Header
              onAnalyzeTabs={handleAnalyzeTabs}
              onSettings={() => setShowSettingsModal(prev => !prev)}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              userEmail={userEmail}
              onOpenAuthModal={() => setShowAuthModal(true)}
            />
            <PinNudgeBanner />
          </>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-start pt-10 h-full flex-1 animate-in fade-in duration-300">
            <AILoadingExperience progress={progress} />
          </div>
        ) : (
          <>
            {!activeProject && (
              <ViewToggle
                currentView={currentView}
                onViewChange={(view) => {
                  setCurrentView(view);
                  analytics.track('view_toggle', { view });
                }}
                groupCount={projectCounts.groupCount}
                tabCount={projectCounts.tabCount}
                isMergeMode={isMergeMode}
                onToggleMergeMode={() => {
                  setIsMergeMode(!isMergeMode);
                  setSelectedProjectIds([]);
                }}
              />
            )}

            <div className="flex-1 overflow-y-auto relative">

              {activeProject ? (
                <ProjectDetail
                  project={activeProject}
                  onBack={() => { setActiveProject(null); analytics.track('project_back'); }}
                  onResume={(p) => {
                    handleResumeSession(p);
                    analytics.track('resume_session', { projectId: p.id });
                  }}
                  onUpdateProject={handleUpdateProject}
                  onUpdateTab={handleUpdateTab}
                  onSplitTabs={handleSplitTabs}
                  onReanalyze={handleReanalyzeProject}
                  openTabUrls={openTabUrls}
                  onFeedback={handleFeedback}
                />
              ) : (
                currentView === 'groups' ? (
                  <ProjectList
                    key={projectListKey}
                    onSelectProject={(p) => { setActiveProject(p); analytics.track('project_opened', { projectId: p.id }); }}
                    onResumeSession={handleResumeSession}
                    isMergeMode={isMergeMode}
                    onToggleMergeMode={() => {
                      setIsMergeMode(!isMergeMode);
                      setSelectedProjectIds([]);
                    }}
                    selectedProjectIds={selectedProjectIds}
                    onToggleProjectSelection={(id) => {
                      setSelectedProjectIds(prev =>
                        prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
                      );
                    }}
                    onMergeProjects={handleMergeProjects}
                    onClearData={handleClearData}
                    openTabUrls={openTabUrls}
                    onAnalyzeTabs={handleAnalyzeTabs}
                    onProjectsLoaded={setProjectCounts}
                  />
                ) : (
                  <AllTabsView openTabUrls={openTabUrls} />
                )
              )}
            </div>
          </>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default App;
