import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        int[][] g = new int[n][n];
        for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) { st.nextToken(); g[r][c] = (int) st.nval; }
        HashMap<List<Integer>, Integer> rows = new HashMap<>();
        for (int r = 0; r < n; r++) {
            List<Integer> key = new ArrayList<>(n);
            for (int c = 0; c < n; c++) key.add(g[r][c]);
            rows.merge(key, 1, Integer::sum);
        }
        long ans = 0;
        for (int c = 0; c < n; c++) {
            List<Integer> col = new ArrayList<>(n);
            for (int r = 0; r < n; r++) col.add(g[r][c]);
            ans += rows.getOrDefault(col, 0);
        }
        System.out.println(ans);
    }
}
