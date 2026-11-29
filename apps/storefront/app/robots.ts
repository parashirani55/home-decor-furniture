import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://homedecorfurniture.in';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/checkout', '/account', '/order-success'],
      },
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'ClaudeBot',
          'anthropic-ai',
          'PerplexityBot',
          'Applebot-Extended',
          'Google-Extended',
          'Amazonbot',
          'Bytespider',
          'CCBot',
        ],
        allow: [
          '/',
          '/products',
          '/categories',
          '/about',
          '/contact',
          '/gallery',
          '/custom-quote',
          '/faq',
          '/llms.txt',
          '/llm.txt',
        ],
        disallow: ['/admin', '/api/', '/checkout', '/account'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
