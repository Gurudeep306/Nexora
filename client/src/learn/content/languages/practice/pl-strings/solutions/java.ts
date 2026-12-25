import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the line s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        int open = s.indexOf("(");
        int close = s.indexOf(")", open);
        if (open == -1 || close == -1) {
            System.out.println("none");
        } else {
            System.out.println(s.substring(open + 1, close));
        }
    }
}
`,
  surname: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the line s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        String[] names = s.split(",");
        for (int i = 0; i < names.length; i++) {
            int space = names[i].indexOf(" ");
            if (space != -1) {
                names[i] = names[i].substring(space + 1) + " " + names[i].substring(0, space);
            }
        }
        System.out.println(String.join(", ", names));
    }
}
`,
  playlist: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the songs.
        Scanner in = new Scanner(System.in);
        List<String> songs = new ArrayList<>();
        while (in.hasNext()) songs.add(in.next());

        int total = 0;
        for (String song : songs) {
            String[] parts = song.split(":");
            total += Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);
        }
        System.out.printf("%d:%02d%n", total / 60, total % 60);
    }
}
`,
  lakhs: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the number as a text.
        Scanner in = new Scanner(System.in);
        String digits = in.next();

        StringBuilder result = new StringBuilder();
        int n = digits.length();
        for (int i = 0; i < n; i++) {
            int left = n - i;
            if (i > 0 && left >= 3 && left % 2 == 1) {
                result.append(',');
            }
            result.append(digits.charAt(i));
        }
        System.out.println(result);
    }
}
`,
}
export default solutions
