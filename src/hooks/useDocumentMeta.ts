import { useEffect } from 'react';

interface MetaOptions {
  title: string;
  description?: string;
  ogImage?: string;
}

export function useDocumentMeta({ title, description, ogImage }: MetaOptions) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attr: string, value?: string) => {
      if (!value) return;
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute(attr, value);
      }
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:image"]', 'content', ogImage);
  }, [title, description, ogImage]);
}
