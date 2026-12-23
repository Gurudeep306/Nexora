import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        long[] x = new long[n], y = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); x[i] = (long) st.nval; st.nextToken(); y[i] = (long) st.nval; }
        long total = 0;
        long[] d = new long[Math.max(n - 1, 1)];
        for (int i = 0; i < n; i++) {
            int m = 0;
            for (int j = 0; j < n; j++) if (j != i) { long dx = x[j] - x[i], dy = y[j] - y[i]; d[m++] = dx * dx + dy * dy; }
            Arrays.sort(d, 0, m);                        // equal distances become runs
            for (int a = 0; a < m;) { int b = a; while (b < m && d[b] == d[a]) b++; long c = b - a; total += c * (c - 1); a = b; }
        }
        System.out.println(total);
    }
}
