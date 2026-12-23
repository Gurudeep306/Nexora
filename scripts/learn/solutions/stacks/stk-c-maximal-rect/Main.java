import java.io.*;
import java.util.*;

public class Main {
    static long largest(int[] a, int[] st) {
        int n = a.length, top = 0;
        long best = 0;
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : a[i];
            while (top > 0 && a[st[top - 1]] >= h) {
                long height = a[st[--top]];
                long width = top == 0 ? i : i - st[top - 1] - 1;
                best = Math.max(best, height * width);
            }
            st[top++] = i;
        }
        return best;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(tk.nextToken()), c = Integer.parseInt(tk.nextToken());
        int[] h = new int[c], st = new int[c + 1];
        long best = 0;
        for (int i = 0; i < r; i++) {
            String row = br.readLine().trim();
            for (int j = 0; j < c; j++) h[j] = row.charAt(j) == '1' ? h[j] + 1 : 0;
            best = Math.max(best, largest(h, st));
        }
        System.out.println(best);
    }
}
