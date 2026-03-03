import React, { useState, useEffect } from 'react';
import { Search, Trash2, Filter } from 'lucide-react';
import TabRow from './TabRow';
import ProjectService from '../services/projectService';
import { Button } from './ui/button';
import { toast } from 'sonner';

export default function AllTabsView({ openTabUrls, demoTabs }) {
    const [tabs, setTabs] = useState([]);
    const [filteredTabs, setFilteredTabs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTabIds, setSelectedTabIds] = useState([]);
    const [loading, setLoading] = useState(true);

    const projectService = new ProjectService();

    useEffect(() => {
        loadTabs();
    }, [demoTabs]); // Re-run if demoTabs changes

    useEffect(() => {
        if (!tabs.length) return;

        const lowerQuery = searchQuery.toLowerCase();
        const filtered = tabs.filter(tab =>
            tab.title.toLowerCase().includes(lowerQuery) ||
            tab.url.toLowerCase().includes(lowerQuery) ||
            (tab.projectTitle && tab.projectTitle.toLowerCase().includes(lowerQuery))
        );
        setFilteredTabs(filtered);
    }, [searchQuery, tabs]);

    const loadTabs = async () => {
        setLoading(true);
        try {
            if (demoTabs && demoTabs.length > 0) {
                setTabs(demoTabs);
                setFilteredTabs(demoTabs);
            } else {
                const allTabs = await projectService.getAllTabs();
                setTabs(allTabs);
                setFilteredTabs(allTabs);
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to load tabs");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleSelect = (tabId) => {
        setSelectedTabIds(prev =>
            prev.includes(tabId) ? prev.filter(id => id !== tabId) : [...prev, tabId]
        );
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedTabIds(filteredTabs.map(t => t.id));
        } else {
            setSelectedTabIds([]);
        }
    };

    const handleDeleteSelected = async () => {
        if (selectedTabIds.length === 0) return;

        if (!confirm(`Are you sure you want to delete ${selectedTabIds.length} tabs? This will remove them from their projects.`)) return;

        try {
            await projectService.deleteTabs(selectedTabIds);
            toast.success(`Deleted ${selectedTabIds.length} tabs`);
            setSelectedTabIds([]);
            loadTabs(); // Refresh list
        } catch (e) {
            console.error(e);
            toast.error("Failed to delete tabs");
        }
    };

    const handleCategoryChange = async (tabId, currentProjectId, newCategoryName) => {
        try {
            const result = await projectService.moveTabToProject(tabId, currentProjectId, newCategoryName);
            toast.success(`Moved tab to "${result.target.title}"`);
            loadTabs(); // Refresh to show new project association
        } catch (e) {
            console.error(e);
            toast.error("Failed to move tab");
        }
    };

    return (
        <div className="w-full min-h-screen relative pb-24 bg-white flex flex-col">
            {/* Combined Sticky Header (Search + Column Headers) */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 border-b border-gray-200 shadow-sm">

                {/* Search Section */}
                <div className="p-4 pb-2">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-800">All Tabs</h2>
                        <span className="text-sm text-gray-500">{filteredTabs.length} tabs</span>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by title, url, or category..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Grid Header Row */}
                <div className="grid grid-cols-[24px_minmax(100px,1fr)_100px_24px] gap-2 px-2 py-2 bg-gray-50 text-xs uppercase text-gray-500 font-semibold tracking-wider border-b border-gray-100">
                    <div className="flex justify-center">
                        <input
                            type="checkbox"
                            onChange={handleSelectAll}
                            checked={filteredTabs.length > 0 && selectedTabIds.length === filteredTabs.length}
                            className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                    </div>
                    <div>Tab Details</div>
                    <div>Category</div>
                    <div></div>
                </div>
            </div>

            {/* Scrollable List Area */}
            <div className="flex-1">
                {loading ? (
                    <p className="text-center text-gray-500 py-12">Loading tabs...</p>
                ) : filteredTabs.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                            <Search className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">No tabs found matching "{searchQuery}"</p>
                    </div>
                ) : (
                    <div>
                        {filteredTabs.map(tab => (
                            <TabRow
                                key={`${tab.id}-${tab.projectId}`}
                                tab={tab}
                                selected={selectedTabIds.includes(tab.id)}
                                onToggleSelect={handleToggleSelect}
                                onToggleSelect={handleToggleSelect}
                                onCategoryChange={handleCategoryChange}
                                isActive={openTabUrls?.has(tab.url)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Bulk Actions Footer */}
            {selectedTabIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white border border-gray-200 shadow-xl rounded-full px-6 py-3 z-30 flex items-center gap-6 animate-in slide-in-from-bottom-4">
                    <span className="font-medium text-gray-900 text-sm whitespace-nowrap">{selectedTabIds.length} selected</span>
                    <div className="h-4 w-px bg-gray-200"></div>
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedTabIds([])}
                            className="text-gray-500 hover:text-gray-700 h-8"
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            className="bg-red-600 hover:bg-red-700 text-white h-8 rounded-full px-4"
                            onClick={handleDeleteSelected}
                        >
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                            Delete
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
