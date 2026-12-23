import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long k = sc.nextLong();
        long[] fact = new long[n + 1];
        fact[0] = 1;
        for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i;
        List<Integer> items = new ArrayList<>();
        for (int i = 1; i <= n; i++) items.add(i);
        k--;                                      // count from 0
        StringBuilder sb = new StringBuilder();
        for (int m = n; m >= 1; m--) {
            int q = (int) (k / fact[m - 1]);      // whole blocks to skip
            k %= fact[m - 1];
            sb.append(items.remove(q)).append(m > 1 ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}
