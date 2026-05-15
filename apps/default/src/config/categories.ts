import type { CategoryConfig } from '../types';

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'landscape',
    label: 'Landscape',
    emoji: '🏞️',
    description: 'Scenic vistas, mountains, valleys, horizons',
    color: '#4ade80',
    gradient: 'from-green-500/20 to-emerald-600/10',
    projectId: 'PkQb1YZwxCdHDEnA',
    imgField: '/attributes/@imgurl1',
    descField: '/attributes/@aidesc1',
    tagsField: '/attributes/@aitags1',
  },
  {
    id: 'portraits',
    label: 'Portraits',
    emoji: '👤',
    description: 'People, faces, human subjects',
    color: '#60a5fa',
    gradient: 'from-blue-500/20 to-cyan-600/10',
    projectId: 'prsZr89qB24x1HEV',
    imgField: '/attributes/@imgurl2',
    descField: '/attributes/@aidesc2',
    tagsField: '/attributes/@aitags2',
  },
  {
    id: 'architecture',
    label: 'Architecture',
    emoji: '🏛️',
    description: 'Buildings, cityscapes, interiors, bridges',
    color: '#fb923c',
    gradient: 'from-orange-500/20 to-amber-600/10',
    projectId: 'NMmJ6F7uCmrefQHP',
    imgField: '/attributes/@imgurl3',
    descField: '/attributes/@aidesc3',
    tagsField: '/attributes/@aitags3',
  },
  {
    id: 'abstract',
    label: 'Abstract & Art',
    emoji: '🎨',
    description: 'Artworks, paintings, digital art, patterns',
    color: '#c084fc',
    gradient: 'from-purple-500/20 to-violet-600/10',
    projectId: 'h9Vfe78TbeF5Jx51',
    imgField: '/attributes/@imgurl4',
    descField: '/attributes/@aidesc4',
    tagsField: '/attributes/@aitags4',
  },
  {
    id: 'nature',
    label: 'Nature & Wildlife',
    emoji: '🌿',
    description: 'Animals, plants, forests, oceans, birds',
    color: '#2dd4bf',
    gradient: 'from-teal-500/20 to-cyan-600/10',
    projectId: 'n1e8EyXNaZRyxaHe',
    imgField: '/attributes/@imgurl5',
    descField: '/attributes/@aidesc5',
    tagsField: '/attributes/@aitags5',
  },
  {
    id: 'other',
    label: 'Other',
    emoji: '📁',
    description: 'Miscellaneous images and uncategorized content',
    color: '#94a3b8',
    gradient: 'from-slate-500/20 to-gray-600/10',
    projectId: 'wayXz7Bu2PQuwR18',
    imgField: '/attributes/@imgurl6',
    descField: '/attributes/@aidesc6',
    tagsField: '/attributes/@aitags6',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<string, CategoryConfig>;

export const WEBHOOK_URL = '/api/taskade/webhooks/01KK91WFXTMR0HDPKAHQ07GXVJ/run';
export const AGENT_ID = '01KK91W4WK5NQQ78BB09NT97JP';
