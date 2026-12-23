import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        char[][] rows = new char[n][];
        for (int i = 0; i < n; i++) rows[i] = br.readLine().trim().toCharArray();
        boolean[] seen = new boolean[n];
        int[] st = new int[n];
        int count = 0;
        for (int s = 0; s < n; s++) {
            if (seen[s]) continue;
            count++;
            int top = 0;
            seen[s] = true;
            st[top++] = s;
            while (top > 0) {
                int u = st[--top];
                for (int v = 0; v < n; v++) // neighbours of u = the 1s in row u
                    if (rows[u][v] == '1' && !seen[v]) { seen[v] = true; st[top++] = v; }
            }
        }
        System.out.println(count);
    }
}
