import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;
    static char[][] g;
    static long[][] memo;

    static long paths(int i, int j) {
        if (i < 0 || j < 0 || g[i][j] == '#') return 0;
        if (i == 0 && j == 0) return 1;
        if (memo[i][j] != -1) return memo[i][j];
        return memo[i][j] = (paths(i - 1, j) + paths(i, j - 1)) % MOD;   // from above + from the left
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(in.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        g = new char[r][];
        for (int i = 0; i < r; i++) g[i] = in.readLine().trim().toCharArray();
        memo = new long[r][c];
        for (long[] row : memo) Arrays.fill(row, -1);
        System.out.println(paths(r - 1, c - 1));
    }
}
