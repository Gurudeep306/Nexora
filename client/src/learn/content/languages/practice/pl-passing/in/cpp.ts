import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'clock-on': {
      starter: prog`
#include <iostream>

void move_on(int &hour, int &minute, int passed) {
    // your code here
}

int main() {
    // This part reads hour, minute and passed.
    int hour, minute, passed;
    std::cin >> hour >> minute >> passed;

    move_on(hour, minute, passed);
    std::cout << hour << " " << minute << "\n";
}
`,
      idiom: 'Without the two `&` in the first line, the function would work on copies.',
    },
    'back-of-queue': {
      starter: prog`
#include <iostream>
#include <vector>

void next_turn(std::vector<int> &queue) {
    // your code here
}

int main() {
    // This part reads queue.
    std::vector<int> queue;
    for (int x; std::cin >> x; ) queue.push_back(x);

    next_turn(queue);
    for (int x : queue) std::cout << x << " ";
    std::cout << "\n";
}
`,
      idiom: 'The library has it: `std::rotate(queue.begin(), queue.begin() + 1, queue.end())`.',
    },
    pour: {
      starter: prog`
#include <iostream>

void pour(int &from, int &to, int room) {
    // your code here
}

int main() {
    // This part reads first, second and room.
    int first, second, room;
    std::cin >> first >> second >> room;

    pour(first, second, room);
    std::cout << first << " " << second << "\n";
}
`,
      idiom: '`int amount = std::min(from, room - to);` finds the smaller one in a single line.',
    },
    'in-place': {
      starter: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int in_place(std::vector<int> &row) {
    // this sorts the caller's own row
    std::sort(row.begin(), row.end());
    return 0; // your code here
}

int main() {
    // This part reads row.
    std::vector<int> row;
    for (int x; std::cin >> x; ) row.push_back(x);

    std::cout << in_place(row) << "\n";
    for (int height : row) std::cout << height << " ";
    std::cout << "\n";
}
`,
      idiom: 'Without the `&`, C++ hands over a copy by itself. Then you may sort `row` as you like.',
    },
  },
}
export default pack
