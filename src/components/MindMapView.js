import React, { useState, useMemo } from 'react';
import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ChevronDown, ChevronRight, ExternalLink, X, Edit3, Plus } from 'lucide-react';
import CategoryNode from './CategoryNode';
import TabNode from './TabNode';
import { useDragAndDrop } from '../hooks/useDragAndDrop';

const MindMapView = ({
  tabs,
  categories,
  onTabClick,
  onTabClose,
  onTabUpdate,
  onAddNote
}) => {
  const [collapsedCategories, setCollapsedCategories] = useState(new Set());
  const [editingTab, setEditingTab] = useState(null);
  const [newNote, setNewNote] = useState('');

  const {
    activeId,
    handleDragStart,
    handleDragEnd,
    handleDragOver
  } = useDragAndDrop();

  // Group tabs by category
  const tabsByCategory = useMemo(() => {
    const grouped = {};
    categories.forEach(category => {
      grouped[category.id] = {
        ...category,
        tabs: tabs.filter(tab => tab.category === category.id)
      };
    });
    return grouped;
  }, [tabs, categories]);

  // Toggle category collapse
  const toggleCategory = (categoryId) => {
    setCollapsedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // Handle tab note editing
  const handleEditNote = (tabId) => {
    setEditingTab(tabId);
    setNewNote(tabs.find(tab => tab.id === tabId)?.notes || '');
  };

  const handleSaveNote = async () => {
    if (editingTab && newNote.trim()) {
      await onAddNote(editingTab, newNote.trim());
      setEditingTab(null);
      setNewNote('');
    }
  };

  const handleCancelEdit = () => {
    setEditingTab(null);
    setNewNote('');
  };

  // Get active tab for drag overlay
  const activeTab = activeId ? tabs.find(tab => tab.id === activeId) : null;

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <div className="mind-map-container p-4">
        <div className="space-y-4">
          {categories.map(category => {
            const categoryData = tabsByCategory[category.id];
            const isCollapsed = collapsedCategories.has(category.id);
            const hasTabs = categoryData?.tabs?.length > 0;

            return (
              <div key={category.id} className="mind-map-node">
                <CategoryNode
                  category={categoryData}
                  isCollapsed={isCollapsed}
                  onToggle={() => toggleCategory(category.id)}
                  hasTabs={hasTabs}
                />
                
                {!isCollapsed && hasTabs && (
                  <div className="ml-6 mt-2 space-y-2">
                    <SortableContext
                      items={categoryData.tabs.map(tab => tab.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {categoryData.tabs.map(tab => (
                        <TabNode
                          key={tab.id}
                          tab={tab}
                          onTabClick={onTabClick}
                          onTabClose={onTabClose}
                          onEditNote={() => handleEditNote(tab.id)}
                          isEditing={editingTab === tab.id}
                          newNote={newNote}
                          onNoteChange={setNewNote}
                          onSaveNote={handleSaveNote}
                          onCancelEdit={handleCancelEdit}
                        />
                      ))}
                    </SortableContext>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Note Editing Modal */}
        {editingTab && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96 max-w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">Add Note</h3>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Enter your note here..."
                className="w-full h-24 p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
              <div className="flex justify-end space-x-3 mt-4">
                <button
                  onClick={handleCancelEdit}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveNote}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <DragOverlay>
        {activeTab ? (
          <div className="opacity-50 transform rotate-2 scale-105">
            <TabNode
              tab={activeTab}
              onTabClick={() => {}}
              onTabClose={() => {}}
              onEditNote={() => {}}
              isDragging={true}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default MindMapView;

