import java.io.*;

public class Main {
    // Kuhn's matching: give each left node a partner, moving earlier partners
    // along an augmenting path when they have another choice.
    static int[] mStart, mTo, owner, seenAt;
    static int stamp = 0;

    static boolean tryKuhn(int u) {
        for (int j = mStart[u]; j < mStart[u + 1]; j++) {
            int v = mTo[j];
            if (seenAt[v] == stamp) continue;
            seenAt[v] = stamp;
            if (owner[v] == -1 || tryKuhn(owner[v])) { owner[v] = u; return true; }
        }
        return false;
    }

    // eu[i] (left, 0-based) may pair with ev[i] (right, 0-based); the first cnt entries are used
    static int maxMatching(int nl, int nr, int[] eu, int[] ev, int cnt) {
        mStart = new int[nl + 1];
        mTo = new int[cnt];
        for (int i = 0; i < cnt; i++) mStart[eu[i] + 1]++;
        for (int u = 0; u < nl; u++) mStart[u + 1] += mStart[u];
        int[] pos = java.util.Arrays.copyOf(mStart, nl);
        for (int i = 0; i < cnt; i++) mTo[pos[eu[i]]++] = ev[i];
        owner = new int[nr];
        java.util.Arrays.fill(owner, -1);
        seenAt = new int[nr];
        int res = 0;
        for (int u = 0; u < nl; u++) {
            stamp++;
            if (tryKuhn(u)) res++;
        }
        return res;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String[] first = in.readLine().trim().split("\\s+");
        int n = Integer.parseInt(first[0]), m = Integer.parseInt(first[1]);
        String[] g = new String[n];
        for (int r = 0; r < n; r++) g[r] = in.readLine().trim();
        int[] eu = new int[4 * n * m], ev = new int[4 * n * m];
        int cnt = 0;
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        for (int r = 0; r < n; r++)
            for (int c = 0; c < m; c++) {
                if (g[r].charAt(c) != '.' || (r + c) % 2 == 1) continue;   // black squares on the left
                for (int d = 0; d < 4; d++) {
                    int rr = r + dr[d], cc = c + dc[d];
                    if (rr >= 0 && rr < n && cc >= 0 && cc < m && g[rr].charAt(cc) == '.') {
                        eu[cnt] = r * m + c;
                        ev[cnt++] = rr * m + cc;
                    }
                }
            }
        System.out.println(maxMatching(n * m, n * m, eu, ev, cnt));
    }
}
