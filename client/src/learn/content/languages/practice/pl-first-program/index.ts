import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-first-program',
  problems: [
    {
      id: 'rangoli',
      kind: 'like',
      title: 'A small rangoli',
      task: 'Print this rangoli, exactly as it stands below. The **spaces** at the left count too.',
      exact: true,
      tests: [
        { input: '', output: '  *\n ***\n*****\n ***\n  *\n' },
      ],
      hints: [
        'Five lines, so five prints.',
        'Count the spaces in front of the first star: two in the first line, one in the second.',
        'A space goes inside the quotes, like any other character.',
      ],
      slips: [
        { id: 'flat', out: ['*\n***\n*****\n***\n*\n'], say: 'The stars are right, but they all start at the left. Put the spaces inside the quotes, in front of them.' },
        { id: 'half', out: ['  *\n ***\n*****\n'], say: 'The upper half is there. The rangoli gets narrow again below its widest line.' },
      ],
    },
    {
      id: 'one-line',
      kind: 'like',
      title: 'Three prints, one line',
      task: 'The program prints a route on three lines. Keep all three prints, but bring the route onto **one** line.',
      tests: [
        { input: '', output: 'Pune -> Mumbai -> Goa\n' },
      ],
      hints: [
        'Something ends the line after Pune. Find it first.',
        'Your lesson showed a print that stays on the line.',
        'Only the last of the three prints should end the line.',
      ],
      slips: [
        { id: 'one', out: ['Pune -> Mumbai\n -> Goa\n'], say: 'Pune and Mumbai share a line now. The second print still ends its line.' },
        { id: 'glued', out: ['Pune->Mumbai->Goa\n'], say: 'One line, but the spaces around the arrows are gone. They stand inside the quotes.' },
      ],
    },
    {
      id: 'clean-up',
      kind: 'mix',
      title: 'Clean up the timetable',
      task: 'The stops come out in the wrong order, with a test line between them. Print stops 1, 2 and 3 in order. Keep the test line in the file, but switch it off.',
      tests: [
        { input: '', output: '1. Mumbai\n2. Nashik\n3. Nagpur\n' },
      ],
      hints: [
        'Two jobs: change the order of the lines, and switch one line off.',
        'A program runs from top to bottom. Which line has to come first?',
        'One small mark in front of a line turns it into a comment.',
      ],
      slips: [
        { id: 'test', out: ['test 123\n1. Mumbai\n2. Nashik\n3. Nagpur\n'], say: 'The stops are in order. The test line is still printed: turn it into a comment.' },
        { id: 'order', out: ['3. Nagpur\n1. Mumbai\n2. Nashik\n'], say: 'The test line is quiet now. The stops still come in the old order: lines run from top to bottom.' },
      ],
    },
    {
      id: 'program',
      kind: 'hard',
      title: 'A program that prints a program',
      task: 'Print these three lines of Python, exactly. In front of the second line stands one **tab**, and all quotes have to appear.',
      exact: true,
      tests: [
        { input: '', output: 'if rain:\n\tprint("Take an umbrella")\nprint("Go")\n' },
      ],
      hints: [
        'The text you print is Python. The program you write is not running it, only printing it.',
        'Quotes would end your text. The lesson showed how to put one inside.',
        'A tab is one character, written with a backslash and a letter.',
      ],
      slips: [
        { id: 'bare', out: ['if rain:\n\tprint(Take an umbrella)\nprint(Go)\n'], say: 'The words are there, but the quotes around them are missing. Each needs a backslash in front.' },
        { id: 'spaces', out: ['if rain:\n    print("Take an umbrella")\nprint("Go")\n'], say: 'Those are four spaces. A tab looks alike, but it is one character: `\\t`.' },
      ],
    },
  ],
}
export default set
