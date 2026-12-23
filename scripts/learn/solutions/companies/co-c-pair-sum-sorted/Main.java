import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long t = Long.parseLong(st.nextToken());
        long[] a = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        int lo = 0, hi = n - 1;
        while (lo < hi) {
            long s = a[lo] + a[hi];
            if (s == t) { System.out.println(lo + " " + hi); return; }
            if (s < t) lo++;            // a[lo] is too small for every partner left
            else hi--;                  // a[hi] is too big for every partner left
        }
        System.out.println(-1);
    }
}
