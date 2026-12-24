import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
#include <iostream>

void move_on(int &hour, int &minute, int passed) {
    minute += passed;
    if (minute >= 60) {
        minute -= 60;
        hour = (hour + 1) % 24;
    }
}

int main() {
    // This part reads hour, minute and passed.
    int hour, minute, passed;
    std::cin >> hour >> minute >> passed;

    move_on(hour, minute, passed);
    std::cout << hour << " " << minute << "\n";
}
`,
  'back-of-queue': prog`
#include <iostream>
#include <vector>

void next_turn(std::vector<int> &queue) {
    int first = queue[0];
    for (int i = 1; i < (int)queue.size(); i++) {
        queue[i - 1] = queue[i];
    }
    int last = (int)queue.size() - 1;
    queue[last] = first;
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
  pour: prog`
#include <iostream>

void pour(int &from, int &to, int room) {
    int amount = room - to;
    if (from < amount) {
        amount = from;
    }
    from -= amount;
    to += amount;
}

int main() {
    // This part reads first, second and room.
    int first, second, room;
    std::cin >> first >> second >> room;

    pour(first, second, room);
    std::cout << first << " " << second << "\n";
}
`,
  'in-place': prog`
#include <algorithm>
#include <iostream>
#include <vector>

int in_place(const std::vector<int> &row) {
    std::vector<int> own = row;
    std::sort(own.begin(), own.end());
    int count = 0;
    for (int i = 0; i < (int)row.size(); i++) {
        if (own[i] == row[i]) {
            count++;
        }
    }
    return count;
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
}
export default solutions
