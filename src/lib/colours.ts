// Highlighted (yellow) and red words in a post (owner, 12 Dec 69). Markdown has neither,
// so the .md holds the plain HTML for them, which Obsidian shows too:
//   <mark>words</mark>   <span style="color:red">words</span>
// Those two and nothing else: any other HTML in a post is still not let through.
export type Colour = "highlight" | "red";

export const colourTags: Record<Colour, [open: string, close: string]> = {
  highlight: ["<mark>", "</mark>"],
  red: ['<span style="color:red">', "</span>"],
};

const OPEN: [Colour, RegExp][] = [
  ["highlight", /^<mark>$/i],
  ["red", /^<span\s+style=(["'])\s*color:\s*red;?\s*\1\s*>$/i],
];
const CLOSE: Record<Colour, RegExp> = { highlight: /^<\/mark>$/i, red: /^<\/span>$/i };

// The tags as they stand in a .md, to take them out (words.ts counts what's read)
export const COLOUR_TAGS = /<\/?mark>|<span\s+style=(["'])\s*color:\s*red;?\s*\1\s*>|<\/span>/gi;

type MdNode = { type: string; value?: string };

// Markdown gives each tag as a piece of its own among the words. Every pair becomes one
// node holding what's between them; a tag without its other half stays as it is.
export function pairColours<T extends MdNode>(nodes: T[], wrap: (colour: Colour, children: T[]) => T): T[] {
  const out: T[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const tag = nodes[i].type === "html" ? (nodes[i].value ?? "") : "";
    const colour = OPEN.find(([, open]) => open.test(tag))?.[0];
    const end = colour ? closing(nodes, i, colour) : -1;
    if (colour && end > 0) {
      out.push(wrap(colour, pairColours(nodes.slice(i + 1, end), wrap)));
      i = end;
    } else out.push(nodes[i]);
  }
  return out;
}

// Where the tag opened at `from` closes, past any of its kind opened in between; -1 = nowhere
function closing(nodes: MdNode[], from: number, colour: Colour): number {
  const open = OPEN.find(([c]) => c === colour)![1];
  let depth = 0;
  for (let i = from; i < nodes.length; i++) {
    if (nodes[i].type !== "html") continue;
    if (open.test(nodes[i].value ?? "")) depth += 1;
    else if (CLOSE[colour].test(nodes[i].value ?? "") && --depth === 0) return i;
  }
  return -1;
}
