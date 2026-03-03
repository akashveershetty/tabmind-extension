// AI-powered project generation from browser tabs
import { Tab, Project } from '../types';
import { generateProjectSummary, generateKeyTakeaways, generateNextSteps } from './aiService';
import { groupTabsByCategory, groupBySubcategory, generateProjectTitle, getCategoryEmoji, getCategoryDescription } from './smartCategorization';

/**
 * Generate projects from browser tabs using smart categorization
 */
export async function generateProjectsFromTabs(
  tabs: Tab[],
  onProgress?: (message: string, percent: number) => void
): Promise<Project[]> {
  if (tabs.length === 0) {
    return [];
  }

  onProgress?.('Categorizing tabs by intent...', 10);
  
  // Step 1: Group tabs by high-level category (Shopping, Learning, Work, etc.)
  const categoryGroups = groupTabsByCategory(tabs);
  
  const projects: Project[] = [];
  const categories = Array.from(categoryGroups.entries());
  
  onProgress?.('Creating smart projects...', 30);
  
  let processed = 0;
  const totalCategories = categories.length;
  
  for (const [category, categoryTabs] of categories) {
    // Step 2: Within each category, group by subcategory (domain similarity)
    const subgroups = groupBySubcategory(categoryTabs);
    
    // If category has multiple subgroups, create separate projects
    // Otherwise, create one project for the whole category
    const groupsToProcess = subgroups.length > 1 ? subgroups : [categoryTabs];
    
    for (let i = 0; i < groupsToProcess.length; i++) {
      const tabGroup = groupsToProcess[i];
      const title = generateProjectTitle(tabGroup, category);
      const emoji = getCategoryEmoji(category);
      
      const progress = 30 + ((processed + 1) / totalCategories) * 60;
      onProgress?.(`Analyzing "${title}"...`, progress);
      
      // Step 3: Generate AI content (summaries, takeaways, next steps)
      const [summary, keyTakeaways, nextSteps] = await Promise.all([
        generateProjectSummary(title, tabGroup),
        generateKeyTakeaways(title, tabGroup),
        generateNextSteps(title),
      ]);
      
      const project: Project = {
        id: `${Date.now()}-${i}`,
        title,
        emoji,
        category,
        tabs: tabGroup,
        summary,
        keyTakeaways,
        nextSteps,
        lastUpdated: new Date(),
        aiUpdated: true,
      };
      
      projects.push(project);
    }
    
    processed++;
  }
  
  onProgress?.('Projects created! 🎉', 100);
  
  return projects;
}

/**
 * Get a suggested action based on category
 */
export function getCategoryAction(category: string): string {
  const actions: Record<string, string> = {
    Shopping: 'Compare prices and make purchase decisions',
    Learning: 'Complete courses and practice new skills',
    Work: 'Review documentation and implement features',
    Research: 'Synthesize findings and document insights',
    Entertainment: 'Enjoy content and take breaks',
    Finance: 'Review accounts and manage budget',
    Travel: 'Finalize bookings and create itinerary',
    Health: 'Follow health recommendations',
    Productivity: 'Organize and optimize workflows',
  };
  
  return actions[category] || 'Review and organize content';
}
