import { visit } from 'unist-util-visit';
import fs from 'node:fs';
import path from 'node:path';

export function rehypePostHtmlImages() {
  return (tree, file) => {
    const vfile = file;
    // Get markdown file directory name if vfile.path exists
    let postDirName = '';
    if (vfile && vfile.path) {
      const relativePath = path.relative(process.cwd(), vfile.path);
      // e.g. src/content/posts/数学公式速记/index.md -> 数学公式速记
      const parts = relativePath.split(path.sep);
      // check if it is under src/content/posts
      const postsIndex = parts.indexOf('posts');
      if (postsIndex !== -1 && parts.length > postsIndex + 2) {
        postDirName = parts[postsIndex + 1];
      }
    }

    visit(tree, 'element', (node) => {
      if (node.tagName === 'img' && node.properties && typeof node.properties.src === 'string') {
        const src = node.properties.src;
        // Check if relative path and not absolute or external or data uri or already handled
        if (
          !src.startsWith('/') &&
          !src.startsWith('http://') &&
          !src.startsWith('https://') &&
          !src.startsWith('data:') &&
          !src.startsWith('/_astro/')
        ) {
          const decodedSrc = decodeURIComponent(src);
          const cleanSrc = decodedSrc.startsWith('./') ? decodedSrc.slice(2) : decodedSrc;

          const publicPostAssets = path.join(process.cwd(), 'public', 'post-assets');
          
          const target1 = path.join(publicPostAssets, cleanSrc);
          let matched = false;
          let finalPath = '';

          if (fs.existsSync(target1)) {
            matched = true;
            finalPath = `/post-assets/${encodeURI(cleanSrc)}`;
          } else if (postDirName) {
            const publicDirs = fs.existsSync(publicPostAssets) ? fs.readdirSync(publicPostAssets) : [];
            const matchedDir = publicDirs.find(d => d.toLowerCase() === postDirName.toLowerCase());
            if (matchedDir) {
              const target2 = path.join(publicPostAssets, matchedDir, cleanSrc);
              if (fs.existsSync(target2)) {
                matched = true;
                finalPath = `/post-assets/${encodeURI(matchedDir + '/' + cleanSrc)}`;
              }
            }
          }

          if (matched) {
            node.properties.src = finalPath;
          }
          // If not found in public/post-assets, DO NOT modify node.properties.src!
        }
      }
    });
  };
}
