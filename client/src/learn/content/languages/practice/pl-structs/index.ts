import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-structs',
  problems: [
    {
      id: 'fits',
      kind: 'like',
      title: 'Does the parcel fit?',
      task: 'The program reads a parcel and a box, each with a width and a height. Finish `fits`: does the parcel go into the box, straight **or turned** by a quarter? Exactly the same size fits too.',
      tests: [
        { input: '3 5 6 4\n', output: 'yes\n' },
        { input: '1 10 4 4\n', output: 'no\n' },
        { input: '4 2 5 3\n', output: 'yes\n' },
        { input: '5 4 5 4\n', output: 'yes\n' },
        { input: '5 4 4 5\n', output: 'yes\n' },
        { input: '6 2 5 5\n', output: 'no\n' },
        { input: '2 6 5 5\n', output: 'no\n' },
        { input: '4 7 3 9\n', output: 'no\n' },
      ],
      hints: [
        'Straight: the width goes into the width, **and** the height into the height.',
        'Turned: the parcel’s width meets the box’s height, and the other way round.',
        'One of the two ways is enough. So it is one question, or the other.',
      ],
      after: {
        idea: 'Give each way a name, straight and turned. Then the answer reads like a sentence.',
        use: 'Games put many small pictures on one large sheet. The tool TexturePacker can turn them so that more will fit.',
      },
      slips: [
        { id: 'straight-only', out: ['no\n', 'no\n', 'yes\n', 'yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'A parcel of 3 by 5 goes into a box of 6 by 4 when you turn it.' },
        { id: 'area', out: ['yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n', 'no\n'], say: 'You compared areas. A long thin stick has a small area, and still it does not go into the box.' },
        { id: 'smaller', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'You ask for some room to spare. A parcel of exactly the same size fits.' },
      ],
    },
    {
      id: 'compass',
      kind: 'like',
      title: 'Which way now?',
      task: 'A robot looks north. It reads letters: `R` turns it right, `L` turns it left, a quarter each time. The four directions are an enum. Finish `turned`, which gives the **next** direction. The program prints the last one.',
      tests: [
        { input: 'RRL\n', output: 'east\n' },
        { input: 'L\n', output: 'west\n' },
        { input: 'RRRR\n', output: 'north\n' },
        { input: 'LLR\n', output: 'west\n' },
        { input: 'R\n', output: 'east\n' },
        { input: 'LL\n', output: 'south\n' },
        { input: 'RRR\n', output: 'west\n' },
      ],
      hints: [
        'To the right it goes north, east, south, west, and then north again.',
        'To the left it is the same circle, the other way round.',
        'One step to the left is the same as three steps to the right. That way you never get below the first one.',
      ],
      after: {
        idea: 'What goes round in a circle is counted with `%`. A step back is the same as nearly a whole turn forward.',
        use: "Java's `DayOfWeek` does this with days: one day after Sunday it is Monday again.",
      },
      slips: [
        { id: 'no-circle', out: ['east\n', 'north\n', 'west\n', 'east\n', 'east\n', 'north\n', 'west\n'], say: 'The robot stops turning at the end of the list. After west comes north again, and left of north is west.' },
        { id: 'other-way', out: ['west\n', 'east\n', 'north\n', 'east\n', 'west\n', 'south\n', 'east\n'], say: 'Left and right are mixed up. Right of north is east.' },
      ],
    },
    {
      id: 'points',
      kind: 'mix',
      stop: 'pl-iteration',
      title: 'The points table',
      task: 'The program has read teams into a list of records: name, points and runs. Print the names, the team with the **most points** first. If two have the same points, the one with more runs comes first.',
      tests: [
        { input: '3\nPune 8 12\nDelhi 10 -5\nGoa 8 30\n', output: 'Delhi\nGoa\nPune\n' },
        { input: '1\nAgra 0 0\n', output: 'Agra\n' },
        { input: '4\nSurat 2 90\nKochi 6 10\nPatna 4 50\nIndore 6 -10\n', output: 'Kochi\nIndore\nPatna\nSurat\n' },
        { input: '2\nPuri 4 -8\nJaipur 4 -3\n', output: 'Jaipur\nPuri\n' },
      ],
      hints: [
        'Sort the whole records, not the points alone. Otherwise nobody knows whose points they are.',
        'The rule for two teams: compare the points. Only if they are equal, compare the runs.',
        'One rule with both questions, and one sort. Sorting a second time mixes up the first order.',
      ],
      after: {
        idea: 'A rule for two records is enough. The sort does the rest, and each record stays whole.',
        use: 'A database sorts by two columns in the same way: the second one counts only where the first is equal.',
      },
      slips: [
        { id: 'points-only', out: ['Delhi\nPune\nGoa\n', 'Agra\n', 'Kochi\nIndore\nPatna\nSurat\n', 'Puri\nJaipur\n'], say: 'Two teams have the same points, and they still stand as they were read. Now their runs should decide.' },
        { id: 'runs-first', out: ['Goa\nPune\nDelhi\n', 'Agra\n', 'Surat\nPatna\nKochi\nIndore\n', 'Jaipur\nPuri\n'], say: 'The team with the most runs is on top. Runs only count when the points are equal.' },
        { id: 'upside-down', out: ['Pune\nGoa\nDelhi\n', 'Agra\n', 'Surat\nPatna\nIndore\nKochi\n', 'Puri\nJaipur\n'], say: 'The last team is on top. Which way round does your rule compare?' },
      ],
    },
    {
      id: 'rooms',
      kind: 'hard',
      title: 'A room for every group',
      task: 'The program has read rooms (number, beds) and the sizes of some groups. Each group takes the free room with the **fewest** beds that is big enough; of two equal rooms, the **first**. Print its number, or `none`.',
      tests: [
        { input: '3\n101 4\n102 2\n103 3\n2 3 2 5\n', output: '102\n103\n101\nnone\n' },
        { input: '2\n1 3\n2 3\n3 3 3\n', output: '1\n2\nnone\n' },
        { input: '1\n7 2\n3 1\n', output: 'none\n7\n' },
        { input: '3\n11 6\n12 5\n13 2\n4 4 4 1\n', output: '12\n11\nnone\n13\n' },
        { input: '3\n1 5\n2 3\n3 8\n3 5 8\n', output: '2\n1\n3\n' },
      ],
      hints: [
        'For each group, walk through all rooms. Which ones are possible at all?',
        'Among those, remember the best one so far: the one with fewer beds wins.',
        'You need to change the room in the list itself. So remember **where** it is, not only what is in it.',
      ],
      after: {
        idea: 'Among all that would do, take the tightest. The large ones stay free for those who need them.',
        use: "Doug Lea's `malloc`, which hands out memory to C programs, looks for the smallest free piece that is big enough.",
      },
      slips: [
        { id: 'first-big', out: ['101\n103\n102\nnone\n', '1\n2\nnone\n', 'none\n7\n', '11\n12\nnone\n13\n', '1\n3\nnone\n'], say: 'You took the first room that is big enough. A smaller one would do, and leave this one for a larger group.' },
        { id: 'still-free', out: ['102\n103\n102\nnone\n', '1\n1\n1\n', 'none\n7\n', '12\n12\n12\n13\n', '2\n1\n3\n'], say: 'A room was given away twice. It has to be taken in the list itself, not in a copy.' },
        { id: 'last-equal', out: ['102\n103\n101\nnone\n', '2\n1\nnone\n', 'none\n7\n', '12\n11\nnone\n13\n', '2\n1\n3\n'], say: 'Two rooms are equally large, and you gave away the second. When does a new room beat the best one so far?' },
        { id: 'biggest', out: ['101\n103\n102\nnone\n', '1\n2\nnone\n', 'none\n7\n', '11\n12\nnone\n13\n', '3\n1\nnone\n'], say: 'You gave away the largest room. Now there is nothing left for the big group.' },
      ],
    },
  ],
}
export default set
