import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
public class Main {
    public static void main(String[] args) {
        char d = '7';
        System.out.println((d - '0') * 2);
    }
}
`,
  room: prog`
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        String s = "नमस्ते";
        int left = 20 - s.getBytes(StandardCharsets.UTF_8).length;
        System.out.println(s + " " + left);
    }
}
`,
  quoted: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("\"C:\\temp\"");
    }
}
`,
  report: prog`
public class Main {
    public static void main(String[] args) {
        String name = "Asha";
        int right = 37;
        int total = 40;
        System.out.println(name + " scored " + right + " of " + total);
    }
}
`,
  hat: prog`
public class Main {
    public static void main(String[] args) {
        String s = "cat";
        System.out.println("h" + s.substring(1));
    }
}
`,
}
export default solutions
