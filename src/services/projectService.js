import StorageService from './storageService';
import aiService from './aiService'; // singleton — do NOT call new
import ProviderFactory from './ai/providers/ProviderFactory';

class ProjectService {
    constructor() {
        this.storage = new StorageService();
        this.aiService = aiService;
    }

    async createProject(title, tabs = []) {
        const project = {
            id: crypto.randomUUID(),
            title,
            tabs,
            createdAt: Date.now(),
            lastActive: Date.now(),
            summary: '',
            takeaways: [],
            nextSteps: []
        };

        await this.storage.saveProject(project);
        return project;
    }

    async getProjects() {
        return await this.storage.loadProjects();
    }

    async getProject(id) {
        return await this.storage.getProject(id);
    }

    async updateProject(project) {
        const updated = {
            ...project,
            lastActive: Date.now(),
            isUserModified: true // Flag that the user manually updated this project
        };
        await this.storage.saveProject(updated);
        return updated;
    }

    async deleteProject(id) {
        await this.storage.deleteProject(id);
    }

    async addTabsToProject(projectId, newTabs) {
        const project = await this.getProject(projectId);
        if (!project) throw new Error('Project not found');

        const updatedTabs = [...project.tabs, ...newTabs];

        // De-duplicate by ID or URL if needed?
        // For now, assume unique tabs provided

        const updatedProject = {
            ...project,
            tabs: updatedTabs,
            lastActive: Date.now()
            // Note: Summary might become stale here
        };

        await this.storage.saveProject(updatedProject);
        return updatedProject;
    }

    async removeTabFromProject(projectId, tabId) {
        const project = await this.getProject(projectId);
        if (!project) throw new Error('Project not found');

        const updatedTabs = project.tabs.filter(t => t.id !== tabId);

        const updatedProject = {
            ...project,
            tabs: updatedTabs,
            lastActive: Date.now(),
            isUserModified: true
        };

        await this.storage.saveProject(updatedProject);
        return updatedProject;
    }

    // Convert categories from legacy/analysis into Projects
    async importCategoriesAsProjects(categorizedTabs) {
        console.log('[ProjectService] Importing categories as projects...');
        const existingProjects = await this.getProjects();
        const existingTabMap = new Map();

        // Build a map of url -> currentProjectId to check for existing assignments
        existingProjects.forEach(p => {
            p.tabs.forEach(t => {
                existingTabMap.set(t.url, p.id);
            });
        });

        // Track tabs to remove from old "Uncategorized" projects to prevent duplication
        const tabsToRemoveFromOldProjects = new Map(); // projectId -> Set<tabUrl>
        const updatedExistingProjects = new Set(); // Set of existing projects modified with fresh AI fields

        // Group by category, and update existing valid projects if fresh AI data exists
        const groups = {};
        for (const tab of categorizedTabs) {
            const currentProjectId = existingTabMap.get(tab.url);
            const currentProject = currentProjectId ? existingProjects.find(p => p.id === currentProjectId) : null;
            const isUncategorizedProject = currentProject && (currentProject.title === 'Uncategorized' || currentProject.title === 'General');

            if (currentProjectId && currentProject) {
                if (isUncategorizedProject) {
                    // It's in an old "Uncategorized" project, so we want to MOVE it to the new group.
                    if (!tabsToRemoveFromOldProjects.has(currentProjectId)) {
                        tabsToRemoveFromOldProjects.set(currentProjectId, new Set());
                    }
                    tabsToRemoveFromOldProjects.get(currentProjectId).add(tab.url);
                } else {
                    // It's in a valid project (e.g. "Debugging"). Update the existing project's summary, nextSteps, and aiProvider!
                    if (tab.summary || tab.intent) {
                        currentProject.summary = tab.summary || currentProject.summary;
                        currentProject.nextSteps = (tab.nextSteps || tab.next_steps)?.length > 0 ? (tab.nextSteps || tab.next_steps) : currentProject.nextSteps;
                        currentProject.aiProvider = tab.aiProvider || currentProject.aiProvider;
                        currentProject.lastActive = Date.now();
                        updatedExistingProjects.add(currentProject);
                    }
                    continue;
                }
            }

            const cat = tab.categoryName || tab.category || 'Uncategorized';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(tab);
        }

        // Save updated existing projects that received fresh AI summaries
        for (const proj of updatedExistingProjects) {
            console.log(`[ProjectService] Updated existing project "${proj.title}" with fresh AI analysis from provider: ${proj.aiProvider}`);
            await this.storage.saveProject(proj);
        }

        const projects = Array.from(updatedExistingProjects);
        const groupEntries = Object.entries(groups);
        console.log(`[ProjectService] Found ${groupEntries.length} new categories to import.`);

        // Process sequentially to avoid DB contention and improve debuggability
        for (const [title, tabs] of groupEntries) {
            try {
                // ... (rest of logic remains same, but we need to ensure we don't duplicate logic if I replace the whole block)
                // Actually, I should just copy the logic since I'm replacing the loop setup
                console.log(`[ProjectService] Processing project: "${title}" (${tabs.length} tabs)`);

                // Find existing project with same title
                const existing = existingProjects.find(p => p.title === title);
                let project;

                // Get emoji from tabs
                const validEmojis = tabs
                    .map(t => t.emoji)
                    .filter(e => e && e !== '📂' && e !== '📁' && e !== '📌' && e !== 'Uncategorized');
                const emoji = validEmojis.length > 0 ? validEmojis[0] : '📂';

                const newAiTab = tabs.find(t => t.summary || t.intent);
                const freshSummary = newAiTab?.summary || '';
                const freshNextSteps = (newAiTab?.nextSteps || newAiTab?.next_steps) || [];
                const freshProvider = newAiTab?.aiProvider || 'AI';

                if (existing) {
                    // Merge tabs and de-duplicate by URL
                    const combinedTabs = [...existing.tabs, ...tabs];
                    const uniqueTabs = [];
                    const seenUrls = new Set();

                    for (const tab of combinedTabs) {
                        if (!seenUrls.has(tab.url)) {
                            seenUrls.add(tab.url);
                            uniqueTabs.push(tab);
                        }
                    }

                    // Upgrade emoji
                    const isExistingGeneric = !existing.emoji || existing.emoji === '📂' || existing.emoji === '📁';
                    const finalEmoji = (!isExistingGeneric) ? existing.emoji : emoji;

                    project = {
                        ...existing,
                        tabs: uniqueTabs,
                        emoji: finalEmoji,
                        lastActive: Date.now(),
                        summary: freshSummary || existing.summary || '',
                        nextSteps: freshNextSteps.length > 0 ? freshNextSteps : (existing.nextSteps || []),
                        aiProvider: freshProvider || existing.aiProvider || 'AI'
                    };
                    await this.storage.saveProject(project);
                } else {
                    // Create new project
                    project = await this.createProject(title, tabs);
                    project.emoji = emoji;
                    project.summary = freshSummary;
                    project.nextSteps = freshNextSteps;
                    project.aiProvider = freshProvider;

                    await this.storage.saveProject(project);
                }

                // Trigger AI Analysis if summary is missing
                if (!project.summary) {
                    try {
                        // console.log(`[ProjectService] Analyzing project: "${title}"`);
                        // Only analyze if it's not "Uncategorized" itself
                        if (title !== 'Uncategorized') {
                            const analyzedFields = await this.aiService.analyzeProject(project);
                            project = { ...project, ...analyzedFields, id: project.id, tabs: project.tabs, emoji: project.emoji };
                            await this.storage.saveProject(project);
                        }
                    } catch (e) {
                        console.error(`[ProjectService] Analysis failed for project "${title}":`, e);
                    }
                }

                projects.push(project);

            } catch (err) {
                console.error(`[ProjectService] Failed to import project "${title}":`, err);
            }
        }

        // ─── CLEANUP: Remove moved tabs from old "Uncategorized" projects ───
        if (tabsToRemoveFromOldProjects.size > 0) {
            console.log('[ProjectService] Cleaning up moved tabs from old projects...');
            for (const [projectId, urlSet] of tabsToRemoveFromOldProjects.entries()) {
                const oldProject = await this.getProject(projectId);
                if (oldProject) {
                    const newTabs = oldProject.tabs.filter(t => !urlSet.has(t.url));
                    if (newTabs.length === 0) {
                        console.log(`[ProjectService] Deleting empty project: ${oldProject.title}`);
                        await this.deleteProject(projectId);
                    } else {
                        console.log(`[ProjectService] Removed ${oldProject.tabs.length - newTabs.length} tabs from ${oldProject.title}`);
                        await this.storage.saveProject({
                            ...oldProject,
                            tabs: newTabs,
                            lastActive: Date.now()
                        });
                    }
                }
            }
        }

        console.log('[ProjectService] Import finished.');
        return projects;
    }
    // Advanced Management Features

    async updateTabInProject(projectId, tabId, updates) {
        const project = await this.getProject(projectId);
        if (!project) throw new Error('Project not found');

        const updatedTabs = project.tabs.map(t =>
            t.id === tabId ? { ...t, ...updates } : t
        );

        const updatedProject = {
            ...project,
            tabs: updatedTabs,
            lastActive: Date.now(),
            isUserModified: true
        };

        await this.storage.saveProject(updatedProject);
        return updatedProject;
    }

    async mergeProjects(projectIds) {
        const allProjects = await this.getProjects();
        const projectsToMerge = allProjects.filter(p => projectIds.includes(p.id));

        if (projectsToMerge.length < 2) throw new Error('Need at least 2 projects to merge');

        // Combined Title
        const title = projectsToMerge.map(p => p.title).join(' + ');

        // Combined Tabs (De-duplicated)
        const allTabs = projectsToMerge.flatMap(p => p.tabs);
        const uniqueTabs = [];
        const seenUrls = new Set();

        for (const tab of allTabs) {
            if (!seenUrls.has(tab.url)) {
                seenUrls.add(tab.url);
                uniqueTabs.push(tab);
            }
        }

        // Create Merged Project
        const newProject = await this.createProject(title, uniqueTabs);
        newProject.emoji = '🔗'; // Link emoji for merged

        // Inherit category from first project
        newProject.category = projectsToMerge[0].category || 'Merged';

        // Trigger Analysis
        try {
            const analyzed = await this.aiService.analyzeProject(newProject, 'merge');
            await this.storage.saveProject(analyzed);
            Object.assign(newProject, analyzed);
        } catch (e) {
            console.error("Analysis failed for merged project", e);
        }

        // Delete old projects
        for (const p of projectsToMerge) {
            await this.deleteProject(p.id);
        }

        return newProject;
    }

    async splitProject(projectId, tabIdsToSplit) {
        const project = await this.getProject(projectId);
        if (!project) throw new Error('Project not found');

        const tabsToMove = project.tabs.filter(t => tabIdsToSplit.includes(t.id));
        const tabsToKeep = project.tabs.filter(t => !tabIdsToSplit.includes(t.id));

        if (tabsToKeep.length === 0) throw new Error('Cannot move all tabs. Use Rename instead.');

        // 1. Update original project
        const updatedOriginal = {
            ...project,
            tabs: tabsToKeep,
            lastActive: Date.now()
        };
        await this.storage.saveProject(updatedOriginal);

        // 2. Create new project
        const newTitle = `Split from ${project.title}`;
        const newProject = await this.createProject(newTitle, tabsToMove);
        newProject.category = project.category;
        newProject.emoji = '✂️';

        // Trigger Analysis for new project
        try {
            const analyzed = await this.aiService.analyzeProject(newProject);
            await this.storage.saveProject(analyzed);
            Object.assign(newProject, analyzed);
        } catch (e) {
            console.error("Analysis failed for split project", e);
        }

        return { original: updatedOriginal, new: newProject };
    }

    async moveTabToProject(tabId, currentProjectId, newProjectTitle) {
        // 1. Get current project and remove tab
        const currentProject = await this.getProject(currentProjectId);
        if (!currentProject) throw new Error('Current project not found');

        const tabToMove = currentProject.tabs.find(t => t.id === tabId);
        if (!tabToMove) throw new Error('Tab not found in current project');

        const updatedCurrentTabs = currentProject.tabs.filter(t => t.id !== tabId);
        const updatedCurrentProject = {
            ...currentProject,
            tabs: updatedCurrentTabs,
            lastActive: Date.now(),
            isUserModified: true
        };
        await this.storage.saveProject(updatedCurrentProject);

        // 2. Find or Create target project
        const projects = await this.getProjects();
        let targetProject = projects.find(p => p.title.toLowerCase() === newProjectTitle.toLowerCase());

        if (targetProject) {
            // Add to existing
            const updatedTargetTabs = [...targetProject.tabs, tabToMove];
            // Update tab's internal category if we track it on the tab object
            // tabToMove.category = newProjectTitle; // Optional, depends on data model

            targetProject = {
                ...targetProject,
                tabs: updatedTargetTabs,
                lastActive: Date.now()
            };
            await this.storage.saveProject(targetProject);
        } else {
            // Create New
            targetProject = await this.createProject(newProjectTitle, [tabToMove]);
            // Attempt to categorize/analyze new project?
            // For now, just set title as category
            targetProject.category = newProjectTitle;
            targetProject.isUserModified = true;
            await this.storage.saveProject(targetProject);
        }

        // Phase 11: Trigger AI Learning
        try {
            // MemoryService expects: learnFromCorrection(oldCategory, newCategory, tabsArray)
            await this.aiService.learnFromCorrection('categorization', newProjectTitle, [tabToMove]);
        } catch (e) {
            console.warn('Failed to trigger AI learning on move:', e);
        }

        return { source: updatedCurrentProject, target: targetProject };
    }

    // Phase 7: All Tabs View Support

    async getAllTabs() {
        const projects = await this.getProjects();
        const allTabs = [];

        projects.forEach(project => {
            if (project.tabs && project.tabs.length > 0) {
                project.tabs.forEach(tab => {
                    allTabs.push({
                        ...tab,
                        projectId: project.id,
                        projectTitle: project.title,
                        projectEmoji: project.emoji,
                        // Pre-calculate timestamp for efficient sorting
                        _sortTs: tab.lastAccessed ? new Date(tab.lastAccessed).getTime() : 0
                    });
                });
            }
        });

        // Sort by lastAccessed (newest first)
        return allTabs.sort((a, b) => b._sortTs - a._sortTs);
    }

    async reanalyzeProject(projectId) {
        const project = await this.getProject(projectId);
        if (!project) throw new Error('Project not found');

        console.log(`[ProjectService] Re-analyzing project: "${project.title}" for summary...`);

        let newSummary = project.summary;
        let newNextSteps = project.nextSteps || project.next_steps || [];

        let newProvider = project.aiProvider || 'AI';
        try {
            const provider = await ProviderFactory.getActiveProvider();
            if (provider) {
                const refinement = await provider.clusterByIntent(
                    { groupName: project.title, tabs: project.tabs },
                    {}
                );
                if (refinement) {
                    newSummary = refinement.summary || newSummary;
                    newNextSteps = refinement.nextSteps || newNextSteps;
                    newProvider = provider.name || newProvider;
                } else {
                    if (typeof window !== 'undefined' && window.toast) {
                        window.toast.warning(`[${provider.name}] Could not generate new summary. Retained previous summary.`);
                    }
                }
            }
        } catch (e) {
            console.error('[ProjectService] Failed to re-analyze project summary:', e);
            if (typeof window !== 'undefined' && window.toast) {
                window.toast.error(`Re-analysis failed: ${e.message}`);
            }
        }

        // Merge results
        const updatedProject = {
            ...project,
            summary: newSummary,
            nextSteps: newNextSteps,
            aiProvider: newProvider,
            lastActive: Date.now()
        };

        await this.storage.saveProject(updatedProject);
        return updatedProject;
    }

    async reanalyzeAllTabs(openTabs = []) {
        console.log('[ProjectService] Starting Global Re-analysis...');
        const projects = await this.getProjects();

        // 1. Separate "Locked" user tabs vs "Unlocked" tabs
        const lockedProjects = [];
        let unlockedTabs = [...openTabs]; // Start with all currently open tabs
        const seenUnlockedUrls = new Set(unlockedTabs.map(t => t.url));

        // Let's identify which project tabs are locked
        for (const project of projects) {
            if (project.title === 'Uncategorized' || project.title === 'General' || !project.isUserModified) {
                // Unlocked project -> dump its tabs into the re-analysis pool
                for (const tab of project.tabs) {
                    if (!seenUnlockedUrls.has(tab.url)) {
                        seenUnlockedUrls.add(tab.url);
                        unlockedTabs.push(tab);
                    }
                }
                // Delete unlocked projects so they can be regenerated
                if (project.title !== 'Uncategorized' && project.title !== 'General') {
                    await this.deleteProject(project.id);
                }
            } else {
                // Locked user project -> keep it completely safe as is
                lockedProjects.push(project);
            }
        }

        // 2. Remove any tabs from `unlockedTabs` that are ALREADY inside a `lockedProject`
        // (For example, if an open browser tab is already neatly filed in "My Shopping List", we don't want to extract it)
        const lockedUrls = new Set();
        lockedProjects.forEach(p => p.tabs.forEach(t => lockedUrls.add(t.url)));

        unlockedTabs = unlockedTabs.filter(t => !lockedUrls.has(t.url));

        if (unlockedTabs.length === 0) {
            console.log('[ProjectService] No unlocked tabs to re-analyze.');
            return projects;
        }

        console.log(`[ProjectService] Re-analyzing ${unlockedTabs.length} unlocked tabs...`);

        // 3. Send all unlocked tabs to the AI
        const newCategories = await this.aiService.categorizeMultipleTabs(unlockedTabs);

        // 4. Import the new AI categories
        // Because we already deleted the AI-generated unlocked projects, `importCategoriesAsProjects` 
        // will safely re-create them or merge them cleanly with existing Uncategorized data.
        await this.importCategoriesAsProjects(newCategories);

        // Return updated list
        return await this.getProjects();
    }

    async deleteTabs(tabIdsToDelete) {
        // We need to find which projects these tabs belong to and remove them
        const projects = await this.getProjects();
        let projectsChanged = false;

        const updatedProjects = projects.map(project => {
            const initialCount = project.tabs.length;
            const newTabs = project.tabs.filter(t => !tabIdsToDelete.includes(t.id));

            if (newTabs.length !== initialCount) {
                projectsChanged = true;
                return {
                    ...project,
                    tabs: newTabs,
                    lastActive: Date.now()
                };
            }
            return project;
        });

        if (projectsChanged) {
            // Filter out projects that might have become empty? 
            // For now, let's keep empty projects or the user can delete them manually.
            // Or typically we might want to delete empty projects.
            // Let's keep them for now to avoid accidental data loss of project metadata (notes etc)

            for (const project of updatedProjects) {
                await this.storage.saveProject(project);
            }
        }

        return updatedProjects;
    }
}

export default ProjectService;
