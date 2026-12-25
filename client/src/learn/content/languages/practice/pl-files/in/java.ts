import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'on-top': {
      starter: prog`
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

        // your code here
        System.out.println("new: " + fresh);

        // This part prints the file, with line numbers.
        int number = 0;
        for (String line : Files.readAllLines(path)) System.out.println(++number + " " + line);
    }
}
`,
      idiom: '`Files.write` takes a whole list and puts each text on a line of its own.',
    },
    settings: {
      starter: prog`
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
        // your code here
        System.out.println(value);
    }
}
`,
      idiom: 'Java knows this kind of file. `java.util.Properties` reads it, notes and empty lines included.',
    },
    unpaid: {
      starter: prog`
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

        // your code here
    }
}
`,
      idiom: '`everyone.removeAll(paid)` takes them all out of a list in one step.',
    },
    chat: {
      starter: prog`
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
        // your code here
        System.out.println(best + " " + most);
    }
}
`,
      idiom: '`readAllLines` holds the whole file in memory. For a very large one, take `Files.newBufferedReader` and go line by line.',
    },
  },
}
export default pack
