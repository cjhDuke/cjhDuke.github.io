import { visit } from 'unist-util-visit';

export function remarkMarkHighlight() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!node.value) return;
      if (parent && ['code', 'inlineCode', 'math', 'inlineMath', 'link', 'heading'].includes(parent.type)) {
        return;
      }

      const regex = /==([^=\n]+?)==/g;
      if (!regex.test(node.value)) return;

      regex.lastIndex = 0;
      const children = [];
      let lastIndex = 0;
      let match;

      while ((match = regex.exec(node.value)) !== null) {
        const matchIndex = match.index;
        if (matchIndex > lastIndex) {
          children.push({
            type: 'text',
            value: node.value.slice(lastIndex, matchIndex),
          });
        }
        children.push({
          type: 'element',
          tagName: 'mark',
          data: {
            hName: 'mark',
            hProperties: {
              className: ['custom-mark'],
            },
          },
          children: [
            {
              type: 'text',
              value: match[1],
            },
          ],
        });
        lastIndex = regex.lastIndex;
      }

      if (lastIndex < node.value.length) {
        children.push({
          type: 'text',
          value: node.value.slice(lastIndex),
        });
      }

      parent.children.splice(index, 1, ...children);
    });
  };
}
