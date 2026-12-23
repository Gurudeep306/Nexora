import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(tk.nextToken()), m = Integer.parseInt(tk.nextToken());
        long[] res = new long[n];
        int[] st = new int[m];
        int top = 0;
        long prev = 0;
        for (int i = 0; i < m; i++) {
            tk = new StringTokenizer(br.readLine());
            int id = Integer.parseInt(tk.nextToken());
            String kind = tk.nextToken();
            long t = Long.parseLong(tk.nextToken());
            if (kind.equals("start")) {
                if (top > 0) res[st[top - 1]] += t - prev;
                st[top++] = id;
                prev = t;
            } else {
                res[st[--top]] += t - prev + 1;
                prev = t + 1;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(res[i]); }
        System.out.println(sb);
    }
}
