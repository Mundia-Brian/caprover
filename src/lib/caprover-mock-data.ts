import { MarketplaceApp } from "@/types";
export const marketplaceApps: MarketplaceApp[] = [
  {
    name: 'WordPress',
    description: 'The world’s most popular content management system.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/wordpress-icon.svg',
    officialUrl: 'https://wordpress.org/',
    tags: ['CMS', 'Blog', 'PHP'],
  },
  {
    name: 'Ghost',
    description: 'A professional publishing platform for bloggers, podcasters, and creators.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/ghost-2.svg',
    officialUrl: 'https://ghost.org/',
    tags: ['CMS', 'Blog', 'Node.js'],
  },
  {
    name: 'PostgreSQL',
    description: 'A powerful, open source object-relational database system.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/postgresql.svg',
    officialUrl: 'https://www.postgresql.org/',
    tags: ['Database', 'SQL'],
  },
  {
    name: 'MongoDB',
    description: 'A general purpose, document-based, distributed database.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/mongodb-icon-1.svg',
    officialUrl: 'https://www.mongodb.com/',
    tags: ['Database', 'NoSQL'],
  },
  {
    name: 'Redis',
    description: 'An in-memory data structure store, used as a database, cache, and message broker.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/redis.svg',
    officialUrl: 'https://redis.io/',
    tags: ['Database', 'Cache', 'Key-Value'],
  },
  {
    name: 'Nginx',
    description: 'A high-performance web server, reverse proxy, and load balancer.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/nginx-1.svg',
    officialUrl: 'https://www.nginx.com/',
    tags: ['Web Server', 'Proxy'],
  },
  {
    name: 'Portainer',
    description: 'A lightweight management UI which allows you to easily manage your Docker environments.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/portainer-icon.svg',
    officialUrl: 'https://www.portainer.io/',
    tags: ['Docker', 'Management', 'UI'],
  },
  {
    name: 'VS Code Server',
    description: 'Run VS Code on any machine anywhere and access it in the browser.',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/visual-studio-code-1.svg',
    officialUrl: 'https://github.com/coder/code-server',
    tags: ['IDE', 'Development', 'Editor'],
  },
];