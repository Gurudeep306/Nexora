import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
#include <iostream>

struct Rect {
    int width;
    int height;
};

bool fits(const Rect &parcel, const Rect &box) {
    bool straight = parcel.width <= box.width && parcel.height <= box.height;
    bool turned = parcel.height <= box.width && parcel.width <= box.height;
    return straight || turned;
}

int main() {
    // This part reads the parcel and the box.
    Rect parcel, box;
    std::cin >> parcel.width >> parcel.height >> box.width >> box.height;

    std::cout << (fits(parcel, box) ? "yes" : "no") << "\n";
}
`,
  compass: prog`
#include <iostream>
#include <string>

enum class Direction { north, east, south, west };

Direction turned(Direction d, char step) {
    int number = static_cast<int>(d);
    int steps = step == 'R' ? 1 : 3;
    return static_cast<Direction>((number + steps) % 4);
}

int main() {
    // This part reads the steps, one letter after the other.
    std::string steps;
    std::cin >> steps;

    const std::string names[] = {"north", "east", "south", "west"};
    Direction d = Direction::north;
    for (char step : steps) d = turned(d, step);
    std::cout << names[static_cast<int>(d)] << "\n";
}
`,
  points: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Team {
    std::string name;
    int points;
    int runs;
};

int main() {
    // This part reads the teams.
    int n;
    std::cin >> n;
    std::vector<Team> teams(n);
    for (Team &t : teams) std::cin >> t.name >> t.points >> t.runs;

    std::ranges::stable_sort(teams, [](const Team &a, const Team &b) {
        if (a.points != b.points) {
            return a.points > b.points;
        }
        return a.runs > b.runs;
    });
    for (const Team &t : teams) std::cout << t.name << "\n";
}
`,
  rooms: prog`
#include <iostream>
#include <vector>

struct Room {
    int number;
    int beds;
    bool taken = false;
};

int main() {
    // This part reads the rooms.
    int n;
    std::cin >> n;
    std::vector<Room> rooms(n);
    for (Room &room : rooms) std::cin >> room.number >> room.beds;

    // This part reads one group after the other.
    for (int group; std::cin >> group; ) {
        int best = -1;    // the place of the best room so far
        for (int i = 0; i < n; i++) {
            if (!rooms[i].taken && rooms[i].beds >= group) {
                if (best == -1 || rooms[i].beds < rooms[best].beds) {
                    best = i;
                }
            }
        }
        if (best == -1) {
            std::cout << "none\n";
        } else {
            std::cout << rooms[best].number << "\n";
            rooms[best].taken = true;
        }
    }
}
`,
}
export default solutions
