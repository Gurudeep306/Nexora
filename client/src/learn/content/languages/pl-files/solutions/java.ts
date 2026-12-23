import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        Path path = Path.of("list.txt");

        try (BufferedWriter out = Files.newBufferedWriter(path)) {
            for (int i = 0; i < count; i++) {
                String word = in.next();
                out.write(word + "\n");
            }
        }

        int number = 0;
        for (String line : Files.readAllLines(path)) {
            number++;
            System.out.println(number + " " + line);
        }
    }
}
`,
  total: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("prices.txt");
        Files.write(path, System.in.readAllBytes());

        int items = 0;
        int total = 0;
        try (BufferedReader in = Files.newBufferedReader(path)) {
            String line;
            while ((line = in.readLine()) != null) {
                if (line.isEmpty()) continue;
                items++;
                total += Integer.parseInt(line.split(" ")[1]);
            }
        }
        System.out.println(items + " " + total);
    }
}
`,
  sum: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    static void close(BufferedReader in) throws IOException {
        in.close();
        System.out.println("closed");
    }

    static int totalOf(BufferedReader in) throws IOException {
        int total = 0;
        String line;
        while ((line = in.readLine()) != null) total += Integer.parseInt(line);
        return total;
    }

    public static void main(String[] args) throws IOException {
        Path path = Path.of("marks.txt");
        Files.write(path, System.in.readAllBytes());

        BufferedReader in = Files.newBufferedReader(path);
        try {
            System.out.println(totalOf(in));
        } catch (NumberFormatException e) {
            System.out.println("bad line");
        } finally {
            close(in);
        }
    }
}
`,
  best: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        String old = in.next();             // "none", or what best.txt holds
        int score = in.nextInt();
        Path path = Path.of("best.txt");
        if (old.equals("none")) Files.deleteIfExists(path);
        else Files.writeString(path, old + "\n");

        int best;
        try {
            best = Integer.parseInt(Files.readString(path).trim());
        } catch (NoSuchFileException e) {
            best = -1;                      // lower than any score
        }
        if (score > best) Files.writeString(path, score + "\n");

        System.out.print(Files.exists(path) ? Files.readString(path) : "no file\n");
    }
}
`,
}
export default solutions
