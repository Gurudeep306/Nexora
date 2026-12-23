import java.io.*;
import java.util.*;

public class Main {
    static final int M = 1 << 17;
    static int[][] chain = new int[M][];
    static int[] len = new int[M];

    static boolean contains(int x) {
        int b = x & (M - 1);
        for (int i = 0; i < len[b]; i++) if (chain[b][i] == x) return true;
        return false;
    }
    static void add(int x) {
        if (contains(x)) return;
        int b = x & (M - 1);
        if (chain[b] == null) chain[b] = new int[2];
        if (len[b] == chain[b].length) chain[b] = Arrays.copyOf(chain[b], len[b] * 2);
        chain[b][len[b]++] = x;
    }
    static void remove(int x) {
        int b = x & (M - 1);
        for (int i = 0; i < len[b]; i++)
            if (chain[b][i] == x) { chain[b][i] = chain[b][--len[b]]; return; }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            int x = Integer.parseInt(st.nextToken());
            if (op.equals("add")) add(x);
            else if (op.equals("remove")) remove(x);
            else sb.append(contains(x) ? "true\n" : "false\n");
        }
        System.out.print(sb);
    }
}
