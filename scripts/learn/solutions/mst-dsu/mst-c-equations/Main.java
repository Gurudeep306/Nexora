import java.io.*;
import java.util.*;

public class Main {
    static int[] parent, size;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.resetSyntax();
        st.wordChars(33, 126);
        st.whitespaceChars(0, 32);
        st.nextToken(); int n = Integer.parseInt(st.sval);
        st.nextToken(); int m = Integer.parseInt(st.sval);
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        int[] na = new int[m], nb = new int[m];
        int cnt = 0;
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = Integer.parseInt(st.sval);
            st.nextToken(); String op = st.sval;
            st.nextToken(); int b = Integer.parseInt(st.sval);
            if (op.equals("==")) {
                a = find(a); b = find(b);
                if (a != b) {
                    if (size[a] < size[b]) { int t = a; a = b; b = t; }
                    parent[b] = a;
                    size[a] += size[b];
                }
            } else {
                na[cnt] = a; nb[cnt] = b; cnt++;
            }
        }
        for (int i = 0; i < cnt; i++)
            if (find(na[i]) == find(nb[i])) { System.out.println("NO"); return; }
        System.out.println("YES");
    }
}
