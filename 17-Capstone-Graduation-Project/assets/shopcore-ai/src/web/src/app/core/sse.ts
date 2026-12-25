export interface ServerEvent { name: string; data: any; }

/**
 * Turns pieces of text into events. The network cuts wherever it likes, even in the middle of a word,
 * so the unfinished part waits in "rest" until the next piece arrives.
 */
export function createEventParser(): (piece: string) => ServerEvent[] {
  let rest = '';
  return (piece) => {
    rest += piece;
    const blocks = rest.split('\n\n');
    rest = blocks.pop() ?? '';
    return blocks.map((block) => {
      const event: ServerEvent = { name: 'message', data: null };
      for (const line of block.split('\n')) {
        if (line.startsWith('event: ')) event.name = line.slice(7);
        if (line.startsWith('data: ')) event.data = JSON.parse(line.slice(6));
      }
      return event;
    });
  };
}
