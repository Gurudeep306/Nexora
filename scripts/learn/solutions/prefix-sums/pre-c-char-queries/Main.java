import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int q = Integer.parseInt(br.readLine().trim());
        int n = s.length();
        int[][] C = new int[26][n + 1];
        for (int i = 0; i < n; i++) {
            for (int c = 0; c < 26; c++) C[c][i + 1] = C[c][i];
            C[s.charAt(i) - 'a'][i + 1]++;
        }
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int l = Integer.parseInt(st.nextToken()), r = Integer.parseInt(st.nextToken());
            int c = st.nextToken().charAt(0) - 'a';
            sb.append(C[c][r + 1] - C[c][l]).append('\n');
        }
        System.out.print(sb);
    }
}
