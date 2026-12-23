import java.util.*;

public class Main {
    static StringBuilder sb = new StringBuilder();

    static void go(int n) {
        if (n == 0) return;
        sb.append(n).append(' ');   // on the way down
        go(n - 1);
        sb.append(n).append(' ');   // on the way back up
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        go(n);
        System.out.println(sb.toString().trim());
    }
}
