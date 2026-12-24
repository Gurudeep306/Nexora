import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << n % 10 << "\n";
    n = n / 10;
    while (n > 0) {
        std::cout << n % 10 << "\n";
        n = n / 10;
    }
}
`,
  rain: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads rain.
    std::vector<int> rain;
    for (int x; std::cin >> x; ) rain.push_back(x);

    int total = 0;
    int wet = 0;
    for (int mm : rain) {
        total += mm;
        if (mm > 0) {
            wet++;
        }
    }
    std::cout << total << " " << wet << "\n";
}
`,
  over: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads balls.
    std::vector<int> balls;
    for (int x; std::cin >> x; ) balls.push_back(x);

    int runs = 0;
    int wickets = 0;
    for (int ball : balls) {
        if (ball == -1) {
            wickets++;
        } else {
            runs += ball;
        }
    }
    std::cout << runs << "/" << wickets << "\n";
}
`,
  'runner-up': prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads scores.
    std::vector<int> scores;
    for (int x; std::cin >> x; ) scores.push_back(x);

    int highest = scores[0];
    for (int score : scores) {
        if (score > highest) {
            highest = score;
        }
    }
    int second = 0;
    bool found = false;
    for (int score : scores) {
        if (score < highest && (!found || score > second)) {
            second = score;
            found = true;
        }
    }
    if (found) {
        std::cout << second << "\n";
    } else {
        std::cout << "none\n";
    }
}
`,
}
export default solutions
