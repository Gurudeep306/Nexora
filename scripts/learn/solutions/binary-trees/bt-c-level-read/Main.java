import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int m = nextInt();
        String[] tok = new String[m];
        for (int k = 0; k < m; k++) tok[k] = next();

        long[] val = new long[m];
        int[] L = new int[m], R = new int[m];
        Arrays.fill(L, -1);
        Arrays.fill(R, -1);
        int cnt = 0;

        // rebuild: each parent in the queue takes the next two entries
        int[] q = new int[m];
        int head = 0, tail = 0;
        val[cnt] = Long.parseLong(tok[0]);
        q[tail++] = cnt++;
        int i = 1;
        while (head < tail && i < m) {
            int p = q[head++];
            if (!tok[i].equals("null")) { val[cnt] = Long.parseLong(tok[i]); L[p] = cnt; q[tail++] = cnt++; }
            i++;
            if (i < m && !tok[i].equals("null")) { val[cnt] = Long.parseLong(tok[i]); R[p] = cnt; q[tail++] = cnt++; }
            i++;
        }

        // preorder with an explicit stack (the tree may be deep)
        StringBuilder sb = new StringBuilder();
        int[] st = new int[cnt];
        int top = 0;
        st[top++] = 0;
        while (top > 0) {
            int x = st[--top];
            if (sb.length() > 0) sb.append(' ');
            sb.append(val[x]);
            if (R[x] >= 0) st[top++] = R[x];
            if (L[x] >= 0) st[top++] = L[x];
        }
        System.out.println(sb);
    }

    // ---- fast input ----
    static final InputStream IS = System.in;
    static final byte[] BUF = new byte[1 << 16];
    static int bufLen = 0, bufPtr = 0;

    static int readByte() throws IOException {
        if (bufPtr == bufLen) {
            bufLen = IS.read(BUF, 0, BUF.length);
            bufPtr = 0;
            if (bufLen <= 0) return -1;
        }
        return BUF[bufPtr++];
    }

    static String next() throws IOException {
        int c = readByte();
        while (c != -1 && c <= ' ') c = readByte();
        StringBuilder sb = new StringBuilder();
        while (c > ' ') { sb.append((char) c); c = readByte(); }
        return sb.toString();
    }

    static long nextLong() throws IOException {
        int c = readByte();
        while (c <= ' ') c = readByte();
        boolean neg = c == '-';
        if (neg) c = readByte();
        long x = 0;
        while (c >= '0' && c <= '9') { x = x * 10 + (c - '0'); c = readByte(); }
        return neg ? -x : x;
    }

    static int nextInt() throws IOException { return (int) nextLong(); }
}
