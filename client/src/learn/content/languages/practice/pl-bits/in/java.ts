import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'both-free': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a and b.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'Large programs use an `EnumSet` of days. Inside, it is one number with bits, like yours.',
    },
    press: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lamps.
        Scanner in = new Scanner(System.in);
        int lamps = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`lamps ^= 4;` changes the variable in place. Two presses, and all is as before.',
    },
    boxes: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n and k.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int k = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`n >> k` and `n & (box - 1)` give the same two numbers, for `n` from 0 up.',
    },
    'red-blue': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads colour.
        Scanner in = new Scanner(System.in);
        int colour = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'Colours are easier to read in hex: `Integer.toHexString(colour)`, `0xFF` for 255.',
    },
  },
}
export default pack
