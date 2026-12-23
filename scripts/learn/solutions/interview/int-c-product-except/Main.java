import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long M = 1000000007L;
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] a = new long[n], out = new long[n];
        for (int i = 0; i < n; i++) a[i] = ((Long.parseLong(st.nextToken()) % M) + M) % M;   // into [0, M)
        long pre = 1;
        for (int i = 0; i < n; i++) { out[i] = pre; pre = pre * a[i] % M; }   // product to the left
        long suf = 1;
        for (int i = n - 1; i >= 0; i--) { out[i] = out[i] * suf % M; suf = suf * a[i] % M; }   // times the right
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(out[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}
