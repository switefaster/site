import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import { GlobExcludeDefault } from '@docusaurus/utils';
import type * as Preset from '@docusaurus/preset-classic';

import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeWickContractions from './src/rehype/wickContractions';

const qftKatexOptions = {
  throwOnError: false,
  strict: false,
  trust: true,
  macros: {
    '\\bra': '\\left\\langle #1\\right|',
    '\\ket': '\\left|#1\\right\\rangle',
    '\\braket': '\\left\\langle #1\\middle|#2\\right\\rangle',
    '\\comm': '\\left[#1,#2\\right]',
    '\\crea': '#1^\\dagger_\\mathbf{#2}',
    '\\annhil': '#1_\\mathbf{#2}',
    '\\nomo': '\\mathopen{:}#1\\mathclose{:}',
  },
};

const config: Config = {
  title: 'Naked Singularity',
  tagline: 'Can you hear the music?',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://switefaster.github.io',
  baseUrl: '/',

  organizationName: 'switefaster',
  projectName: 'switefaster.github.io',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['en', 'zh-Hans'],
  },

  markdown: {
    mermaid: true,
  },

  themes: ['@docusaurus/theme-mermaid'],

  plugins: [
    './src/plugins/wickContractions/index.ts',
    './src/plugins/equationReferences/index.ts',
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          exclude: process.env.NODE_ENV === 'production'
            ? [...GlobExcludeDefault, 'wgpu-tutor/**']
            : GlobExcludeDefault,
          remarkPlugins: [remarkMath],
          rehypePlugins: [
            rehypeWickContractions,
            [rehypeKatex, qftKatexOptions],
          ],
        },
        blog: {
          showReadingTime: true,
          blogSidebarCount: 0,
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  stylesheets: [
    {
      href: 'https://cdn.jsdelivr.net/npm/katex@0.13.24/dist/katex.min.css',
      type: 'text/css',
      integrity:
        'sha384-odtC+0UGzzFL/6PNoE8rX/SPcQDXBJ+uRepguP4QkPCm2LBxH3FA3y+fKSiJ+AmM',
      crossorigin: 'anonymous',
    },
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Naked Singularity',
      logo: {
        alt: 'Naked Singularity',
        src: 'img/blackhole-128.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'lectureSidebar',
          position: 'left',
          label: 'Lectures',
        },
        { to: '/blog', label: 'Blog', position: 'left' },
        { to: '/friends', label: 'Friends', position: 'right' },
        {
          href: 'https://github.com/switefaster/',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Quick Access',
          items: [
            {
              label: 'Source Code',
              href: 'https://github.com/switefaster/site',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Naked Singularity`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
