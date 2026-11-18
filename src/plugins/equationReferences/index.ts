import type {Plugin} from '@docusaurus/types';
import path from 'node:path';

export default function equationReferences(): Plugin {
  return {
    name: 'equation-references',
    configureWebpack() {
      return {
        module: {
          rules: [{
            test: /\.mdx?$/,
            include: /[/\\]docs[/\\]/,
            enforce: 'pre',
            use: [path.join(__dirname, 'loader.mjs')],
          }],
        },
      };
    },
  };
}
