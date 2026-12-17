import { useEffect } from 'react';

function setMetaTag(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function useSEO(params: {
  title: string;
  description: string;
  ogImage?: string;
}) {
  useEffect(() => {
    const fullTitle = params.title.includes('Nivaas')
      ? params.title
      : `${params.title} | Nivaas`;
    document.title = fullTitle;

    setMetaTag('name', 'description', params.description);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', params.description);
    setMetaTag('property', 'og:type', 'website');
    if (params.ogImage) {
      setMetaTag('property', 'og:image', params.ogImage);
    }
  }, [params.title, params.description, params.ogImage]);
}
