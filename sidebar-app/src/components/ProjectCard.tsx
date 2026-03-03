import React from 'react';
import { motion } from 'framer-motion';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
  isSelected?: boolean;
  showCheckbox?: boolean;
  onToggleSelect?: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onClick,
  isSelected = false,
  showCheckbox = false,
  onToggleSelect,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    if (showCheckbox) {
      e.stopPropagation();
      onToggleSelect?.();
    } else {
      onClick();
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02, backgroundColor: '#f9fafb' }}
      className={`relative bg-white rounded-2xl p-4 shadow-sm border cursor-pointer transition-all ${
        isSelected ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border-gray-200'
      }`}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        {showCheckbox && (
          <div className="flex items-center pt-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                onToggleSelect?.();
              }}
              className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary"
            />
          </div>
        )}

        <div className="text-3xl">{project.emoji}</div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 truncate">{project.title}</h3>
            {project.aiUpdated && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-2 py-0.5 bg-primary text-white text-xs rounded-full whitespace-nowrap"
              >
                ✨ AI
              </motion.span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
            <span>{project.tabs.length} tabs</span>
            <span>•</span>
            <span>{formatDate(project.lastUpdated)}</span>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2 mb-2">{project.summary}</p>

          {!showCheckbox && (
            <div className="flex items-center text-xs text-primary font-medium">
              View Details →
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;



