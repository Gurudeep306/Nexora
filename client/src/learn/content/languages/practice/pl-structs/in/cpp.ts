import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    fits: {
      starter: prog`
#include <iostream>

struct Rect {
    int width;
    int height;
};

bool fits(const Rect &parcel, const Rect &box) {
    return parcel.width == box.width;    // your code here
}

int main() {
    // This part reads the parcel and the box.
    Rect parcel, box;
    std::cin >> parcel.width >> parcel.height >> box.width >> box.height;

    std::cout << (fits(parcel, box) ? "yes" : "no") << "\n";
}
`,
      idiom: '`const Rect &` looks at the record without copying it, and promises not to change it.',
    },
    compass: {
      starter: prog`
#include <iostream>
#include <string>

enum class Direction { north, east, south, west };

Direction turned(Direction d, char step) {
    return step == 'R' ? Direction::east : d;    // your code here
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
      idiom: 'An `enum class` never turns into a number by accident. You have to ask for it with `static_cast`.',
    },
    points: {
      starter: prog`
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

    // your code here
    for (const Team &t : teams) std::cout << t.name << "\n";
}
`,
      idiom: 'Pairs compare in this order by themselves: `std::pair(a.points, a.runs) > std::pair(b.points, b.runs)`.',
    },
    rooms: {
      starter: prog`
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
        // your code here
        if (best == -1) {
            std::cout << "none\n";
        } else {
            std::cout << rooms[best].number << "\n";
            // and here
        }
    }
}
`,
      idiom: '`Room room = rooms[best];` is a copy. `Room &room = rooms[best];` is the room itself.',
    },
  },
}
export default pack
