import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] a = new long[n], out = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        int lo = 0, hi = n - 1;
        for (int k = n - 1; k >= 0; k--) {                        // fill from the back
            if (Math.abs(a[lo]) > Math.abs(a[hi])) { out[k] = a[lo] * a[lo]; lo++; }
            else { out[k] = a[hi] * a[hi]; hi--; }                // the bigger end square goes last
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(out[i]); }
        System.out.println(sb);
    }
}
