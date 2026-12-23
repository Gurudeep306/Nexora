import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'int main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const load = prog`
#include <iostream>
#include <string>
#include <vector>

struct Parcel {
    std::string name;
    int kilos;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<Parcel> parcels(n);
    for (Parcel& p : parcels) std::cin >> p.name >> p.kilos;

    int total = 0;
    for (const Parcel& p : parcels) total += p.kilos;
    std::cout << "Total: " << total << " kg\n";
    std::cout << "Parcels:";
    for (const Parcel& p : parcels) std::cout << " " << p.name;
    std::cout << "\n";
}
`
const heaviest = more(
  swap(load, [MAIN, `Parcel heaviest(const std::vector<Parcel>& parcels) {
    Parcel best = parcels[0];
    for (const Parcel& p : parcels) {
        if (p.kilos > best.kilos) best = p;
    }
    return best;
}

${MAIN}`]),
  String.raw`
    Parcel top = heaviest(parcels);
    std::cout << "Heaviest: " << top.name << ", " << top.kilos << " kg\n";
`,
)
const scans = more(
  swap(
    heaviest,
    ['struct Parcel {\n', 'enum class Status { waiting, on_the_way, delivered };\n\nstruct Parcel {\n'],
    ['    int kilos;\n', '    int kilos;\n    Status status = Status::waiting;\n'],
    [MAIN, `void scan(Parcel& p) {
    p.status = p.status == Status::waiting ? Status::on_the_way : Status::delivered;
}

int count(const std::vector<Parcel>& parcels, Status status) {
    int found = 0;
    for (const Parcel& p : parcels) {
        if (p.status == status) found++;
    }
    return found;
}

${MAIN}`],
  ),
  String.raw`
    int number;
    while (std::cin >> number) scan(parcels[number - 1]);
    std::cout << "Waiting " << count(parcels, Status::waiting)
              << ", on the way " << count(parcels, Status::on_the_way)
              << ", delivered " << count(parcels, Status::delivered) << "\n";
`,
)
const tomorrow = more(
  swap(scans, [MAIN, `std::vector<Parcel> left_over(const std::vector<Parcel>& parcels) {
    std::vector<Parcel> left;
    for (const Parcel& p : parcels) {
        if (p.status != Status::delivered) left.push_back({p.name, p.kilos});
    }
    return left;
}

${MAIN}`]),
  String.raw`
    std::vector<Parcel> left = left_over(parcels);
    std::cout << "Tomorrow:";
    for (const Parcel& p : left) std::cout << " " << p.name;
    std::cout << "\nWaiting tomorrow " << count(left, Status::waiting)
              << ", today " << count(parcels, Status::waiting) << "\n";
`,
)

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
#include <iostream>
#include <vector>

void print(const std::vector<int>& numbers) {
    for (std::size_t i = 0; i < numbers.size(); i++) std::cout << (i > 0 ? " " : "") << numbers[i];
    std::cout << "\n";
}

int main() {
    std::vector<int> days;
    int day;
    while (std::cin >> day) days.push_back(day);

    std::vector<int> changes = {0};
    for (std::size_t i = 1; i < days.size(); i++) changes.push_back(days[i] - days[i - 1]);
    print(days);
    print(changes);
}
`,
  credit: prog`
#include <iostream>
#include <string>
#include <vector>

struct Person {
    std::string name;
    int owes = 0;
};

Person& find(std::vector<Person>& people, const std::string& name) {
    for (Person& p : people) {
        if (p.name == name) return p;
    }
    people.push_back({name});
    return people.back();
}

int main() {
    int n;
    std::cin >> n;
    std::vector<Person> people;
    for (int i = 0; i < n; i++) {
        std::string name;
        int amount;
        std::cin >> name >> amount;
        find(people, name).owes += amount;
    }

    for (const Person& p : people) {
        if (p.owes != 0) std::cout << p.name << " " << p.owes << "\n";
    }
}
`,
}
export default solutions
