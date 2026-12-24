import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    station: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the line s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        System.out.println(s);    // your code here
    }
}
`,
      idiom: '`indexOf` takes a second number: where to start looking.',
    },
    surname: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the line s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        System.out.println(s);    // your code here
    }
}
`,
      idiom: '`String.join` puts the comma only between the names, never after the last one.',
    },
    playlist: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the songs.
        Scanner in = new Scanner(System.in);
        List<String> songs = new ArrayList<>();
        while (in.hasNext()) songs.add(in.next());

        System.out.println(songs.get(0));    // your code here
    }
}
`,
      idiom: '`%02d` means: at least two digits, filled up with a 0.',
    },
    lakhs: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the number as a text.
        Scanner in = new Scanner(System.in);
        String digits = in.next();

        System.out.println(digits);    // your code here
    }
}
`,
      idiom: 'A `StringBuilder` grows at its end. `text += c` would copy the whole text each time.',
    },
  },
}
export default pack
