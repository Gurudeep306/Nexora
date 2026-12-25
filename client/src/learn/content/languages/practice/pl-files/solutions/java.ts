import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        // This part reads the new message, and puts the rest into news.txt.
        Scanner in = new Scanner(System.in);
        String fresh = in.nextLine();
        Path path = Path.of("news.txt");
        List<String> rest = new ArrayList<>();
        while (in.hasNextLine()) rest.add(in.nextLine());
        Files.write(path, rest);

        List<String> old = Files.readAllLines(path);
        List<String> lines = new ArrayList<>();
        lines.add(fresh);
        lines.addAll(old);
        Files.write(path, lines);

        // This part prints the file, with line numbers.
        int number = 0;
        for (String line : Files.readAllLines(path)) System.out.println(++number + " " + line);
    }
}
`,
  settings: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        // This part reads the name, and puts the rest into settings.txt.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();
        Path path = Path.of("settings.txt");
        List<String> rest = new ArrayList<>();
        while (in.hasNextLine()) rest.add(in.nextLine());
        Files.write(path, rest);

        String value = "not set";
        for (String line : Files.readAllLines(path)) {
            if (line.startsWith(name + "=")) {
                value = line.substring(name.length() + 1);
            }
        }
        System.out.println(value);
    }
}
`,
  unpaid: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.Scanner;
import java.util.Set;

public class Main {
    // This part puts the words of one input line into a file, one on each line.
    static void save(String path, String line) throws IOException {
        Files.writeString(Path.of(path), line.isEmpty() ? "" : line.replace(' ', '\n') + "\n");
    }

    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        save("class.txt", in.nextLine());
        save("paid.txt", in.nextLine());

        Set<String> paid = new HashSet<>(Files.readAllLines(Path.of("paid.txt")));
        int missing = 0;
        for (String name : Files.readAllLines(Path.of("class.txt"))) {
            if (!paid.contains(name)) {
                System.out.println(name);
                missing++;
            }
        }
        if (missing == 0) {
            System.out.println("all paid");
        }
    }
}
`,
  chat: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        // This part puts the input into chat.txt.
        Path path = Path.of("chat.txt");
        Files.write(path, System.in.readAllBytes());

        String best = "nobody";
        int most = 0;
        String name = "";
        int count = 0;
        for (String line : Files.readAllLines(path)) {
            int colon = line.indexOf(": ");
            if (colon != -1) {
                name = line.substring(0, colon);
                count = 0;
            }
            count++;
            if (count > most) {
                most = count;
                best = name;
            }
        }
        System.out.println(best + " " + most);
    }
}
`,
}
export default solutions
