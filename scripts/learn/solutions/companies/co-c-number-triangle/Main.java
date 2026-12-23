import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            for (int k = 1; k <= i; k++) sb.append(k).append(k < i ? ' ' : '\n');   // no space after the last
        }
        System.out.print(sb);
    }
}
