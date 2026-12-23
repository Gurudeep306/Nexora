import java.io.*;

public class Main {
    static int find(long[] a, long x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == x) return mid;
            if (a[lo] <= a[mid]) {                            // left half is sorted
                if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
            } else {                                          // right half is sorted
                if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        in.nextToken(); int q = (int) in.nval;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) { in.nextToken(); sb.append(find(a, (long) in.nval)).append('\n'); }
        System.out.print(sb);
    }
}
