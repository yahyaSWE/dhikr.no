import categories from './data/categories.json' with { type: 'json' };
import records from './data/article-details.json' with { type: 'json' };

const categoryRecords = categories.map(({ subcategories, ...category }) => category);
const categoriesBySlug = new Map(categoryRecords.map(category => [category.slug, category]));
const categoriesById = new Map(categoryRecords.map(category => [category.id, category]));
const subcategories = categories.flatMap(category => category.subcategories);
const subcategoriesById = new Map(subcategories.map(category => [category.id, category]));
const details = records.filter(record => record.published).map(record => ({
  ...record,
  category: categoriesById.get(record.categoryId) ?? null,
  subcategory: subcategoriesById.get(record.subcategoryId) ?? null,
}));
const articlesBySlug = new Map(details.map(article => [article.slug, article]));
const articles = details.map(({
  id, title, titleSwedish, titleNorwegian, slug, excerpt, excerptSwedish, excerptNorwegian,
  imageUrl, contentType, categoryId, subcategoryId, published, readTimeMinutes,
  createdAt, audioUrl, audioUrls, category, subcategory,
}) => ({
  id, title, titleSwedish, titleNorwegian, slug, excerpt, excerptSwedish, excerptNorwegian,
  imageUrl, contentType, categoryId, subcategoryId, published, readTimeMinutes,
  createdAt, audioUrl, audioUrls, category, subcategory,
}));
const featured = articles.filter(article => articlesBySlug.get(article.slug).featured);

export function reply(request, response, status, body, type = 'application/json; charset=utf-8') {
  response.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-cache',
  });
  response.end(request.method === 'HEAD' ? undefined : body);
}

export function json(request, response, value, status = 200) {
  reply(request, response, status, JSON.stringify(value));
}

export function serveCatalog(request, response, path, query) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return json(request, response, { message: 'Method not allowed' }, 405);
  }

  const categoryId = query.get('categoryId');
  let value;
  switch (path) {
    case '/api/articles': {
      const search = query.get('search')?.toLowerCase() ?? '';
      const limit = Number(query.get('limit'));
      value = articles.filter(article =>
        (!categoryId || String(article.categoryId) === categoryId) &&
        (!search || [article.title, article.excerpt].some(text => text?.toLowerCase().includes(search))),
      );
      if (Number.isSafeInteger(limit) && limit > 0) value = value.slice(0, limit);
      break;
    }
    case '/api/categories-with-subcategories':
      value = categories;
      break;
    case '/api/categories':
      value = categoryRecords;
      break;
    case '/api/subcategories':
      value = categoryId
        ? subcategories.filter(category => String(category.categoryId) === categoryId)
        : subcategories;
      break;
    case '/api/articles/featured':
      value = featured;
      break;
    default: {
      const [, , collection, slug, ...extra] = path.split('/');
      if (extra.length === 0 && collection === 'articles') value = articlesBySlug.get(slug);
      if (extra.length === 0 && collection === 'categories') value = categoriesBySlug.get(slug);
    }
  }
  return value === undefined
    ? json(request, response, { message: 'Not found' }, 404)
    : json(request, response, value);
}
