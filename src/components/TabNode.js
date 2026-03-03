import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ExternalLink, X, Edit3, MessageSquare, Clock, Star } from 'lucide-react';

const TabNode = ({
  tab,
  onTabClick,
  onTabClose,
  onEditNote,
  isEditing,
  newNote,
  onNoteChange,
  onSaveNote,
  onCancelEdit,
  isDragging = false
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging
  } = useSortable({ id: tab.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleClick = (e) => {
    e.preventDefault();
    onTabClick(tab.id);
  };

  const handleClose = (e) => {
    e.stopPropagation();
    onTabClose(tab.id);
  };

  const handleEditNote = (e) => {
    e.stopPropagation();
    onEditNote();
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high':
        return 'urgent';
      case 'medium':
        return 'high-priority';
      case 'low':
        return 'medium-priority';
      default:
        return '';
    }
  };

  const getTagClass = (tag) => {
    return `tag ${tag}`;
  };

  const formatLastAccessed = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`tab-card ${getPriorityClass(tab.priority)} ${
        isSortableDragging ? 'dragging' : ''
      } ${isDragging ? 'opacity-50' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start space-x-3">
        {/* Favicon */}
        <div className="flex-shrink-0">
          <img
            src={tab.favicon}
            alt=""
            className="w-4 h-4 rounded"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23666"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>';
            }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {tab.title}
              </h3>
              <p className="text-xs text-gray-500 truncate mt-1">
                {tab.domain}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-1 ml-2">
              {isHovered && (
                <>
                  <button
                    onClick={handleClick}
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Open tab"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    onClick={handleEditNote}
                    className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                    title="Add note"
                  >
                    <MessageSquare className="w-3 h-3" />
                  </button>
                  <button
                    onClick={handleClose}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Close tab"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Tags */}
          {tab.tags && tab.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tab.tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className={getTagClass(tag)}
                >
                  {tag.replace('-', ' ')}
                </span>
              ))}
              {tab.tags.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{tab.tags.length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Notes */}
          {tab.notes && (
            <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
              {tab.notes}
            </div>
          )}

          {/* Metadata */}
          <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{formatLastAccessed(tab.lastAccessed)}</span>
            </div>
            
            {tab.priority === 'high' && (
              <div className="flex items-center space-x-1 text-red-600">
                <Star className="w-3 h-3" />
                <span>High Priority</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabNode;

