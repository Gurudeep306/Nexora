import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads road.
        Scanner in = new Scanner(System.in);
        List<Integer> road = new ArrayList<>();
        while (in.hasNextInt()) road.add(in.nextInt());

        int hills = 0;
        for (int i = 1; i < road.size() - 1; i++) {
            int here = road.get(i);
            if (here > road.get(i - 1) && here > road.get(i + 1)) {
                hills++;
            }
        }
        System.out.println(hills);
    }
}
`,
  'slot-in': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads child and line.
        Scanner in = new Scanner(System.in);
        int child = in.nextInt();
        List<Integer> line = new ArrayList<>();
        while (in.hasNextInt()) line.add(in.nextInt());

        int at = 0;
        while (at < line.size() && line.get(at) <= child) {
            at++;
        }
        line.add(at, child);
        for (int height : line) System.out.print(height + " ");
        System.out.println();
    }
}
`,
  counter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads digits.
        Scanner in = new Scanner(System.in);
        List<Integer> digits = new ArrayList<>();
        while (in.hasNextInt()) digits.add(in.nextInt());

        int i = digits.size() - 1;
        while (i >= 0 && digits.get(i) == 9) {
            digits.set(i, 0);
            i--;
        }
        if (i >= 0) {
            digits.set(i, digits.get(i) + 1);
        } else {
            digits.add(0, 1);
        }
        for (int digit : digits) System.out.print(digit + " ");
        System.out.println();
    }
}
`,
  'fair-cut': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads pieces.
        Scanner in = new Scanner(System.in);
        List<Integer> pieces = new ArrayList<>();
        while (in.hasNextInt()) pieces.add(in.nextInt());

        int total = 0;
        for (int piece : pieces) {
            total += piece;
        }
        int left = 0;
        int cut = 0;
        for (int i = 0; i < pieces.size() && cut == 0; i++) {
            left += pieces.get(i);
            if (left == total - left) {
                cut = i + 1;
            }
        }
        System.out.println(cut > 0 ? cut : "none");
    }
}
`,
}
export default solutions
