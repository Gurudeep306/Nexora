import java.io.*;

public class Main {
    static long[] a, buf;

    static void msort(int lo, int hi) {          // sorts a[lo, hi)
        if (hi - lo <= 1) return;
        int mid = (lo + hi) >>> 1;
        msort(lo, mid);
        msort(mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
        while (i < mid) buf[k++] = a[i++];
        while (j < hi) buf[k++] = a[j++];
        System.arraycopy(buf, lo, a, lo, hi - lo);
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        a = new long[n]; buf = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
        msort(0, n);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(a[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}
