import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'digits-back': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`do { … } while (n > 0);` tests at the end, so the two lines are written once.',
    },
    rain: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads rain.
        Scanner in = new Scanner(System.in);
        List<Integer> rain = new ArrayList<>();
        while (in.hasNextInt()) rain.add(in.nextInt());

        // your code here
    }
}
`,
      idiom: 'One loop is enough for both. Streams can do it too, one question at a time.',
    },
    over: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads balls.
        Scanner in = new Scanner(System.in);
        List<Integer> balls = new ArrayList<>();
        while (in.hasNextInt()) balls.add(in.nextInt());

        // your code here
    }
}
`,
      idiom: 'Give the sign a name: `static final int WICKET = -1;`. Then `ball == WICKET` explains itself.',
    },
    'runner-up': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads scores.
        Scanner in = new Scanner(System.in);
        List<Integer> scores = new ArrayList<>();
        while (in.hasNextInt()) scores.add(in.nextInt());

        // your code here
    }
}
`,
      idiom: 'A `TreeSet` keeps every score once and in order. Then it is the last but one.',
    },
  },
}
export default pack
