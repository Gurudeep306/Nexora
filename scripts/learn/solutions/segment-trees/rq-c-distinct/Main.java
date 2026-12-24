import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] a = new int[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextInt();
        int[] L = new int[q], R = new int[q], ans = new int[q];
        Integer[] order = new Integer[q];
        for (int k = 0; k < q; k++) { L[k] = nextInt(); R[k] = nextInt(); order[k] = k; }
        Arrays.sort(order, (x, y) -> Integer.compare(R[x], R[y]));
        int[] fw = new int[n + 1];
        HashMap<Integer, Integer> last = new HashMap<>();   // value -> its last position so far
        int k = 0;
        for (int i = 1; i <= n; i++) {
            Integer p = last.get(a[i]);
            if (p != null) for (int j = p; j <= n; j += j & -j) fw[j]--;   // move the mark to i
            for (int j = i; j <= n; j += j & -j) fw[j]++;
            last.put(a[i], i);
            for (; k < q && R[order[k]] == i; k++) {
                int s = 0;
                for (int j = i; j > 0; j -= j & -j) s += fw[j];
                for (int j = L[order[k]] - 1; j > 0; j -= j & -j) s -= fw[j];
                ans[order[k]] = s;
            }
        }
        StringBuilder out = new StringBuilder();
        for (int x : ans) out.append(x).append('\n');
        System.out.print(out);
    }
}
