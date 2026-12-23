import java.io.*;

public class Main {
    static long[] a;

    static long best(int lo, int hi) {
        if (lo == hi) return a[lo];
        int mid = (lo + hi) >>> 1;
        long s = 0, L = Long.MIN_VALUE, R = Long.MIN_VALUE;
        for (int i = mid; i >= lo; i--) { s += a[i]; L = Math.max(L, s); }       // best suffix of the left
        s = 0;
        for (int i = mid + 1; i <= hi; i++) { s += a[i]; R = Math.max(R, s); }   // best prefix of the right
        return Math.max(Math.max(best(lo, mid), best(mid + 1, hi)), L + R);
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        a = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
        System.out.println(best(0, n - 1));
    }
}
