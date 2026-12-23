// domutils 3 has known high severity holes (GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w,
// GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp), fixed only in 4.1.
// domutils 4 also dropped these helpers, which cheerio-select 2 and css-select 5 still
// read from it, so the fixed version is used here with the helpers put back.
// Delete this folder and its override in package.json once cheerio takes domutils 4.1.
export * from 'domutils-patched';
export { isTag, isCDATA, isText, isComment, isDocument, hasChildren } from 'domhandler';

export function findOneChild(test, nodes) {
  return nodes.find(test);
}
