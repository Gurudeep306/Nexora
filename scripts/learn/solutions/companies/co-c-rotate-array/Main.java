import java.io.*;
import java.util.*;

public class Main {
    static void rev(long[] a, int i, int j) { for (j--; i < j; i++, j--) { long t = a[i]; a[i] = a[j]; a[j] = t; } }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long kk = Long.parseLong(st.nextToken());          // up to 10^18: parse as long
        int k = (int) (kk % n);                            // n rotations change nothing
        st = new StringTokenizer(br.readLine());
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        rev(a, 0, n); rev(a, 0, k); rev(a, k, n);          // B^R A^R -> B A^R -> B A
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }
        System.out.println(sb);
    }
}
