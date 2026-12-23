import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { a[i] = Long.parseLong(st.nextToken()); total += a[i]; }
        long left = 0;                                     // sum of a[0..i-1]
        for (int i = 0; i < n; i++) {
            if (left == total - left - a[i]) { System.out.println(i); return; }
            left += a[i];
        }
        System.out.println(-1);
    }
}
