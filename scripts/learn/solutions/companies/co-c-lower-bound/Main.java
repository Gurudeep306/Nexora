import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        int q = Integer.parseInt(br.readLine().trim());
        st = new StringTokenizer(br.readLine());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long x = Long.parseLong(st.nextToken());
            int lo = 0, hi = n;                           // before lo: < x; from hi: >= x
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (a[mid] < x) lo = mid + 1; else hi = mid;
            }
            sb.append(lo).append('\n');
        }
        System.out.print(sb);
    }
}
