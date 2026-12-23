import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in C++. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
#include <iostream>

int main() {
    int rows, cols;
    std::cin >> rows >> cols;
    for (int r = 1; r <= cols; r++) {
        for (int c = 1; c <= rows; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
    each: prog`
#include <iostream>

int main() {
    int rows, cols;
    std::cin >> rows >> cols;
    for (int r = 1; r <= rows; r++) {
        for (int c = 1; c <= cols; c++) {
            std::cout << "*";
            std::cout << "\n";
        }
    }
}
`,
    short: prog`
#include <iostream>

int main() {
    int rows, cols;
    std::cin >> rows >> cols;
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  },
  down: {
    less: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
    square: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  },
  pyramid: {
    even: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= 2 * r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
    slope: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= 2 * r - 1; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
    narrow: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  },
  table: {
    plus: prog`
#include <iomanip>
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            std::cout << std::setw(4) << r + c;
        }
        std::cout << "\n";
    }
}
`,
    width: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            std::cout << r * c << " ";
        }
        std::cout << "\n";
    }
}
`,
    row: prog`
#include <iomanip>
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            std::cout << std::setw(4) << r;
        }
        std::cout << "\n";
    }
}
`,
  },
  frame: {
    corners: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if ((r == 1 || r == n) && (c == 1 || c == n)) {
                std::cout << "*";
            } else {
                std::cout << " ";
            }
        }
        std::cout << "\n";
    }
}
`,
    hole: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                std::cout << "*";
            }
        }
        std::cout << "\n";
    }
}
`,
  },
}
export default slips
