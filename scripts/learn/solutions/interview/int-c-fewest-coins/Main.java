import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int m = (int) in.nval;
        in.nextToken(); int A = (int) in.nval;
        int[] coins = new int[m];
        for (int i = 0; i < m; i++) { in.nextToken(); coins[i] = (int) in.nval; }
        final int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[A + 1];   // dp[x] = fewest coins for amount x
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int x = 1; x <= A; x++)
            for (int c : coins)
                if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;   // c is the last coin
        System.out.println(dp[A] >= INF ? -1 : dp[A]);
    }
}
