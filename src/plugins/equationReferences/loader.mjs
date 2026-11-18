import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {unified} from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import {visit} from 'unist-util-visit';

const parser = unified().use(remarkParse).use(remarkMath);

function readChapter(source) {
  const tree = parser.parse(source);
  const equations = new Map();
  visit(tree, 'math', node => {
    const label = /^#([\w-]+)$/.exec(node.meta?.trim());
    if (!label) return;
    const id = label[1];
    if (equations.has(id)) throw new Error('Duplicate equation label: ' + id);
    equations.set(id, node);
  });
  return {tree, equations};
}

export default async function equationReferences(source) {
  const chapter = readChapter(source);
  const requestedId = new URLSearchParams(this.resourceQuery).get('equation');
  if (requestedId !== null) {
    // Feed just this block through the same MDX and KaTeX pipeline as the chapter.
    const equation = chapter.equations.get(requestedId);
    if (!equation) throw new Error('Missing equation: ' + requestedId);
    return source.slice(equation.position.start.offset, equation.position.end.offset);
  }

  const imports = [];
  const edits = [];
  for (const [id, equation] of chapter.equations) {
    const start = equation.position.start.offset;
    edits.push({start, end: start, text: '<EquationAnchor id="' + id + '" />\n\n'});
  }
  if (chapter.equations.size) {
    imports.push("import EquationAnchor from '@theme/MDXComponents/A';");
  }

  const links = [];
  visit(chapter.tree, 'link', node => { links.push(node); });
  const chapters = new Map([[this.resourcePath, chapter]]);
  const previews = new Map();
  for (const link of links) {
    const match = /^([^#?:]*?\.mdx?)?#([\w-]+)$/.exec(link.url);
    if (!match || match[1]?.startsWith('/')) continue;
    const targetPath = match[1] || './' + path.basename(this.resourcePath);
    const filename = path.resolve(path.dirname(this.resourcePath), targetPath);
    if (!chapters.has(filename)) {
      try {
        chapters.set(filename, readChapter(await readFile(filename, 'utf8')));
        this.addDependency(filename);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        this.addMissingDependency(filename);
        chapters.set(filename, null);
      }
    }
    const id = match[2];
    if (!chapters.get(filename)?.equations.has(id)) continue;

    const request = (targetPath.startsWith('.') ? targetPath : './' + targetPath) + '?equation=' + id;
    if (!previews.has(request)) {
      const name = 'EquationPreview' + previews.size;
      previews.set(request, name);
      imports.push('import ' + name + ' from ' + JSON.stringify(request) + ';');
    }
    const start = link.position.start.offset;
    const end = link.position.end.offset;
    edits.push({start, end, text: '<EquationReference formula={' + previews.get(request) + '}>' +
      source.slice(start, end) + '</EquationReference>'});
  }
  if (previews.size) {
    imports.push("import EquationReference from '@site/src/components/EquationReference';");
  }
  if (!edits.length) return source;
  // Work backwards so the parser's offsets remain valid after each insertion.
  for (const {start, end, text} of edits.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, start) + text + source.slice(end);
  }
  return source + '\n\n' + imports.join('\n') + '\n';
}
