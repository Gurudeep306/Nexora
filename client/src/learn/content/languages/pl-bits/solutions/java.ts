import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
public class Main {
    public static void main(String[] args) {
        int lamps = 0b100101;
        System.out.println(lamps);
    }
}
`,
  changed: prog`
public class Main {
    public static void main(String[] args) {
        int before = 29;
        int after = 23;
        System.out.println(before ^ after);
    }
}
`,
  power: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(1 << 10);
    }
}
`,
  'switch-off': prog`
public class Main {
    public static void main(String[] args) {
        int lights = 13;
        System.out.println(lights & ~8);
    }
}
`,
  pack: prog`
public class Main {
    public static void main(String[] args) {
        int r = 255;
        int g = 136;
        int b = 0;
        System.out.println((r << 16) | (g << 8) | b);
    }
}
`,
}
export default solutions
