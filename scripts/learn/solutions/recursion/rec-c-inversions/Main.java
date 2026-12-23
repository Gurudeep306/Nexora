import java.io.*;

public class Main {
    static long[] a, buf;

    static long count(int lo, int hi) {              // sorts a[lo, hi), returns inversions
        if (hi - lo <= 1) return 0;
        int mid = (lo + hi) >>> 1;
        long c = count(lo, mid) + count(mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) {
            if (a[i] <= a[j]) buf[k++] = a[i++];
            else { c += mid - i; buf[k++] = a[j++]; }   // a[j] jumps over mid - i elements
        }
        while (i < mid) buf[k++] = a[i++];
        while (j < hi) buf[k++] = a[j++];
        System.arraycopy(buf, lo, a, lo, hi - lo);
        return c;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        a = new long[n]; buf = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
        System.out.println(count(0, n));
    }
}
