import java.io.*;
import java.util.*;

public class Main {
    static final long EMPTY = -1, TOMB = -2;
    static int m, tomb, stop, probes;
    static long[] t;

    static int search(long k) {
        tomb = stop = -1;
        int p = (int) (k % m);
        for (probes = 1; probes <= m; probes++, p = (p + 1) % m) {
            if (t[p] == EMPTY) { stop = p; return -1; }
            if (t[p] == k) return p;
            if (t[p] == TOMB && tomb < 0) tomb = p;
        }
        probes = m;
        return -1;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        m = Integer.parseInt(st.nextToken());
        int q = Integer.parseInt(st.nextToken());
        t = new long[m];
        Arrays.fill(t, EMPTY);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            char op = st.nextToken().charAt(0);
            long k = Long.parseLong(st.nextToken());
            int at = search(k);
            if (op == 'I') { if (at < 0) t[tomb >= 0 ? tomb : stop] = k; }
            else if (op == 'D') { if (at >= 0) t[at] = TOMB; }
            else sb.append(at >= 0 ? "FOUND " : "ABSENT ").append(probes).append('\n');
        }
        System.out.print(sb);
    }
}
