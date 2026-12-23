public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        long n = new java.util.Scanner(System.in).nextLong();
        long[][] c = new long[2][3];                         // [A so far][L at the end]
        c[0][0] = 1;
        for (long d = 0; d < n; d++) {
            long[][] nc = new long[2][3];
            for (int a = 0; a < 2; a++)
                for (int l = 0; l < 3; l++) {
                    long v = c[a][l];
                    if (v == 0) continue;
                    nc[a][0] = (nc[a][0] + v) % MOD;                         // P
                    if (a == 0) nc[1][0] = (nc[1][0] + v) % MOD;             // A
                    if (l < 2) nc[a][l + 1] = (nc[a][l + 1] + v) % MOD;      // L
                }
            c = nc;
        }
        long total = 0;
        for (long[] row : c) for (long v : row) total += v;
        System.out.println(total % MOD);
    }
}
