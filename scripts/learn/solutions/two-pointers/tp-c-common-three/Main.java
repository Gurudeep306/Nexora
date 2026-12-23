import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), m = (int) nl(), p = (int) nl();
        long[] A = new long[n], B = new long[m], C = new long[p];
        for (int t = 0; t < n; t++) A[t] = nl();
        for (int t = 0; t < m; t++) B[t] = nl();
        for (int t = 0; t < p; t++) C[t] = nl();
        StringBuilder vals = new StringBuilder();
        int i = 0, j = 0, k = 0, cnt = 0;
        while (i < n && j < m && k < p) {
            if (A[i] == B[j] && B[j] == C[k]) {
                long v = A[i];
                if (cnt++ > 0) vals.append(' ');
                vals.append(v);
                while (i < n && A[i] == v) i++;
                while (j < m && B[j] == v) j++;
                while (k < p && C[k] == v) k++;
            } else {
                long lo = Math.min(A[i], Math.min(B[j], C[k]));
                if (A[i] == lo) i++;
                if (B[j] == lo) j++;
                if (C[k] == lo) k++;
            }
        }
        System.out.println(cnt > 0 ? cnt + "\n" + vals : "0");
    }
}
