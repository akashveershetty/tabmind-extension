import { useState, useCallback } from 'react';
import { closestCenter } from '@dnd-kit/core';

export const useDragAndDrop = () => {
  const [activeId, setActiveId] = useState(null);

  const handleDragStart = useCallback((event) => {
    setActiveId(event.active.id);
  }, []);

  const handleDragEnd = useCallback((event) => {
    setActiveId(null);
  }, []);

  const handleDragOver = useCallback((event) => {
    // Handle drag over events if needed
  }, []);

  return {
    activeId,
    handleDragStart,
    handleDragEnd,
    handleDragOver
  };
};

