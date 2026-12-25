import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    edge: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads the grid g.
    int rows, cols;
    std::cin >> rows >> cols;
    std::vector<std::vector<int>> g(rows, std::vector<int>(cols));
    for (auto &row : g) for (int &x : row) std::cin >> x;

    int flowers = 0;
    // your code here
    std::cout << flowers << "\n";
}
`,
      idiom: 'Give a long question a name: `bool wall = r == 0 || r == rows - 1 || …;` reads better in the `if`.',
    },
    snake: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads rows and cols.
    int rows, cols;
    std::cin >> rows >> cols;

    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int house = 0;    // your code here
            std::cout << house << " ";
        }
        std::cout << "\n";
    }
}
`,
      idiom: 'Two values, one choice: `int step = r % 2 == 1 ? cols - c : c + 1;`.',
    },
    around: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads your seat, row and col, and the grid room.
    int row, col;
    std::cin >> row >> col;
    int rows, cols;
    std::cin >> rows >> cols;
    std::vector<std::vector<int>> room(rows, std::vector<int>(cols));
    for (auto &row : room) for (int &x : row) std::cin >> x;

    int taken = 0;
    // your code here
    std::cout << taken << "\n";
}
`,
      idiom: '`room[-1]` is not checked in C++, `room.at(-1)` stops the program. The question before it is better than both.',
    },
    photo: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads the grid g.
    int rows, cols;
    std::cin >> rows >> cols;
    std::vector<std::vector<int>> g(rows, std::vector<int>(cols));
    for (auto &row : g) for (int &x : row) std::cin >> x;

    // your code here
}
`,
      idiom: 'To keep the turned photo, fill a second grid: `turned[c][rows - 1 - r] = g[r][c]`.',
    },
  },
}
export default pack
