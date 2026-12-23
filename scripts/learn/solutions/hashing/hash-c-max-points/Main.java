import java.io.*;
import java.util.*;

public class Main {
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        int[] x = new int[n], y = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); x[i] = (int) st.nval; st.nextToken(); y[i] = (int) st.nval; }
        if (n <= 2) { System.out.println(n); return; }
        int best = 0;
        HashMap<Long, Integer> c = new HashMap<>();
        for (int i = 0; i < n; i++) {
            c.clear();
            int top = 0;
            for (int j = 0; j < n; j++) {
                if (j == i) continue;
                int dx = x[j] - x[i], dy = y[j] - y[i];
                int g = gcd(Math.abs(dx), Math.abs(dy));
                dx /= g; dy /= g;
                if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }
                long key = (long) dx * 100000 + (dy + 50000);     // |dy| ≤ 2·10^4, so the parts never mix
                top = Math.max(top, c.merge(key, 1, Integer::sum));
            }
            best = Math.max(best, top + 1);
        }
        System.out.println(best);
    }
}
