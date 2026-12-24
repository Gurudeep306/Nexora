import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads the grid g.
    int rows, cols;
    std::cin >> rows >> cols;
    std::vector<std::vector<int>> g(rows, std::vector<int>(cols));
    for (auto &row : g) for (int &x : row) std::cin >> x;

    int flowers = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (r == 0 || r == rows - 1 || c == 0 || c == cols - 1) {
                flowers += g[r][c];
            }
        }
    }
    std::cout << flowers << "\n";
}
`,
  snake: prog`
#include <iostream>

int main() {
    // This part reads rows and cols.
    int rows, cols;
    std::cin >> rows >> cols;

    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int house = r * cols + c + 1;
            if (r % 2 == 1) {
                house = r * cols + (cols - c);
            }
            std::cout << house << " ";
        }
        std::cout << "\n";
    }
}
`,
  around: prog`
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
    for (int r = row - 1; r <= row + 1; r++) {
        for (int c = col - 1; c <= col + 1; c++) {
            bool inside = r >= 0 && r < rows && c >= 0 && c < cols;
            bool own = r == row && c == col;
            if (inside && !own) {
                taken += room[r][c];
            }
        }
    }
    std::cout << taken << "\n";
}
`,
  photo: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads the grid g.
    int rows, cols;
    std::cin >> rows >> cols;
    std::vector<std::vector<int>> g(rows, std::vector<int>(cols));
    for (auto &row : g) for (int &x : row) std::cin >> x;

    for (int c = 0; c < cols; c++) {
        for (int r = rows - 1; r >= 0; r--) {
            std::cout << g[r][c] << " ";
        }
        std::cout << "\n";
    }
}
`,
}
export default solutions
