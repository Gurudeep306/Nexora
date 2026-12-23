import java.io.*;
import java.util.*;

public class Main {
    static final int MOD = 1_000_000_007;
    static int[][] M = new int[1001][1001];

    static int C(int n, int k) {
        if (k == 0 || k == n) return 1;
        if (M[n][k] != -1) return M[n][k];                        // shared by every question
        return M[n][k] = (C(n - 1, k - 1) + C(n - 1, k)) % MOD;   // take it or leave it
    }

    public static void main(String[] args) throws IOException {
        for (int[] row : M) Arrays.fill(row, -1);
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(in.readLine());
            sb.append(C(Integer.parseInt(st.nextToken()), Integer.parseInt(st.nextToken()))).append('\n');
        }
        System.out.print(sb);
    }
}
