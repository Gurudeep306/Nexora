import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        int i = n - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;                // the decreasing tail starts at i+1
        if (i >= 0) {
            int j = n - 1;
            while (a[j] <= a[i]) j--;                          // the smallest larger value in the tail
            long t = a[i]; a[i] = a[j]; a[j] = t;
        }
        for (int l = i + 1, r = n - 1; l < r; l++, r--) { long t = a[l]; a[l] = a[r]; a[r] = t; }   // reverse the tail
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < n; t++) { if (t > 0) sb.append(' '); sb.append(a[t]); }
        System.out.println(sb);
    }
}
