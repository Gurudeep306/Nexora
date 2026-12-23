import java.io.*;
import java.util.*;

public class Main {
    static long[] a;

    static int find(int lo, int hi, long x) {
        if (lo > hi) return -1;                     // empty range: not here
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (x < a[mid]) return find(lo, mid - 1, x);
        return find(mid + 1, hi, x);
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        a = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
        st.nextToken();
        int q = (int) st.nval;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st.nextToken();
            sb.append(find(0, n - 1, (long) st.nval)).append(i + 1 < q ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}
