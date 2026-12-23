import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder sb = new StringBuilder();
        int k = 1;                                      // the next number to print
        for (int i = 1; i <= n; i++)
            for (int j = 0; j < i; j++, k++) sb.append(k).append(j + 1 < i ? ' ' : '\n');
        System.out.print(sb);
    }
}
