import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read } from '../in/cpp'

const solutions: PackSolutions = {
  'col-sums': main(
    read +
      prog`
    for (int c = 0; c < cols; c++) {
        int total = 0;
        for (int r = 0; r < rows; r++) {
            total += g[r][c];
        }
        std::cout << total << "\n";
    }
`,
  ),
  reshape: main(prog`
    int width;
    std::cin >> width;
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);
    int n = xs.size();
    for (int i = 0; i < n; i++) {
        std::cout << xs[i] << " ";
        if ((i + 1) % width == 0) std::cout << "\n";
    }
`),
  peak: main(
    read +
      prog`
    int br = 0, bc = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (g[r][c] > g[br][bc]) {
                br = r;
                bc = c;
            }
        }
    }
    std::cout << br << " " << bc << "\n";
`,
  ),
}
export default solutions
