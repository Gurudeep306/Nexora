import java.util.*;

public class Main {
    static int n, k, target;
    static int[] a, bucket;

    static boolean go(int i) {
        if (i == n) return true;                  // all placed, none over: all exactly full
        for (int j = 0; j < k; j++) {
            if (bucket[j] + a[i] > target) continue;
            boolean seen = false;                 // same load as an earlier bucket? same situation
            for (int t = 0; t < j; t++) if (bucket[t] == bucket[j]) { seen = true; break; }
            if (seen) continue;
            bucket[j] += a[i];
            if (go(i + 1)) return true;
            bucket[j] -= a[i];
        }
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt(); k = sc.nextInt();
        Integer[] b = new Integer[n];
        int total = 0;
        for (int i = 0; i < n; i++) { b[i] = sc.nextInt(); total += b[i]; }
        Arrays.sort(b, Collections.reverseOrder());   // biggest first: dead ends show early
        a = new int[n];
        for (int i = 0; i < n; i++) a[i] = b[i];
        target = total / k;
        bucket = new int[k];
        boolean ok = total % k == 0 && a[0] <= target && go(0);
        System.out.println(ok ? "YES" : "NO");
    }
}
