/** Make an inline svg from Astro valid as an svg file, which must be strict XML. */
export function standaloneSvg(svg: string): string {
  // Astro can add its scope attribute with no value, which XML does not allow.
  return svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace(/ data-astro-cid-[\w-]+(?=[\s/>])/g, '');
}
