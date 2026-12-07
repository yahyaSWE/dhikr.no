import { serveCatalog } from './catalog.mjs';

export default function handleCatalog(request, response) {
  const url = new URL(request.url, 'http://localhost');
  const path = url.pathname === '/_catalog'
    ? `/api/${url.searchParams.get('__catalog_path') ?? ''}`
    : url.pathname;
  return serveCatalog(request, response, path, url.searchParams);
}
