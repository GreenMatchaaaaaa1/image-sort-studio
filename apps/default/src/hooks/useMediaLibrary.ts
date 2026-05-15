import { useState, useCallback } from 'react';
import axios from 'axios';
import { CATEGORIES } from '../config/categories';
import type { Category, MediaItem } from '../types';

export function useMediaLibrary() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        CATEGORIES.map(async (cat) => {
          const res = await axios.get(`/api/taskade/projects/${cat.projectId}/nodes`);
          const nodes = res.data?.payload?.nodes ?? [];
          return nodes
            .filter((n: any) => n.fieldValues?.[cat.imgField])
            .map((n: any): MediaItem => ({
              id: n.id,
              title: n.fieldValues?.['/text'] || 'Untitled',
              imageUrl: n.fieldValues?.[cat.imgField] || '',
              description: n.fieldValues?.[cat.descField] || '',
              tags: n.fieldValues?.[cat.tagsField] || '',
              category: cat.id as Category,
              uploadedAt: n.fieldValues?.['/attributes/@updat1'] || n.fieldValues?.['/attributes/@updat2'] || '',
            }));
        })
      );
      setItems(results.flat());
    } catch (e: any) {
      setError('Failed to load media library.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByCategory = useCallback(async (categoryId: Category) => {
    const cat = CATEGORIES.find((c) => c.id === categoryId);
    if (!cat) return;
    try {
      const res = await axios.get(`/api/taskade/projects/${cat.projectId}/nodes`);
      const nodes = res.data?.payload?.nodes ?? [];
      const filtered = nodes
        .filter((n: any) => n.fieldValues?.[cat.imgField])
        .map((n: any): MediaItem => ({
          id: n.id,
          title: n.fieldValues?.['/text'] || 'Untitled',
          imageUrl: n.fieldValues?.[cat.imgField] || '',
          description: n.fieldValues?.[cat.descField] || '',
          tags: n.fieldValues?.[cat.tagsField] || '',
          category: cat.id as Category,
          uploadedAt: '',
        }));
      setItems((prev) => {
        const without = prev.filter((item) => item.category !== categoryId);
        return [...without, ...filtered];
      });
    } catch (e) {
      // silent fail for individual category
    }
  }, []);

  return { items, loading, error, fetchAll, fetchByCategory };
}
