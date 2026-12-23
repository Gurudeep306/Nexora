import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }
    static long[] P9 = new long[20];

    static long upto(long N) {           // numbers in [0, N] with no twin digits
        if (N < 0) return 0;
        String D = Long.toString(N);
        int L = D.length();
        long tot = 1;                    // the number 0
        for (int len = 1; len < L; len++) tot += P9[len];
        for (int i = 0; i < L; i++) {
            int dig = D.charAt(i) - '0', tail = L - 1 - i;
            for (int d = (i == 0 ? 1 : 0); d < dig; d++)
                if (i == 0 || d != D.charAt(i - 1) - '0') tot += P9[tail];
            if (i > 0 && D.charAt(i) == D.charAt(i - 1)) return tot;   // N's own prefix has a twin
        }
        return tot + (N > 0 ? 1 : 0);    // N itself (0 was counted already)
    }

    public static void main(String[] args) throws IOException {
        P9[0] = 1;
        for (int i = 1; i < 20; i++) P9[i] = P9[i - 1] * 9;
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long a = nl(), b = nl();
            sb.append(upto(b) - upto(a - 1)).append('\n');
        }
        System.out.print(sb);
    }
}
