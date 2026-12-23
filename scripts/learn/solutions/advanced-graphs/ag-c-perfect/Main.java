import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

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
        int nl = ni(), nr = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        for (int i = 0; i < m; i++) { eu[i] = ni() - 1; ev[i] = ni() - 1; }
        int best = maxMatching(nl, nr, eu, ev, m);
        System.out.println(best == nl ? "YES" : "NO");
    }
}
